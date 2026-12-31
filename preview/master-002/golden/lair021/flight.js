import {moving,kinetics} from './kinetics.js'
import {T,V,clamp,smooth,mix,pi} from './atelier.js'
import {center} from './cavern.js'
import {bed} from './treasury.js'
const {cos,sin,atan2,exp}=Math
// Arc length drives the visual circuit. The creature manager remains the
// authority on departure, airborne time and distance to the landing point.
const circuit=new T.CatmullRomCurve3([
 [0,2.7,30],[0,9.3,42],[8,16,56],[24,18,56],[34,20,42],
 [27,20.83,24],[9,20.83,17],[-12,20.83,20],[-28,19,32],
 [-29,16,50],[-18,14,62],[-5,12,59],[0,6.82,46],[0,2.38,32]
].map(a=>V(...a)))
function airPose(d){
 const time=d.phaseSeconds||0
 if(d.state==='taking_off'){
  const u=clamp(time/1.5),jump=clamp((u-.22)/.78)
  return {x:0,z:22+3.4*u+4.6*u*u,y:-.99-.23*sin(pi*clamp(u/.32))+3.69*jump**1.42,
   yaw:pi/2,bank:0,pitch:.29*smooth(u*2),walk:1,wings:smooth(u*1.64)}
 }
 if(d.state==='landing'){
  const dist=Math.hypot(d.position.x-485,d.position.z+397)
  const u=time/(time+dist/2||1),glide=1-smooth(u)
  return {x:0,z:32-10*u,y:-.99+3.37*glide-.15*sin(pi*clamp((u-.86)/.14)),yaw:-pi/2,
   pitch:-.21+smooth((u-.44)*3)*.33-.12*smooth((u-.8)*5),bank:0,walk:1,wings:1-smooth((u-.712)/.288)}
 }
 const u=clamp(time/20.25),p=circuit.getPointAt(u),v=circuit.getTangentAt(u)
 const a=circuit.getTangentAt(clamp(u-.045)),b=circuit.getTangentAt(clamp(u+.045))
 const turn=atan2(a.z*b.x-a.x*b.z,a.dot(b))
 return {x:p.x,y:p.y,z:p.z,yaw:atan2(v.z,-v.x),pitch:Math.asin(v.y)*.58,
  bank:clamp(turn*.61,-.58,.58),walk:1,wings:1}
}
export function locate(d){
 const leaving=d.state==='exiting_cave'
 if(['taking_off','flying','landing'].includes(d.state))return airPose(d)
 if(!leaving&&d.state!=='entering_cave')return {x:0,y:0,z:-9.5,yaw:0,walk:0,wings:0}
 const z=-9.5+31.5*clamp((d.position.z+414.5)/17.5)
 const walk=smooth((z+9.5)/4.3)
 const heading=atan2(center(z+1.4)-center(z-1.4),2.8)
 return {x:center(z),z,y:mix(0,bed(center(z),z+9.5)-1.316,walk)+.07*walk+.104*smooth((z-13)/3),
  yaw:((leaving?1:-1)*pi/2+heading*.77)*walk,walk,wings:0}
}
export function motion(model,uniforms){
 if(moving)return kinetics(model,uniforms,locate,circuit)
 const o=model.body,lead=V()
 o.rotation.order='YZX'
 let last,travel=0,wings=0
 return function step(d,dt,t){
  const pose=locate(d),k=last?1-exp(-dt*8.6):1,turn=last?1-exp(-dt*5.63):1
  const p=o.position
  lead.x=mix(lead.x,pose.x,k);lead.y=mix(lead.y,pose.y,k);lead.z=mix(lead.z,pose.z,k)
  p.lerp(lead,k)
  travel=mix(travel,pose.walk,k);wings=mix(wings,pose.wings,k)
  const da=pose.yaw-o.rotation.y
  o.rotation.y+=atan2(sin(da),cos(da))*turn
  o.rotation.z=mix(o.rotation.z,-(pose.pitch||0)+.023*travel*sin(t*5.29)+.046*wings*cos(t*4.77),turn)
  o.rotation.x=mix(o.rotation.x,pose.bank||0,turn)
  model.animate(d,dt,t,travel,wings)
  uniforms.dragon.value.set(p.x,p.y+2.38,p.z)
  uniforms.sleeping.value=1-travel
  last=d.state
  return {x:p.x,y:p.y,z:p.z,wings,travel,awake:model.alert()}
 }
}
