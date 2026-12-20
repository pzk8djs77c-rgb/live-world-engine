import {coreLayout,regionalLayout,navigator,clearSegment} from './regional-layout255.js';
import {lots} from './layout252.js';
import {stationLayout} from './stations252.js';
import {way} from './land252.js';
import {world,roads,trails,line} from './world255.js';
import {floor,waterLevel} from './terrain255.js';
import {farmLots} from '../foundation/live-layout.js';
const {min,max,abs,hypot,sin,cos}=Math;
const box=(x,z,a,d=a)=>[x-a,z-d,x+a,z+d];
const north={region:1,houses:lots.map(l=>({p:[l.x,l.z],door:[l.x,l.z-l.sign*2.466]})),
 stations:[],blockers:[...lots.map(l=>box(l.x,l.z,2.14,2.08)),...stationLayout(way).map(o=>box(o.x,o.z,o.w*.56,o.d*.56))]};
export const districts270=[coreLayout(16),north,regionalLayout(2),regionalLayout(3)];
const reserves=[...districts270.flatMap(l=>l.blockers),...farmLots.map(([u,v,w,d])=>box(...world(u,v),w*.54,d*.82)),
 ...districts270.flatMap(l=>[...l.stations.map(s=>box(...s.work,.53)),...l.houses.map(h=>box(...h.door,.69))]),
 box(-19,134,3.8,1.42),box(0,0,3.51,3.31),box(31.1,39.89,2,1.74),box(27.36,43.31,1),box(-40.68,231.32,3.5,2.37),box(64.24,127.82,2.06),box(19.66,46.94,1.58,1.08),
 box(...world(-26,28.26),2.42,2.22),box(...world(122,-53),8,6),box(...world(189,-116),8,7),box(...world(192,141),5,5)];
const near=(x,z,r,[a,b,c,d])=>x>a-r&&x<c+r&&z>b-r&&z<d+r;
const zones=new Map();
for(const q of reserves)for(let i=Math.floor((q[0]-4)/16);i<=Math.floor((q[2]+4)/16);i++)for(let j=Math.floor((q[1]-4)/16);j<=Math.floor((q[3]+4)/16);j++){
 const k=i+j*100;if(!zones.has(k))zones.set(k,[]);zones.get(k).push(q)
}
export const reserved=(x,z,r=0)=>zones.get(Math.floor(x/16)+100*Math.floor(z/16))?.some(q=>near(x,z,r,q))??false;
export function legal(x,z,r,track,grade=.55){
 if(reserved(x,z,r))return false;
 const y=floor(x,z);if(y<waterLevel+.085)return false;
 for(const [u,v] of [[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.71,r*.71],[-r*.71,r*.71],[r*.71,-r*.71],[-r*.71,-r*.71]]){
  const h=floor(x+u,z+v);
  if(h<waterLevel+.05||abs(y-h)>grade*r||track?.(x+u,z+v)>.23)return false
 }
 return true
}
export function findSite(x,z,r,track,grade,maxRadius=8){
 for(let ring=0;ring<=maxRadius;ring+=.45){
  const n=1+Math.ceil(ring*6.28/.67);
  for(let k=0;k<n;k++){
   const a=k*6.283/n,u=x+ring*cos(a),v=z+ring*sin(a);
   if(legal(u,v,r,track,grade))return [u,v]
  }
 }
 return null
}
// Join each entrance via the same visibility graph as the occupied lot.
// Nearest points on main streets are preferred to an arbitrary village centre.
export function doorPaths(){
 const targets=[...roads,...trails].flatMap(line);
 const out=[];
 for(const layout of districts270){
  const walk=navigator(layout);
  for(const h of layout.houses){
   const [x,z]=h.door,dist=([u,v])=>hypot(u-x,v-z);
   const nearby=targets.filter(t=>dist(t)<19).sort((a,b)=>dist(a)-dist(b));
   let route=null;
   for(const p of nearby){
    if(floor(...p)<.24)continue;
    if(route&&dist(p)>route.length)break;
    const q=walk(h.door,p);
    if(q&&(!route||route.length>q.length))route=q
   }
   if(!route)throw new Error('Unlinked door '+h.p);
   out.push({layout,h,points:[h.p,...route.points]})
  }
 }
 return out
}
export function roundBends(path){
 if(path.length<3)return path;
 const out=[path[0]];
 for(let i=1;i<path.length-1;i++){
  const [x,z]=path[i],a=path[i-1],c=path[i+1];
  const toward=p=>{let u=p[0]-x,v=p[1]-z,f=min(.37,1.72/max(.01,hypot(u,v)));return [x+u*f,z+v*f]};
  const A=toward(a),C=toward(c);
  if(hypot(a[0]-c[0],a[1]-c[1])<.9){out.push(path[i]);continue}
  for(let j=0;j<=4;j++){const f=j/4,g=1-f;out.push([g*g*A[0]+2*f*g*x+f*f*C[0],g*g*A[1]+2*f*g*z+f*f*C[1]])}
 }
 return [...out,path.at(-1)]
}
