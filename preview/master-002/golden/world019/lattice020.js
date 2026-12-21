// Fixed triangles shared by roads, walkers, camera and the streamed outer ring.
// Every legacy edge sample survives, including non-uniform steps around the grove.
import {X,Z,floor,extent} from '../terrain255.js'
import {TERRAIN_X_CUTS as xs,TERRAIN_Z_CUTS as zs,expansionHeight019} from './math.js'
import {CARAVAN_ROUTES_019 as routes} from './biomes.js'
function axis(old,cuts){
 const all=[...new Set([...old,...cuts])].sort((a,b)=>a-b),points=[]
 for(let i=1;i<all.length;i++){
   const a=all[i-1],b=all[i],n=Math.ceil((b-a)/2)
   for(let j=0;j<n;j++)points.push(a+(b-a)*j/n)
 }
 points.push(all.at(-1))
 return points
}
export const XX=axis(X,xs),ZZ=axis(Z,zs)
for(const {waystation:s} of routes)s.height=expansionHeight019(s.x,s.z,floor)
export const sample=(x,z)=>Math.fround(expansionHeight019(x,z,floor))
function cell(axis,q){
 let l=0,r=axis.length-1
 while(r-l>1){let m=(r+l)>>1;if(axis[m]>q)r=m;else l=m}
 return l
}
export function ground(x,z){
 if(x>=extent[0]&&x<=extent[2]&&z>=extent[1]&&z<=extent[3])return floor(x,z)
 const i=cell(XX,x),j=cell(ZZ,z),a=XX[i],b=XX[i+1],c=ZZ[j],d=ZZ[j+1]
 const u=(x-a)/(b-a),v=(z-c)/(d-c)
 return u+v<=1?sample(a,c)*(1-u-v)+sample(b,c)*u+sample(a,d)*v:
 sample(b,d)*(u+v-1)+sample(b,c)*(1-v)+sample(a,d)*(1-u)
}
ground.terrain020=true
