// Display-only continuations of the 019 routes. Keep all route IDs, station
// centres and simulation waypoints as they were, including the 020 junctions.
import {CARAVAN_ROUTES_019 as roads, spurs020, BIOMES_019} from '../world019/biomes.js'

export const sidings=roads.map(({points,waystation:{x,z,id}})=>{
 let best=Infinity,turn
 for(let j=1;j<points.length;j++){
  const [a,b]=points[j-1],[u,v]=points[j],dx=u-a,dz=v-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  const X=a+t*dx,Z=b+t*dz,d=Math.hypot(X-x,Z-z)
  if(d<best){best=d;turn=[X,Z]}
 }
 // Finish on the apron outside the shelter, clear of the posts and crates.
 return {id:'turn_'+id,width:1.47,points:[turn,[x+2.35*(turn[0]-x)/best,z+2.35*(turn[1]-z)/best]]}
})

export const approaches=[
 {id:'crypt_walk',width:1.46,points:[[420,-264],[420,-275.9]]},
 {id:'spire_walk',width:1.6,points:[[449,677],[449.6,679.6],[450.75,680]]},
 {id:'hollow_walk',width:1.4,points:[[40,-368],[39.24,-371.6],[40,-376.9]]},
 {id:'ruin_east',width:1.72,points:[[-444,-345],[-449,-348],[-455.3,-352.2]]},
 {id:'ruin_west',width:1.72,points:[[-476,-363],[-470,-361],[-464.9,-358.6]]}
]
const lanes=[...roads,...spurs020,...BIOMES_019.magic_forest.innerTrails,...sidings,...approaches]
// Bounding boxes let the grove and meadow layers reject distant segments
// without evaluating a square root or allocating an array per test.
const segments=lanes.flatMap(({width,points})=>points.slice(1).map(([c,d],j)=>{
 const [a,b]=points[j],u=c-a,v=d-b,w=width/2
 return {a,b,u,v,w,inverse:1/(u*u+v*v),x0:Math.min(a,c)-w,x1:Math.max(a,c)+w,z0:Math.min(b,d)-w,z1:Math.max(b,d)+w}
}))
export function laneClearance(x,z){
 let d=Infinity
 for(let j=0;j<segments.length;j++){
  const p=segments[j]
  if(x<p.x0-d||x>p.x1+d||z<p.z0-d||z>p.z1+d)continue
  const dx=x-p.a,dz=z-p.b,t=Math.max(0,Math.min(1,(dx*p.u+dz*p.v)*p.inverse))
  const u=dx-t*p.u,v=dz-t*p.v
  d=Math.min(d,Math.sqrt(u*u+v*v)-p.w)
 }
 return d
}
