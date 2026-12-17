import {spurs,clear} from './routes230.js';
import * as T from './vendor/three.module.min.js';
import {ground,river,halfWidth} from './land.js';
import {offsetAt,zAt,core,NX,NZ} from './world-003-grid.js';
import {shapes} from './geometry.js';
import {surface as originalFloor,trail as originalTrail} from './wilds230.js';
import {woodland} from './woodland245.js';
import {den,manor,secretTrails,corridor,affected,siteClearance} from './geography243.js';
import {landmarks} from './landmarks.js';
import {camps,pads,campDistance} from './grove242/camps244.js';

export const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const {sin,cos,hypot,min,max,abs,exp}=Math;
const bell=(x,z,a,b,w,h)=>exp(-(((x-a)/w)**2+((z-b)/h)**2));
export const clearings=[[-26,54,8.5,2.1],[38,-62,8,3.3],[81,-10,9,3.2]];
import {trail as approach,camp} from './grove242/path.js?r=242b';
const paths=[approach,...secretTrails,...spurs.slice(3),
 [[-13,26],[-15,33],[-23,39],[-26,48],[-26,54],[-34,60],[-53,61],[-68,51],[-76,25]],
 [[12,26],[14,34],[19,41],[19,49],[18,57],[29,65],[48,61],[60,47],[64,29],[67,14],[76,3],[81,-10],[78,-32],[66,-46],[39,-62]],
 [[-15,-49],[-16,-54],[-26,-57],[-38,-57],[-49,-62],[-57,-73],[-57,-86],[-50,-97]],
 [[14,-49],[17,-55],[30,-60],[38,-62]],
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
  const rim=smooth((max(abs(x),abs(z+10))-103)/51);
  y+=rim*(14+4*sin(x*.107+z*.08)+4*cos(z*.14-x*.074)+2*ripple+8*abs(sin(x*.08+z*.1)));
  y=max(.5,y);
  for(const [a,b,r,h] of clearings)y+=(h-y)*smooth((r+4-hypot(x-a,z-b))/5);
  y+=(2.3-y)*smooth((8-hypot(x-66,z+36))/3);
  y+=(2.43-y)*smooth((8-hypot(x-16,z+86))/3.5);
  y+=(1.62-y)*smooth((4-hypot(x-camp[0]-.69,z-camp[1]))/1.82);
  const access=corridor(x,z,y);
  if(access.d<8)y+=(access.height-y)*smooth((8-access.d)/5)*smooth(access.fade);
  y+=(6.4-y)*smooth((11-hypot(x-den[0],z-den[1]))/4);
  y+=(6.0-y)*smooth((18-hypot(x-manor[0],z-manor[1]))/6);
  for(let i=0;i<camps.length;i++){
    const [cx,cz]=camps[i];y+=(pads[i]-y)*smooth((6-Math.hypot(x-cx-.6,z-cz))/2.7);
  }
  const beach=.42+.10*ripple;
  y=bank<0?max(-1.3,bank*.83):beach*smooth(bank/1.1)+(y-beach)*smooth((bank-.5)/7);
  if(x>10&&z>27&&bank>0){
    let dist=8;
    const route=spurs[6];
    for(let i=5;i<=8;i++){
     const [a,b]=route[i-1],[u,v]=route[i],dx=u-a,dz=v-b;
     const f=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
     dist=min(dist,hypot(x-a-dx*f,z-b-dz*f))
    }
    const ramp=.51+1.69*smooth(bank/8);
    y+=(ramp-y)*smooth((6-dist)/4)*smooth((x-10)/5)*smooth((z-27)/5)
  }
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
  const tiles=[];
  // The original batches span much of the village. Spheres would submit
  // tens of thousands of hidden triangles when looking away from town.
  const town=clusterScenery(scene);
  const strips=[],positions=inner.geometry.attributes.position,pt=new T.Vector3();
  // Reuse the unchanged indexed buffer. Each adjacent row takes NX*6 indices.
  for(let j=0;j<NZ;j+=10){
    const end=min(j+10,NZ),box=new T.Box3();
    for(let i=j*(NX+1);i<(end+1)*(NX+1);i++)box.expandByPoint(pt.fromBufferAttribute(positions,i));
    box.max.y+=.42;strips.push({box,first:j*NX*6,last:end*NX*6});
  }
  // Do not shift the seeded tree population in other regions. Locally filter
  // its published matrices in keepLaneOpen, after stable generation.
  const flora=woodland(scene,materials,{shore,trail:originalTrail,border,clearings:[...clearings,...clear],height:originalFloor,adjust:(x,z,y)=>{
    if(campDistance(x,z)<4.0)return null;
    if(!affected(x,z)&&campDistance(x,z)>9)return y;
    if(siteClearance(x,z)<0)return null;
    const h=surface(x,z);
    if(shore(x,z)<1.9||h>15.5||Math.abs(h-surface(x+1.3,z))>1.45||Math.abs(h-surface(x,z+1.3))>1.45)return null;
    return h;
  },extraHeight:surface,extraClear:(x,z)=>siteClearance(x,z)>0&&campDistance(x,z)>4});
  const moss=new T.Color(0x397956);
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
    const hollow=smooth((1-hypot((x-18)/13,(z+78)/21))*3);
    if(hollow>0)c.lerp(moss,hollow*(.81+.16*sin(.96*x+z*.71)));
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
  const details=landmarks(scene,materials,{shore,trail:(x,z)=>hypot(x-16,z+85)<7||hypot(x-camp[0],z-camp[1])<3||siteClearance(x,z)<0||campDistance(x,z)<3.8?0:trail(x,z),height:surface});
  const vp=new T.Matrix4(),frustum=new T.Frustum();
  const update=(s,camera,now,refreshShadows)=>{
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    // The thin horizon strips have large spheres. Test their actual extents.
    town(frustum,camera.position,!refreshShadows);
    let start=inner.geometry.index.count,end=0;
    for(const strip of strips)if(frustum.intersectsBox(strip.box)){
      start=min(start,strip.first);end=max(end,strip.last);
    }
    inner.visible=end>start;
    inner.geometry.setDrawRange(start,max(0,end-start));
    for(const t of tiles)t.visible=frustum.intersectsBox(t.geometry.boundingBox);
    details(frustum,camera.position);
    return flora.update(s,camera,now);
  };
  update.basins=basins;update.tiles=tiles;update.forestAnchors=flora.anchors;
  return update;
}

