import {V,mix,smooth,clamp} from './atelier.js'
import {center} from './cavern.js'
// Match the curve tangent at the threshold. Orbit is shorter under
// the side shelves than on the long axis of the gallery.
export function framing(t,angle,tilt,r,portrait,actor,pos=V(),look=V()){
 const run=smooth(t),entry=smooth(run/.38),hall=smooth((run-.69)/.31)
 const outer=portrait?30:24
 const v=1-entry,a=angle*v
 const lane=14-16.1*clamp((run-.38)/.62),u=clamp(run/.38)
 const length=(1-u)*(outer*(1-u*u)+16.1*.38/.62*u*u)*mix(.26+r*.74/7.65,1,entry)
 pos.set(center(lane)+Math.sin(a)*length,2.54+.34*Math.cos(.53*lane)+v*(1.46+Math.sin(tilt)*length),lane+length*Math.cos(a))
 look.set(center(lane-3.68)*.83,2.37+1.79*v,lane-5.31)
 const alert=actor?.awake||0,zoom=smooth((7.7-r)/2.8)
 const R=Math.min(7.09+(1-smooth(Math.abs(angle)))*3.79*(1-smooth((tilt-.28)/.32)),r+(portrait?2.77:.75)+alert*.55)
 const y=2.49+Math.sin(tilt)*R+alert*.61-.21*zoom
 const offsets=V(Math.sin(angle)*R*Math.cos(tilt),y,-9.5+Math.cos(angle)*R*Math.cos(tilt))
 const target=V(-.12-.84*zoom,2.86+.68*alert-.62*zoom+.53*zoom*alert,-9.13)
 pos.lerp(offsets,hall);look.lerp(target,hall)
 if(actor?.travel>.01){
  const dz=actor.z-pos.z, proximity=smooth((10-Math.abs(dz))/6)*actor.travel
  const shoulder=smooth((pos.z+9)/3)*smooth((26-pos.z)/5)*proximity
  if(shoulder>0){
   const side=pos.x>center(pos.z)?1:-1
   if((pos.x-center(pos.z))*side<2.8)pos.x=mix(pos.x,center(pos.z)+side*2.69,shoulder)
   pos.y=mix(pos.y,3.98,shoulder)
   look.lerp(V(actor.x,actor.y+2.6,actor.z),shoulder*.55)
  }
  const chase=smooth((actor.z-11)/13)*(1-smooth(t/.25))
  if(chase>0){
   const range=Math.max(12.8,(portrait?20:14)*r/7.65)
   pos.lerp(V(actor.x+range*(.78+angle*.48),actor.y+5+range*tilt,Math.max(28,actor.z+range*(.59-angle*.34))),chase)
   look.lerp(V(actor.x,actor.y+2.92,actor.z),chase)
  }
 }
 if(actor?.travel>.01){
  const clear=(x,y,z,limit)=>{
   const d=Math.hypot(pos.y-y,pos.z-z)
   if(d>=limit)return
   const radius=Math.sqrt(limit*limit-d*d)
   if(Math.abs(pos.x-x)<radius)pos.x=x+(pos.x<x?-radius:radius)
  }
  if(actor.head)clear(actor.head.x,actor.head.y,actor.head.z,1.67)
  clear(actor.x,actor.y+2.77,actor.z,1.94)
 }
 return {pos,look,entry,fov:portrait?mix(58,79,entry):mix(43,54,entry)-hall*2}
}
