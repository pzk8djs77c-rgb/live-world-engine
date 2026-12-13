import * as T from './vendor/three.module.min.js';
import {ground,river,halfWidth} from './land.js';
import {offsetAt,zAt,core,NX,NZ} from './world-003-grid.js';
import {woodland} from './woodland.js';
import {landmarks} from './landmarks.js';

export const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const {sin,cos,hypot,min,max,abs,exp}=Math;
const bell=(x,z,a,b,w,h)=>exp(-(((x-a)/w)**2+((z-b)/h)**2));
export const clearings=[[-26,54,8.5,2.1],[38,-62,8,3.3],[81,-10,9,3.2]];
const paths=[
 [[-13,26],[-15,33],[-23,39],[-26,48],[-26,54],[-34,60],[-53,61],[-68,51],[-76,25]],
 [[12,26],[14,34],[19,41],[19,49],[18,57],[29,65],[48,61],[60,47],[64,29],[67,14],[76,3],[81,-10],[78,-32],[66,-46],[39,-62]],
 [[-15,-49],[-16,-54],[-26,-57],[-38,-57],[-49,-62],[-57,-73],[-57,-86],[-50,-97]],
 [[14,-49],[17,-55],[30,-60],[38,-62],[49,-55],[55,-53]],
 [[-69,-24],[-72,-11],[-76,5],[-69,26],[-59,43],[-53,61]]];
const lines=[];
for(const trail of paths)for(let i=1;i<trail.length;i++){
  const [x,z]=trail[i-1],[a,b]=trail[i],u=a-x,v=b-z;
  lines.push([x,z,u,v,1/(u*u+v*v),min(a,x)-5,max(a,x)+5,min(b,z)-5,max(b,z)+5]);
}
export function trail(x,z){
  x+=.47*sin(z*.44+x*.16);z+=.52*sin(x*.39-z*.13);
  let d=25;
  for(const [a,b,u,v,k,x0,x1,z0,z1] of lines){
    if(x<x0||x>x1||z<z0||z>z1)continue;
    const dx=x-a,dz=z-b,t=max(0,min(1,(dx*u+dz*v)*k));
    d=min(d,(dx-u*t)**2+(dz-v*t)**2);
  }
  return Math.sqrt(d);
}
// Height and wet areas share a signed shore distance. Zero is the waterline.
export function shore(x,z){
  const main=abs(x-river(z))-halfWidth(z);
  const lakeBed=(hypot((x+35+.9*sin(z*.45))/17,(z+74+1.6*sin(x*.31))/12.3)-1)*13+.5*sin(.66*x+z*.41);
  const islet=hypot((x+38+.57*sin(.93*z))*.79,z+76)-3.65+.37*cos(z+x);
  const cove=hypot(x+25,z+83)-5.8;
  const spit=hypot((x+48)*.7,z+81)-4.5;
  const lake=max(min(lakeBed,cove),-islet,-spit);
  const outlet=max(abs(z+68+4*sin((x+14)*.21)+1.2*sin(x*.45))-1.67,-36-x,x-4);
  const brook=max(abs(z-49-4.1*sin((x-19)*.18)-1.4*sin((x-19)*.38))-1.65,3-x,x-71);
  const pool=hypot((x-71)*.81,z-49)-5.6+.7*sin(x*.68+z*.46);
  return min(main,lake,outlet,brook,pool);
}
export function border(x,z){return max(0,abs(x-river(z))-56,z-26,-49-z)}
export function terrainHeight(x,z){
  const d=border(x,z),orig=ground(x,z);
  if(!d)return orig;
  const bank=shore(x,z);
  const ripple=sin(x*.19+z*.12)*.54+.35*cos(z*.24-x*.15)+.15*sin(x*.54+z*.52);
  let y=2.15+1.06*sin(.126*x+.051*z)+.80*sin(.203*z-.06*x)+.67*ripple;
  y+=4.3*bell(x,z,-56,42,19,16)+4.8*bell(x,z,38,34,19,9)+7*bell(x,z,64,3,14,9);
  // Scalloped alpine cirques, separated by a low river pass.
  const rock=15*bell(x,z,-66,-88,15,16)+16*bell(x,z,-37,-99,18,11)+
    21*bell(x,z,46,-85,20,13)+19*bell(x,z,71,-80,15,19)+13*bell(x,z,91,23,14,20)+
    15*bell(x,z,-91,-20,17,35)+10*bell(x,z,-79,60,15,15);
  const ridge=1-abs(sin(x*.35+.08*z+sin(z*.24)*.87));
  y+=rock*(.88+.23*ridge+.15*sin(x*.44+z*.15)+.081*sin(x*.73-z*.38)+.06*cos(z*.68));
  y+=1.3*bell(x,z,-38,-76,4,3);
  y-=3.9*bell(x,z,-32,-90,26,5);
  const rim=smooth((max(abs(x),abs(z+10))-90)/38);
  y+=rim*(16+5*sin(x*.107+z*.08)+6*cos(z*.14-x*.074)+4*ripple+9*abs(sin(x*.08+z*.1)));
  y=max(.5,y);
  for(const [a,b,r,h] of clearings)y+=(h-y)*smooth((r+4-hypot(x-a,z-b))/5);
  const beach=.42+.10*ripple;
  y=bank<0?max(-1.3,bank*.83):beach*smooth(bank/1.1)+(y-beach)*smooth((bank-.5)/7);
  return orig+(y-orig)*smooth(d/7);
}

