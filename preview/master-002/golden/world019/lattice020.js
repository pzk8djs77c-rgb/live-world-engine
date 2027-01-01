// Fixed triangles shared by roads, walkers, camera and the streamed outer ring.
// Every legacy edge sample survives, including non-uniform steps around the grove.
import * as T from '../../foundation/vendor/three.module.min.js'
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
const params=new URLSearchParams(globalThis.location?.search)
export const streaming=params.get('stream021c')!=='0'&&params.get('continuity021c')!=='0'
// Immutable samples are shared with collision, roads and vegetation. A finite
// 779 x 880 grid costs at most 2.62 MiB. Never cache arbitrary world queries.
const columns=new Map(),rows=new Map(ZZ.map((z,i)=>[z,i])),axisX=new Set(XX)
export function sample(x,z){
 const j=rows.get(z)
 if(!streaming||j===undefined||!axisX.has(x))return Math.fround(expansionHeight019(x,z,floor))
 let c=columns.get(x)
 if(!c){c=new Float32Array(ZZ.length).fill(NaN);columns.set(x,c)}
 if(Number.isNaN(c[j]))c[j]=expansionHeight019(x,z,floor)
 return c[j]
}
export function predictor(){
 const next={x:0,z:0}
 let x,z,dx=0,dz=0
 return p=>{
  const a=p.x-x,b=p.z-z
  if(Math.hypot(a,b)<35){dx=.7*dx+.3*a;dz=.7*dz+.3*b}else dx=dz=0
  x=p.x;z=p.z
  const k=Math.min(14,48/(Math.hypot(dx,dz)||1))
  next.x=x+dx*k;next.z=z+dz*k
  return next
 }
}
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

// A single, prebuilt low resolution mesh per streamer. Limit the index buffer
// to tiles waiting for upload. Skirts close the seam to the full density grid.
export function coverage(scene,material,tiles,height,outer){
 const g=new T.BufferGeometry(),pts=[],idx=[],n=outer?6:4,row=n+1
 const sampleAxis=a=>Array.from({length:row},(_,i)=>a[Math.round(i*(a.length-1)/n)])
 for(const tile of tiles){
  const first=pts.length/3,start=idx.length
  tile.cx=sampleAxis(tile.xs);tile.cz=sampleAxis(tile.zs)
  for(const z of tile.cz)for(const x of tile.cx)pts.push(x,height(x,z),z)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const k=first+j*row+i
   idx.push(k,k+row,k+1,k+1,k+row,k+row+1)
  }
  for(const [a,d] of [[first,1],[first+n,row],[first+row*row-1,-1],[first+row*n,-row]]){
   let prev
   for(let j=0;j<=n;j++){
    const k=a+d*j,v=pts.length/3
    pts.push(pts[k*3],pts[k*3+1]-12,pts[k*3+2])
    if(j)idx.push(k-d,k,prev,k, v,prev, k,k-d,prev,v,k,prev)
    prev=v
   }
  }
  tile.first=first;tile.start=start;tile.end=idx.length
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute(outer?'color':'soil',new T.BufferAttribute(new Float32Array(pts.length).fill(outer?1:0),3))
 g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
 const original=g.index.array.slice(),mesh=new T.Mesh(g,material)
 mesh.visible=false;mesh.name='021C waiting terrain';scene.add(mesh)
 let length=0,dirty=false
 const previous=[]
 function index(i,xs,x){
  while(i<n-1&&x>xs[i+1])i++
  return i
 }
 const refinements=new Map()
 return {
  reset(){length=0},
  include(tile){
   if(previous[length]!==tile){
    previous[length]=tile;dirty=true
    g.index.array.set(original.subarray(tile.start,tile.end),length*(tile.end-tile.start))
   }
   length++
  },
  // Expand far terrain from the same coarse triangle over eight frames.
  refine(tile,geo){
   const p=geo.attributes.position,ys=new Float32Array(p.count),delta=new Float32Array(p.count)
   const {cx,cz,first}=tile
   for(let k=0,i=0,j=0;k<p.count;k++){
    const x=p.getX(k),z=p.getZ(k)
    if(!k||x<p.getX(k-1))i=0
    i=index(i,cx,x);j=index(j,cz,z)
    const a=(x-cx[i])/(cx[i+1]-cx[i]||1),b=(z-cz[j])/(cz[j+1]-cz[j]||1)
    const u=first+j*row+i
    const h=t=>pts[3*t+1]
    ys[k]=p.getY(k)
    delta[k]=(a+b<=1?h(u)*(1-a-b)+h(u+1)*a+h(u+row)*b:
     h(u+row+1)*(a+b-1)+h(u+1)*(1-b)+h(u+row)*(1-a))-ys[k]
    if(x<=cx[0]+.001||x>=cx[n]-.001||z<=cz[0]+.001||z>=cz[n]-.001)delta[k]=0
   }
   refinements.set(geo,{p,ys,delta,step:0})
  },
  finish(){
   mesh.visible=length>0
   if(length)g.setDrawRange(0,length*(tiles[0].end-tiles[0].start))
   if(dirty){g.index.needsUpdate=true;dirty=false}
   for(const [geo,r] of refinements){
    const t=++r.step/8,weight=1-t*t*(3-2*t)
    for(let i=0;i<r.ys.length;i++)r.p.setY(i,r.ys[i]+r.delta[i]*weight)
    r.p.needsUpdate=true
    if(r.step===8)refinements.delete(geo)
   }
  },
  cancel(geo){refinements.delete(geo)},
  dispose(){refinements.clear();mesh.removeFromParent();g.dispose()}
 }
}
