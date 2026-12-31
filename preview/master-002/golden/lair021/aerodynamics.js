import {V,mix,clamp,smooth,pi,tau} from './atelier.js'
import {ground} from '../world019/lattice020.js'
const {cos,sin,hypot,atan2,exp}=Math
const flags=new URLSearchParams(globalThis.location?.search)
export const physicsEnabled=flags.get('flight021c')!=='0'
// Unit-mass flight in the lair's local frame. The spline supplies navigation
// targets. Integrating velocity gives the displayed position. Time is the
// phase of the 019 manager, so a hidden renderer can resume at any sample.
export function dynamics(circuit){
 const p=V(),v=V(),goal=V(),ahead=V(),tangent=V()
 const gravity=9.81,period=20.25,interval=1/72
 let elapsed,beat,weight,roll,alpha,drag,lift,airSpeed,windX,windZ,frequency,climb,acceleration
 function restart(){
  elapsed=0;beat=pi;weight=.9;roll=0;alpha=.18;lift=gravity;airSpeed=hypot(5.9,7.2);drag=airSpeed**2*(.011+.095*alpha*alpha)
  windX=windZ=0;frequency=.93;climb=5.9;acceleration=0
  p.set(0,2.7,30);v.set(0,climb,7.2)
 }
 function target(t,out){
  const u=clamp(t/period)
  const fraction=u-.027*sin(tau*u)+.0074*sin(tau*3*u)
  circuit.getPointAt(fraction,out)
 }
 function advance(h){
  const t=elapsed+h
  target(t,goal);target(t+.21,ahead)
  tangent.subVectors(ahead,goal).multiplyScalar(1/.21)
  const approach=smooth((t-17)/3)
  const gSpeed=hypot(v.x,v.z),heading=atan2(v.x,v.z)
  const course=atan2(tangent.x+(goal.x-p.x)*2.1,tangent.z+(goal.z-p.z)*2.1)
  const correction=atan2(sin(course-heading),cos(course-heading))
  // Airspeed determines radius. Near the apex the lift vector leans into
  // the turn, and the wings increase incidence to retain altitude.
  const bank=clamp(Math.atan(correction*4.2*gSpeed/gravity),-.79,.79)
  roll=mix(roll,bank,1-exp(-h*7))
  windX=(.83+.58*sin(.54*t))*(1-approach);windZ=.67*cos(.38*t)*(1-approach)
  airSpeed=hypot(v.x-windX,v.z-windZ,v.y)
  const dynamic=Math.max(21,airSpeed*airSpeed)
  const gap=hypot(ahead.x-p.x,ahead.z-p.z)
  const speed=mix(clamp(hypot(tangent.x,tangent.z)+1.2*(gap-2.41),7.6,14.7),6.2,approach)
  const vertical=clamp((goal.y-p.y)*4.1+(tangent.y-v.y)*3.35,-7.2,6)
  const power=clamp(.19+.23*tangent.y+.19*(11.7-airSpeed)+.84*Math.abs(roll)+.086*vertical)
  weight=mix(weight,power,1-exp(-h*5.2))
  frequency=.43+.53*weight
  beat=(beat+h*tau*frequency)%tau
  const impulse=weight*(1+.37*cos(beat))
  alpha=clamp(((gravity+vertical-2.66*impulse)/(dynamic*cos(roll))-.032)/.48,-.044,.43)
  lift=dynamic*(.032+alpha*.48)+2.66*impulse
  drag=dynamic*(.011+.095*alpha*alpha)
  acceleration=clamp((speed-gSpeed)*2.6+1.36*impulse,-4,5.9)-drag
  const side=Math.sin(roll)*lift
  v.x+=h*(acceleration*sin(heading)+side*cos(heading)+windX*.31)
  v.z+=h*(acceleration*cos(heading)-side*sin(heading)+windZ*.31)
  // Smooth corrective rudder on final approach. Safe corridor over the
  // apron is surveyed separately from the mountain ring.
  v.x+=h*approach*clamp(-5.4*p.x-4.1*v.x,-8,8)
  const clearance=ground(p.x+485,-405+p.z)-19.5+(p.z<26?9:0)
  const avoid=clamp((clearance-p.y-v.y*.55)*4,0,9)
  v.y+=h*(lift*cos(roll)-gravity+avoid)
  p.addScaledVector(v,h);elapsed=t;climb=v.y
 }
 return function update(sec,out){
  const t=clamp(sec,0,period)
  if(elapsed==null||elapsed>t+1e-5)restart()
  while(elapsed+interval<=t+1e-7)advance(interval)
  const speed=hypot(v.x,v.z)
  const angle=atan2(v.z,-v.x)
  Object.assign(out,{x:p.x,y:p.y,z:p.z,yaw:angle,
   pitch:clamp(.72*atan2(v.y,speed)+alpha*.43,-.44,.58),bank:roll,
   frequency,beat,flap:weight,lift,drag,acceleration,alpha,airSpeed,climb,windX,windZ,
   stroke:.075-.59*weight*sin(beat)-.061*weight*sin(beat*2)})
 }
}