// Preserve every core vertex. The last two rings extend beyond the far plane
// even at full zoom on the four extreme corners of the permitted camera range.
const extend=t=>t<=48?t*1.25:60+2.4*(t-48)+.43*(t-48)**2+1.23*max(t-56,0)**2;
const X=i=>i<0?-56-extend(-i):i>NX?56+extend(i-NX):offsetAt(i);
const Z=j=>j<0?26+extend(-j):j>NZ?-49-extend(j-NZ):zAt(j);
const XS=[-69,-56,-48,-24,0,32,64,96,128,152,176,184,197];
const ZS=[-69,-56,-48,-24,0,36,72,108,142,166,190,198,211];
// Sample the rendered diagonal in river-relative coordinates. This is
// important where a rock ledge is narrower than one terrain grid interval.
const firstI=XS[0],lastI=XS[XS.length-1],firstJ=ZS[0],lastJ=ZS[ZS.length-1];
function cell(low,high,below){
  while(high-low>1){
    const mid=Math.floor((high+low)*.5);
    if(below(mid))low=mid;else high=mid;
  }
  return low;
}
export function surface(x,z){
  const j=cell(firstJ,lastJ,k=>Z(k)>=z),a=Z(j),b=Z(j+1),t=(z-a)/(b-a);
  const midA=river(a),midB=river(b),off=x-midA-(midB-midA)*t;
  const i=cell(firstI,lastI,k=>X(k)<=off),l=X(i),r=X(i+1),u=(off-l)/(r-l);
  const y1=terrainHeight(midA+r,a),y2=terrainHeight(midB+l,b);
  return t+u<=1?terrainHeight(midA+l,a)*(1-u-t)+y1*u+y2*t:
    terrainHeight(midB+r,b)*(u+t-1)+y1*(1-t)+y2*(1-u);
}
const normal=new T.Vector3(),c=new T.Color();
const colors=['#629549','#acc554','#88b74c','#e4c487','#b5a68e','#877e87','#dae3ee','#d4aa70'].map(v=>new T.Color(v));
const [shade,light,fern,sand,cliff,stone,peak,road]=colors;
export function createOuterWorld(scene,materials,look,inner){
  const source=inner.geometry.attributes,basins={positions:[],uv:[],indices:[]};
  const flora=woodland(scene,materials,{shore,trail,border,clearings,height:surface});
  const tiles=[];
  inner.geometry.computeBoundingBox();
  inner.geometry.boundingBox.max.y+=.42;
  function vertex(i,j){
    const ci=max(0,min(NX,i)),cj=max(0,min(NZ,j)),k=cj*(NX+1)+ci;
    const get=a=>source[a];
    if(core(i,j))return ['position','uv','color','drift','normal'].map(a=>Array.from(get(a).array.subarray(k*get(a).itemSize,(k+1)*get(a).itemSize)));
    const z=Z(j),off=X(i),x=river(z)+off,y=terrainHeight(x,z);
    const d=border(x,z),bank=shore(x,z),fade=smooth(d/4.5);
    const h=.14;
    normal.set(terrainHeight(x-h,z)-terrainHeight(x+h,z),2*h,terrainHeight(x,z-h)-terrainHeight(x,z+h)).normalize();
    const patch=.51+.19*sin(x*.22+z*.37)+.15*sin(z*.53-x*.14)+.13*cos(z*.095+x*.21)+.045*sin(x*2+z);
    const crag=smooth((y-7.5)/6+(1-normal.y)*1.95);
    const path=(1-smooth((trail(x,z)-.48)/1.16))*smooth(bank/1.3);
    const contact=flora.shade(x,z)*(1-.39*bell(x,z,19,49,2.4,6)-.28*bell(x,z,-36,-62,1.9,3)
      -.45*bell(x,z,61,14,4,4)-.46*bell(x,z,73,14,4,4));
    c.copy(shade).lerp(fern,patch).lerp(light,.65*patch);
    c.lerp(stone,crag).lerp(cliff,crag*(.24+.54*patch));
    const rim=.47+.12*sin(z*1.8+x)+.15*patch+.32*normal.y;
    c.multiplyScalar(1-crag*(1-rim));
    c.lerp(peak,smooth((y-16.5+sin(x*1.2)*.8+patch*3-(1-normal.y)*9)/2.8));
    c.lerp(sand,1-smooth((bank-.32)/1.45)).lerp(road,path);
    c.multiplyScalar(contact*(.93+.09*patch));
    const mix=(a,b)=>a+(b-a)*fade;
    const tint=[mix(source.color.getX(k),c.r),mix(source.color.getY(k),c.g),mix(source.color.getZ(k),c.b)];
    const snow=(.14+.16*patch)*(1-.79*path)*smooth((y+.05)/.55);
    return [[x,y,z],[x*.56,z*.56],tint,[mix(source.drift.getX(k),snow),mix(source.drift.getY(k),(1-.72*path)*contact)],normal.toArray()];
  }
  for(let a=1;a<XS.length;a++)for(let b=1;b<ZS.length;b++){
    const i0=XS[a-1],i1=XS[a],j0=ZS[b-1],j1=ZS[b];
    if(core(i0,j0)&&core(i1,j1))continue;
    const w=i1-i0+1,rows=j1-j0+1,attrs=[[],[],[],[],[]],idx=[];
    const wet=new Map();
    function waterIndex(k){
      if(wet.has(k))return wet.get(k);
      const x=attrs[0][3*k],z=attrs[0][3*k+2],id=basins.positions.length/3;
      basins.positions.push(x,-z,0);
      basins.uv.push(.5+.5*min(1,max(0,1+shore(x,z)/3.2)),0);
      wet.set(k,id);return id;
    }
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const v=vertex(i,j);for(let n=0;n<5;n++)attrs[n].push(...v[n]);
    }
    for(let j=0;j<rows-1;j++)for(let i=0;i<w-1;i++){
      const k=j*w+i,quad=[k,k+1,k+w,k+1,k+w+1,k+w];
      idx.push(...quad);
      if(quad.some(n=>attrs[0][n*3+1]<.14))for(const n of quad)basins.indices.push(waterIndex(n));
    }
    const geo=new T.BufferGeometry();
    ['position','uv','color','drift','normal'].forEach((name,n)=>geo.setAttribute(name,new T.Float32BufferAttribute(attrs[n],n===1||n===3?2:3)));
    geo.setIndex(idx);geo.computeBoundingBox();geo.boundingBox.max.y+=.42;geo.computeBoundingSphere();geo.boundingSphere.radius+=.42;
    const mesh=new T.Mesh(geo,materials.terrain);mesh.layers.set(1);
    mesh.layers.enable(2);scene.add(mesh);tiles.push(mesh);
  }
  const details=landmarks(scene,materials,{shore,trail,height:surface});
  const vp=new T.Matrix4(),frustum=new T.Frustum();
  const update=(s,camera,now)=>{
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    // The thin horizon strips have large spheres. Test their actual extents.
    inner.visible=frustum.intersectsBox(inner.geometry.boundingBox);
    for(const t of tiles)t.visible=frustum.intersectsBox(t.geometry.boundingBox);
    details(frustum,camera.position);
    return flora.update(s,camera,now);
  };
  update.basins=basins;update.tiles=tiles;
  return update;
}
