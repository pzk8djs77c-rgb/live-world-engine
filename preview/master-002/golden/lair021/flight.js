import {clamp,smooth,mix,pi} from './atelier.js'
import {center} from './cavern.js'
import {bed} from './treasury.js'
const {cos,sin,atan2,exp}=Math
const fly=new Set(['taking_off','flying','landing'])
// A projection, not a second scheduler. The old 17.5 m straight route
// parameterizes the longer, curved pass and its landing apron.
export function locate(d){
 const leaving=d.state==='exiting_cave',walking=leaving||d.state==='entering_cave',air=fly.has(d.state)
 if(!walking&&!air)return {x:0,y:0,z:-9.5,yaw:0,walk:0,wings:0}
 const p=d.position,dx=p.x-485,dz=p.z+397
 if(air){
  const high=d.state==='flying'?1:clamp((p.y-19.5)/15)
  return {x:dx*1.35,z:22+dz*(dz<0?.39:1.04),y:-1.17+high*22,
   yaw:d.state==='taking_off'?pi/2:d.state==='landing'?-pi/2:atan2(sin(d.direction),-cos(d.direction)),
   walk:1,wings:smooth(high*1.54)}
 }
 const z=-9.5+31.5*clamp((dz+17.5)/17.5)
 const walk=smooth((z+9.5)/4.3)
 const heading=atan2(center(z+.61)-center(z-.61),1.22)
 return {x:center(z),z,y:mix(0,bed(center(z),z+9.5)-1.316,walk)+.07*walk,
  yaw:((leaving?1:-1)*pi/2+heading*.72)*walk,walk,wings:0}
}
export function motion(model,uniforms){
 const o=model.body
 let last,travel=0,wings=0
 return function step(d,dt,t){
  const pose=locate(d)
  const k=last?1-exp(-dt*6.7):1,turn=last?1-exp(-dt*3.47):1
  const p=o.position
  p.x=mix(p.x,pose.x,k);p.y+=last?clamp((pose.y-p.y)*k,-18*dt,18*dt):pose.y-p.y;p.z=mix(p.z,pose.z,k)
  travel=mix(travel,pose.walk,k);wings=mix(wings,pose.wings,k)
  const da=pose.yaw-o.rotation.y
  o.rotation.y+=atan2(sin(da),cos(da))*turn
  o.rotation.z=.023*travel*sin(t*5.29)+.046*wings*cos(t*4.77)
  model.animate(d,dt,t,travel,wings)
  uniforms.dragon.value.set(p.x,p.y+2.38,p.z)
  uniforms.sleeping.value=1-travel
  last=d.state
  return {x:p.x,y:p.y,z:p.z,wings,travel,awake:model.alert()}
 }
}
