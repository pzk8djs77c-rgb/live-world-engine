import {patrolPose} from '../continuity/range.js'
import {dynamics,physicsEnabled} from './aerodynamics.js'
import {V,T,clamp,smooth,mix,pi,tau} from './atelier.js'
import {center} from './cavern.js'
import {bed} from './treasury.js'
import {ground} from '../world019/lattice020.js'
const {cos,sin,atan2,exp,abs,hypot}=Math
const flags=new URLSearchParams(globalThis.location?.search)
export const moving=['paths021','continuity021c','motion021c'].every(k=>flags.get(k)!=='0')
export const launchEnabled=moving&&flags.get("launch021c")!=="0"
const landEnabled=flags.get("landing021c")!=="0"
export function tread(x,z){
 const stone=.177+.039*sin(x*2+z)+.036*sin(z*1.4)+.011*sin(8*x)
 const hill=ground(485+x,z-405)-19.5
 return z>14?hill:Math.max(hill,stone,bed(x,z+9.5))
}
// Stance points are in cave coordinates. Only the swing pair can change
// them. The elbow plane differs between the plodding foreleg and the hock.
export function leg(body,hip,lower,foot,x,z,s,front){
 const offset=(s>0?.5:0)+(front?.25:0)
 const point=V(),from=V(),target=V(),up=V(0,1,0),ankle=V(),elbow=V(),inv=new T.Quaternion(),flat=new T.Quaternion()
 const a=.814,b=.844,sign=front?1:-1
 let valid=false,locked=false
 return (frame,walk)=>{
  const {stride,air,yaw,load}=frame
  const phase=(stride+offset)%1,stance=.61,plant=phase<stance
  const u=clamp((phase-stance)/(1-stance))
  if(walk<.04||air>.97){valid=false;foot.userData.planted=false;return}
  const reach=plant&&valid?0:valid?.79:.79-phase*2.59
  if(!valid||!plant){
   target.set(x-.12-reach,1.43,z+s*.13).applyQuaternion(body.quaternion).add(body.position)
   target.y=tread(target.x,target.z)+.139
   if(!valid){point.copy(target);from.copy(point)}
   if(locked)from.copy(point)
   point.lerpVectors(from,target,smooth(u))
   point.y+=.36*sin(pi*u)
  }
  locked=plant;valid=true
  foot.userData.planted=plant&&walk>.9999&&air<.0001
  inv.copy(body.quaternion).invert()
  ankle.copy(point).sub(body.position).applyQuaternion(inv)
  foot.position.lerp(ankle,walk*(1-air))
  flat.setFromAxisAngle(up,yaw-pi/2).premultiply(inv)
  foot.quaternion.slerp(flat,walk*(1-air))
  lower.position.copy(foot.position);lower.position.y+=.091
  const dx=lower.position.x-x,dy=lower.position.y-2.86
  const dist=clamp(hypot(dx,dy),.22,a+b-.01)
  const angle=clamp(atan2(dx,-dy)+sign*Math.acos(clamp((dist*dist+a*a-b*b)/(2*a*dist),-1,1)),-1.43,1.43)
  hip.rotation.z=mix(hip.rotation.z,angle,walk)
  hip.position.z=z+s*.056*load
  elbow.set(x+a*sin(hip.rotation.z),2.86-a*cos(hip.rotation.z),hip.position.z).sub(lower.position)
  lower.scale.y=elbow.length()
  lower.quaternion.setFromUnitVectors(up,elbow.normalize())
 }
}
// Survey the marked apron, scoring the four foot pads and wing corridor.
// No settlement or ridge occupies the rectangular reserve in front of the arch.
function choosePad(){
 let best=Infinity,chosen=30
 for(const z of [30,29.5,30.5,31]){
  const ys=[]
  for(const x of [-1,1])for(const dz of [-1.4,1.4])ys.push(tread(x,z+dz))
  const slope=Math.max(...ys)-Math.min(...ys)
  const score=slope+.08*Math.abs(30-z)
  if(score<best){best=score;chosen=z}
 }
 return chosen
}
export function kinetics(model,uniforms,locate,circuit){
 const fly=dynamics(circuit),pad=choosePad()
 let rollout=0
 const body=model.body,skull=body.getObjectByName('Vesper · head')
 const axle=V(),p=V(),head=V()
 let last,walk=0,wings=0,yaw=0,stride=0,speed=0,trail=0,pitch=0,bank=0
 function step(d,dt,t){
  const initial=!last,k=initial?1:1-exp(-dt*12)
  const fraction=(step.fraction||0)*.25
  const active=d.state==='exiting_cave'||d.state==='entering_cave'
  const leaving=d.state==='exiting_cave'
  const a=locate(active?{...d,position:{...d.position,z:d.position.z+(leaving?1:-1)*fraction*2}}:{...d,phaseSeconds:(d.phaseSeconds||0)+fraction})
  const phase=(d.phaseSeconds||0)+fraction
  const launch=launchEnabled&&d.state==='taking_off'
  let scan=0,compression=0,stroke
  if(launchEnabled&&leaving){
   // The last measured movement leads to an apron beyond the mountain
   // pines. Wings must clear their crowns before the first downstroke.
   const run=clamp((a.z+9.5)/31.5)
   a.z=-9.5+36.5*(run+run*run*(1-run))
   a.x=center(a.z);a.yaw=(pi/2+.63*atan2(center(a.z+1.4)-center(a.z-1.4),2.8))*a.walk
   scan=.33*sin(tau*smooth((run-.84)/.16))
   a.wings=.31*smooth((run-.92)/.08)
   stroke=-.52
  }
  if(launch){
   const u=clamp(phase/1.5),kick=clamp((u-.39)/.61)
   compression=smooth((u-.12)/.22)*(1-smooth((u-.34)/.19))
   a.z=27+3*kick*kick
   a.y=-1.195-.34*compression+3.895*kick**1.49
   a.wings=.31+.69*smooth(u/.41)
   a.pitch=.10*smooth(u/.25)+.245*smooth(kick*3)
   stroke=-.61+1.01*smooth((u-.41)/.37)-.23*smooth((u-.8)/.2)
  }
  if((physicsEnabled||d.longFlight)&&d.state==='flying'){
   if(d.longFlight)patrolPose(phase,a);else fly(phase,a)
   stroke=a.stroke
  }
  if(physicsEnabled&&d.state==='landing')a.z+=6.38*(1-smooth(phase/1.5))
  let braking=0,touchdown=0,settle=0
  if(landEnabled&&d.state==='landing'){
   const distance=hypot(d.position.x-485,d.position.z+397)
   const duration=Math.max(.5,Math.ceil(((d.phaseSeconds||0)+distance/2)*4-1e-6)/4)
   const elapsed=Math.min(phase,1.5)
   const u=clamp(elapsed/Math.min(duration,1.5)),contact=clamp(u/.8)
   const start=physicsEnabled?38.38:32
   rollout=Math.min(8,Math.max(0,duration-1.5)*2.65)
   const after=clamp((phase-1.5)/(duration-1.5||1))
   a.z=mix(start,pad,u*(1.12-.12*u))-rollout*after
   a.x=0
   braking=smooth(u/.47)*(1-smooth((u-.8)/.2))
   touchdown=smooth((u-.76)/.1)*(1-smooth((u-.86)/.14))
   a.y=mix(physicsEnabled?2.54:2.38,tread(0,a.z)-1.23,contact*(1+contact-contact*contact))-.274*touchdown
   a.pitch=-.173+.37*smooth(u/.63)-.197*smooth((u-.66)/.34)
   a.wings=1-smooth((u-.72)/.28)
   a.flap=braking;stroke=-.48*braking+.095*sin(u*tau)
  }
  if(landEnabled&&d.state==='entering_cave'){
   const from=pad-rollout
   a.z+=(from-22)*clamp((a.z+9.5)/31.5)
   a.x=center(a.z)
   a.yaw=(-pi/2+.63*atan2(center(a.z+1.4)-center(a.z-1.4),2.8))*a.walk
   settle=smooth((a.z+9.5)/.83)*smooth((-a.z-4.9)/1.77)
  }
  const air=smooth((a.y+1)/1.62)*Number(!active&&!!a.wings)
  const x=p.x,z=p.z
  const value=key=>a[key]||0
  if(active){
   const h=tread(a.x,a.z)
   a.y=mix(a.y,h-1.23,a.walk)
   a.pitch=clamp((tread(a.x,a.z+1)-tread(a.x,a.z-1))*.29,-.16,.16)*(leaving?1:-1)*a.walk
  }
  p.x=mix(p.x,a.x,k);p.z=mix(p.z,a.z,k);p.y=mix(p.y,a.y,k)
  const distance=initial?0:hypot(p.x-x,p.z-z)
  speed=mix(speed,dt?distance/dt:0,k)
  walk=mix(walk,a.walk,k);wings=mix(wings,a.wings,k)
  stride+=distance*(1-air)/2.59
  const delta=a.yaw-yaw
  const turn=clamp(atan2(sin(delta),cos(delta))*k,-1.91*dt,1.91*dt)
  yaw=initial?a.yaw:yaw+turn
  const rate=dt?turn/dt:0
  pitch=mix(pitch,value('pitch'),k);bank=mix(bank,value('bank'),k)
  trail=mix(trail,clamp(-rate*.31,-.34,.34),1-exp(-dt*3.2))
  const load=cos(tau*stride)*walk*(1-air),sway=.084*load
  body.rotation.set(bank+.028*load,yaw,-pitch,'YZX')
  // Rotate around the sternum, never the floor below the feet.
  axle.set(0,2.77,-.38).applyQuaternion(body.quaternion)
  body.position.copy(p)
  body.position.x+=sway*sin(yaw)-axle.x*walk
  body.position.y+=(2.77-axle.y)*walk+.044*sin(tau*2*stride)*(1-air)*walk
  body.position.y-=.088*air*value("flap")*cos(value("beat"))
  body.position.z+=sway*cos(yaw)+(-.38-axle.z)*walk
  const wash=braking>.001?braking*.54:launch?smooth((phase-.51)/.46):launchEnabled&&d.state==='flying'?1-smooth(phase/1.59):0
  uniforms.wash.value=wash
  const frame={braking,touchdown,settle,launch,stroke,compression,air,stride,load,bank,pitch,trail,yaw,lead:clamp(.19*rate+scan,-.28,.28)}
  model.animate(d,dt,t,walk,wings,frame)
  head.copy(skull.position).applyQuaternion(body.quaternion).add(body.position)
  uniforms.dragon.value.set(p.x,p.y+2.38,p.z)
  uniforms.sleeping.value=1-walk
  last=d.state
  return {...a,braking,touchdown,settle,pad,launch,wash,compression,stroke,head,x:p.x,y:p.y,z:p.z,wings,travel:walk,awake:model.alert(),air,bank,pitch,speed,load,stride,yaw}
 }
 return step
}