// Keep original season buffers and the full shadow pass. In the main pass
// compact just the visible 8 m cells of large static scenery batches into
// reusable instance buffers. No new geometry, material or shader per cell.
function clusterScenery(scene){
  const groups=[],m=new T.Matrix4(),bounds=new T.Box3();
  for(const node of [...scene.children]){
    if(!node.isInstancedMesh||node.count<120||!node.instanceColor)continue;
    const cells=new Map(),mask=node.layers.mask;
    node.geometry.computeBoundingBox();
    for(let i=0;i<node.count;i++){
      node.getMatrixAt(i,m);
      const key=Math.floor(m.elements[12]/8)*100+Math.floor(m.elements[14]/8);
      let c=cells.get(key);
      if(!c)cells.set(key,c={box:new T.Box3(),ids:[],on:false});
      c.box.union(bounds.copy(node.geometry.boundingBox).applyMatrix4(m));c.ids.push(i);
    }
    for(const c of cells.values())c.box.expandByScalar(.7);
    const proxy=new T.InstancedMesh(node.geometry,node.material,node.count);
    proxy.setColorAt(0,new T.Color());
    proxy.instanceMatrix.setUsage(T.DynamicDrawUsage);proxy.instanceColor.setUsage(T.DynamicDrawUsage);
    proxy.layers.set(1);proxy.receiveShadow=node.receiveShadow;
    proxy.frustumCulled=false;proxy.visible=false;scene.add(proxy);
    const small=[shapes.tuft,shapes.bud,shapes.spray].includes(node.geometry);
    groups.push({node,mask,proxy,small,cells:[...cells.values()],version:-1,tint:-1});
  }
  return (frustum,eye,clip)=>{
    for(const g of groups){
      const {node,mask,proxy,cells}=g;
      // Layer 3 is exclusive to the village mirror, which must also see
      // objects outside the main frustum.
      node.layers.mask=clip?((mask&1)<<3):mask;proxy.visible=false;
      if(!clip||!node.visible)continue;
      let dirty=g.version!==node.instanceMatrix.version||g.tint!==node.instanceColor.version;
      for(const cell of cells){
        const on=frustum.intersectsBox(cell.box)&&(!g.small||cell.box.distanceToPoint(eye)<51);
        if(cell.on!==on){cell.on=on;dirty=true}
      }
      if(dirty){
        g.version=node.instanceMatrix.version;g.tint=node.instanceColor.version;
        let n=0;
        for(const cell of cells)if(cell.on)for(const i of cell.ids){
          proxy.instanceMatrix.copyAt(n,node.instanceMatrix,i);
          proxy.instanceColor.copyAt(n,node.instanceColor,i);n++;
        }
        proxy.count=n;
        if(n)for(const attr of [proxy.instanceMatrix,proxy.instanceColor]){
          attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true;
        }
      }
      proxy.visible=proxy.count>0;
    }
  };
}

