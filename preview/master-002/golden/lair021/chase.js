import {V,smooth,clamp} from './atelier.js'
import {ground} from '../world019/lattice020.js'
export const views=['Кино','Сбоку','Сзади','Сверху','Панорама']
export function pursuit(){
 const offset=V(),next=V()
 let active=false
 return function follow(pos,look,d,mode,portrait,r,angle,tilt,time,dt,t){
  if(!d||mode==null||t>.26||d.z<11){active=false;return}
  const blend=smooth((d.z-11)/13)*(1-smooth(t/.26))
  const yaw=d.yaw??Math.PI/2
  const side=Math.PI/2-yaw
  const turn=[.83+Math.sin(time*.14)*.72,side+Math.PI/2,side+Math.PI,0,-.96+time*.053][mode]+angle
  const length=(portrait?23:16.5)*(mode===4?1.69:1)*clamp(r/7.65,.83,1.3)
  const elevation=[.32+.14*Math.sin(time*.19),.19,.25,1.35,.61][mode]+tilt-.19
  next.set(Math.sin(turn)*Math.cos(elevation),Math.sin(elevation),Math.cos(turn)*Math.cos(elevation)).multiplyScalar(length)
  if(!active)offset.copy(next)
  offset.lerp(next,1-Math.exp(-dt*3.1))
  if(offset.length()<12)offset.setLength(12)
  active=true
  next.copy(offset);next.y=Math.max(2.4,next.y)
  next.x+=d.x;next.y+=d.y+2.85;next.z+=d.z
  const gap=Math.max(0,27-next.z)
  if(gap>0&&Math.abs(next.x)<36){
   next.y+=Math.min(10,gap*.84)
   next.z=Math.max(24,next.z)
  }
  next.y=Math.max(next.y,ground(485+next.x,-405+next.z)-19.5+2)
  pos.lerp(next,blend)
  look.lerp(V(d.x,d.y+2.84,d.z),blend)
  const delta=next.copy(pos).sub(look)
  if(blend>.95&&delta.length()<9.4)pos.copy(look).add(delta.setLength(9.4))
 }
}

// During observation keep the camera ahead along the centreline. Otherwise
// the walking dragon overtakes the ordinary visitor camera in the tunnel.
export function passage(pos,look,d,portrait,center,t){
 if(!d||d.z<=-9.5||d.z>=29||!d.travel)return
 const w=smooth((d.z+9.5)/2.8)*smooth((t-.05)/.19)*(1-smooth((d.z-27)/2))
 const z=d.z+(portrait?10.3:9.15)
 const height=3.12+.64*smooth((z-12)/9)
 pos.lerp(V(center(z)*.86,height,z),w)
 look.lerp(V(d.x,d.y+3.06,d.z+.9),w)
}
