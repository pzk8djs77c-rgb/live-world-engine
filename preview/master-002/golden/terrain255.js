// A2: continuous presentation heightfield. No writes to canonical simulation.
// Keep the original 252 sampling lattice around the approved northern area;
// outside it use the legacy geographic height surface with a smooth transition.
import * as T from '../foundation/vendor/three.module.min.js';
import {extensionHeight as legacy,shore} from './expanse255.js';
import {floor as northFloor} from './land252.js';
import {gradePaths} from './grades270.js';
import {world,line,local,limits,legacyLimits,roads,trails} from './world255.js';
const {min,max,abs,hypot,sin,cos,floor:down,ceil}=Math;
const clamp=(v,a=0,b=1)=>max(a,min(b,v));
const smooth=v=>(v=clamp(v),v*v*(3-2*v));
export const waterLevel=.14;
const step=.65;
const protectedArea=[-7,-6,33,52];
// Use the same origin and diagonals as land252 inside the fine lattice.
// The outside lattice is twice as wide; each adjacent tile shares vertices.
function axis(lo,hi,origin,fineLo,fineHi){
 const a=down((lo-origin)/step),b=ceil((hi-origin)/step);
 const f=down((fineLo-origin)/step),g=ceil((fineHi-origin)/step),out=[];
 for(let i=a;i<=b;){
  out.push(origin+i*step);
  if(i===b)break;
  i=min(b,i+(i>=f-2&&i<=g+2?1:2));
 }
 return out;
}
// Extend, never regenerate the old sample lattice: preserves every legacy
// triangle and the exact approved northern height interpolation.
function extendAxis(a,lo,hi){
 const left=[],right=[];
 for(let x=a[0]-2*step;x>lo-2*step;x-=2*step)left.push(x);
 for(let x=a.at(-1)+2*step;x<hi+2*step;x+=2*step)right.push(x);
 return [...left.reverse(),...a,...right];
}
export const X=extendAxis(axis(legacyLimits[0]-44,legacyLimits[2]+44,-32.5,-12,38),limits[0]-44,limits[2]+44);
export const Z=extendAxis(axis(legacyLimits[1]-44,legacyLimits[3]+44,-26,-11,57),limits[1]-44,limits[3]+44);
export const extent=[X[0],Z[0],X.at(-1),Z.at(-1)];
export function northWeight(x,z,bank){
 const [a,b,c,d]=protectedArea;
 const outside=hypot(max(a-x,0,x-c),max(b-z,0,z-d));
 return (1-smooth(outside/5))*smooth((bank-1)/2);
}
export function rawHeight(x,z){
 const [u,v]=local(x,z),bank=shore(u,v),h=legacy(u,v),w=northWeight(x,z,bank);
 return w===0?h:w===1?northFloor(x,z):h+(northFloor(x,z)-h)*w;
}
const graded=gradePaths(X,Z,[...trails,...roads].map(line),rawHeight,cell);
const heights=new Float32Array(X.length*Z.length);heights.fill(NaN);
export function vertexHeight(i,j){
 const k=j*X.length+i;
 if(Number.isNaN(heights[k]))heights[k]=graded.get(k)??rawHeight(X[i],Z[j]);
 return heights[k];
}
function cell(a,v){
 let lo=0,hi=a.length-1;
 while(hi-lo>1){const m=(lo+hi)>>1;if(a[m]<=v)lo=m;else hi=m}
 return lo;
}
// Same diagonal as generated geometry: southwest to northeast in array order
// (i+1,j) -> (i,j+1). Clamping only beyond the extended terrain margin.
export function floor(x,z){
 x=clamp(x,X[0],X.at(-1));z=clamp(z,Z[0],Z.at(-1));
 const i=cell(X,x),j=cell(Z,z),a=(x-X[i])/(X[i+1]-X[i]),b=(z-Z[j])/(Z[j+1]-Z[j]);
 const h=vertexHeight(i,j),r=vertexHeight(i+1,j),s=vertexHeight(i,j+1);
 return a+b<=1?h*(1-a-b)+r*a+s*b:vertexHeight(i+1,j+1)*(a+b-1)+r*(1-b)+s*(1-a);
}
const segments=[];
function addPaths(paths,width){
 for(const path of paths)for(let k=1;k<path.length;k++){
  const [a,b]=world(path[k-1][0],path[k-1][1]),[c,d]=world(path[k][0],path[k][1]),u=c-a,v=d-b,l=u*u+v*v;
  if(l>1e-10)segments.push({a,b,u,v,l,width,minX:min(a,c)-5,maxX:max(a,c)+5,minZ:min(b,d)-5,maxZ:max(b,d)+5});
 }
}
addPaths(roads,1.35);addPaths(trails,.65);
function pathWeight(x,z){
 let f=0;
 for(const p of segments){
  if(x<p.minX||x>p.maxX||z<p.minZ||z>p.maxZ)continue;
  const t=clamp(((x-p.a)*p.u+(z-p.b)*p.v)/p.l);
  f=max(f,1-smooth((hypot(x-p.a-t*p.u,z-p.b-t*p.v)-p.width)/.9));
 }
 return f;
}
export const tileSize=24;
export function* cells(){
 for(let j=0;j<Z.length-1;j+=tileSize)for(let i=0;i<X.length-1;i+=tileSize)
  yield {i,j,i1:min(X.length-1,i+tileSize),j1:min(Z.length-1,j+tileSize)};
}
const colors=['#397765','#8bb36b','#c4c67f','#d4b481','#9a9290','#d3deeb'].map(c=>new T.Color(c));
const c=new T.Color(),n=new T.Vector3();
export function geometry({i,j,i1,j1}){
 const pts=[],rgb=[],normals=[],uv=[],ids=[],w=i1-i+1;
 for(let b=j;b<=j1;b++)for(let a=i;a<=i1;a++){
  const x=X[a],z=Z[b],y=vertexHeight(a,b),[u,v]=local(x,z),bank=shore(u,v);
  const k=pts.length/3,patch=clamp(.5+.18*sin(u*.29+v*.45)+.18*cos(v*.31-u*.14));
  n.set(floor(x-step,z)-floor(x+step,z),step*2,floor(x,z-step)-floor(x,z+step)).normalize();
  c.copy(colors[0]).lerp(colors[1],patch).lerp(colors[2],.24*patch);
  c.lerp(colors[4],smooth((y-7)/9+(1-n.y)*1.3));
  c.lerp(colors[5],smooth((y-21)/5));
  c.lerp(colors[3],max(1-smooth((bank-.2)/1.5),pathWeight(x,z)*smooth(bank/1.3)));
  pts.push(x,y,z);rgb.push(c.r,c.g,c.b);normals.push(n.x,n.y,n.z);uv.push(x*.1,z*.1);
  if(a>i&&b>j)ids.push(k-w-1,k-1,k-w,k-w,k-1,k);
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',pts,3],['color',rgb,3],['normal',normals,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(ids);g.computeBoundingBox();g.computeBoundingSphere();return g;
}
// Clip the rendered terrain triangles at the water plane; no rectangular water
// sheets covering dry islands or banks. Separate mesh per terrain cell.
export function waterGeometry(g){
 const p=g.attributes.position,index=g.index.array,out=[];
 for(let k=0;k<index.length;k+=3){
  const tri=[0,1,2].map(n=>{const i=index[k+n];return [p.getX(i),p.getY(i),p.getZ(i)]});
  const wet=[];
  for(let j=0;j<3;j++){
   const a=tri[j],b=tri[(j+1)%3],inside=a[1]<waterLevel,next=b[1]<waterLevel;
   if(inside)wet.push([a[0],waterLevel,a[2]]);
   if(inside!==next){const t=(waterLevel-a[1])/(b[1]-a[1]);wet.push([a[0]+(b[0]-a[0])*t,waterLevel,a[2]+(b[2]-a[2])*t])}
  }
  for(let j=1;j+1<wet.length;j++)out.push(...wet[0],...wet[j],...wet[j+1]);
 }
 if(!out.length)return null;
 const result=new T.BufferGeometry();result.setAttribute('position',new T.Float32BufferAttribute(out,3));result.computeVertexNormals();result.computeBoundingBox();result.computeBoundingSphere();return result;
}
// Legacy routes carry explicit deck heights, which must not be replaced by
// the riverbed. Keep the deck datum and report approach mismatch for A2 QA.
// Match the actual bank triangle at both ends and taper back to the original
// surveyed centre. The gameplay clock and the canonical route are unchanged.
export function deckSegments(){
 const result=[];
 for(const path of roads)for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i];if(a.length!==3||b.length!==3)continue;
  const [x,z]=world(a[0],a[1]),[u,v]=world(b[0],b[1]);
  if(hypot(u-x,v-z)>1e-8)result.push({a:[x,a[2],z],b:[u,b[2],v]});
 }
 const spans=[];
 for(const seg of result){
  const prev=spans.at(-1)?.at(-1);
  if(!prev||hypot(prev[0]-seg.a[0],prev[2]-seg.a[2])>.001)spans.push([seg.a]);
  else seg.a=prev;
  spans.at(-1).push(seg.b)
 }
 for(const span of spans)for(const edge of [span[0],span.at(-1)]){
  const delta=floor(edge[0],edge[2])+.026-edge[1];
  for(const p of span)p[1]+=delta*(1-smooth(hypot(p[0]-edge[0],p[2]-edge[2])/2.18))
 }
 return result;
}
export function routeHeight(p){const [x,z]=world(p.x,p.z);return p.onBridge?p.y:floor(x,z)}
