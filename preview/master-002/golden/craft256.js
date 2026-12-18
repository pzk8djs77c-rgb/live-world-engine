// Vertex-colour batches in world metres. Reuse 250/255 CC0 models and material names.
// Furniture and fixtures can share a draw with the structure that owns them.
import * as T from '../foundation/vendor/three.module.min.js';
import {get} from './art255.js';
import {floor} from './terrain255.js';
import {clamp} from './land252.js';
const {sin,cos,hypot}=Math;
const palette={Wood:0x754133,Wood_Side:0xc48e51,Wood_Light:0x9b5632,Stone:0xa8826e,Stone_Light:0xd9b991,Stone_Dark:0x826866,Windows:0xffb757,Plaster:0xffdfa0,RoofTiles:0x407b89,DarkMetal:0x403348,Green:0x73954c,DarkGreen:0x41865a,Rock:0x7d8171,White:0xd0b7a4};
const models=new Map();
export async function collect(names){
 await Promise.all(names.split(' ').map(async name=>{
  if(models.has(name))return;
  const root=(await get(name)).scene;root.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(root),size=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3());
  const pieces=[];
  root.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry,ps=[],v=new T.Vector3();
   for(let j=0;j<g.attributes.position.count;j++){
    v.fromBufferAttribute(g.attributes.position,j).applyMatrix4(o.matrixWorld);
    ps.push([(v.x-c.x)/size.x,(v.y-box.min.y)/size.y,(v.z-c.z)/size.z]);
   }
   pieces.push({ps,idx:g.index?.array??ps.map((_,i)=>i),mat:o.material.name,col:o.material.color})
  });
  models.set(name,pieces)
 }))
}
export function finishMaterial(U){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U);
  s.vertexShader='attribute vec3 finish;varying vec3 F;varying vec3 W;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nF=finish;W=position;');
  s.fragmentShader='varying vec3 F;varying vec3 W;uniform vec4 season;uniform float night,tick;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float type=F.x;
   float cold=season.w;
   if(abs(type-1.)<.1){
    float row=W.y*4.8;
    float scallop=fract(F.y*2.7+.5*floor(row));
    float seam=fract(row-.38*pow(abs(scallop-.5),2.));
    float edge=smoothstep(.02,.17,seam);
    float tile=.64+.36*edge+.08*seam;
    outgoingLight=outgoingLight*tile+.018*vec3(.62,.85,1.)*(1.-night);
    outgoingLight=mix(outgoingLight,vec3(.71,.86,.96)*(.85+.16*tile)*(1.-night*.75),cold*.9);
   }else if(abs(type-2.)<.1){
    outgoingLight=mix(outgoingLight,vec3(1.,.51,.115)*(.74+.22*sin(W.y*2.)),.75+night*.25);
    outgoingLight+=night*vec3(.24,.23,.09);
   }else if(abs(type-3.)<.1){
    outgoingLight*=mix(vec3(1.),vec3(1.64,.77,.45),season.z);
    outgoingLight=mix(outgoingLight,vec3(.71,.82,.96)*(1.-night*.72),cold*.77);
   }else if(abs(type-4.)<.1){
    outgoingLight=diffuseColor.rgb*(1.34+.23*sin(tick*4.+W.x)+night);
   }else if(abs(type-5.)<.1){
    outgoingLight*=1.+.045*sin(22.*W.y+sin(W.x*5.+W.z*4.));
   }else if(abs(type-6.)<.1){
    if(cold<.5)discard;
    outgoingLight=diffuseColor.rgb*(1.75+night);
   }
   #include <opaque_fragment>
  `)
 };
 return m
}
const c=new T.Color();
export function batch(mat){
 const coords=[],rgb=[],meta=[],ids=[];
 function dot(x,y,z,color,lum=1,k=0,u=x,v=z){
  c.set(color).multiplyScalar(lum);rgb.push(c.r,c.g,c.b);coords.push(x,y,z);meta.push(k,u,v);return coords.length/3-1
 }
 function put(name,x,z,w,h,d,yaw=0,y=floor(x,z),style={}){
  const co=cos(yaw),si=sin(yaw);
  for(const {ps,idx,mat:key,col} of models.get(name)){
   const roof=key.startsWith('RoofTiles'),leaf=key.includes('Green');
   const color=style.all??style[key]??(roof?style.roof:null)??palette[key]??col;
   const k=style.role??(roof?1:key==='Windows'?2:leaf?3:key.startsWith('Wood')?5:0);
   const off=coords.length/3;
   for(const p of ps){
    const u=p[0]*w,v=p[2]*d,H=p[1]*h;
    const rise=style.bow?clamp((H-1.6)/2)*style.bow*(.42-cos(v*1.52)*.61+.28*cos(u*3.1)):0;
    dot(x+u*co+v*si,y+H+rise,z+v*co-u*si,color,(.74+.26*clamp(H*2+.24))*(roof?.96+.065*sin(v*13+H*5):1),k,v,u)
   }
   for(const index of idx)ids.push(index+off)
  }
 }
 // Chamfered sections for beams, ferrules, lamps, forge and chimney masonry.
 function prism(x,y,z,r,h,d,color,yaw=0,k=0,n=8,top=1,shift=0){
  const off=coords.length/3;
  for(let q=0;q<2;q++)for(let i=0;i<n;i++){
   const a=(i+.5)*Math.PI*2/n,s=q?top:1,u=r*cos(a)*s,v=d*sin(a)*s;
   dot(x+u*cos(yaw)+v*sin(yaw)+shift*q,y+h*q,z+v*cos(yaw)-u*sin(yaw),color,.74+.25*q,k,v,u);
   if(q){const a=off+i,b=off+(i+1)%n;ids.push(a,a+n,b,b,a+n,b+n);if(i>0&&i<n-1)ids.push(off+n,b+n,a+n,off,a,b)}
  }
 }
 function beam(x,y,z,w,h,d,c,a=0,k=5,slope=0){
  const first=coords.length;
  prism(x,y,z,w*.7071,h,d*.7071,c,a,k,4);
  if(slope)for(let i=first;i<coords.length;i+=3)coords[i+1]+=slope*((coords[i]-x)*sin(a)+(coords[i+2]-z)*cos(a))
 }
 function lantern(x,y,z,r=.16){
  prism(x,y,z,r*1.21,.075,r*1.21,0x532c35);
  prism(x,y+.07,z,r,.31,r,0xffa636,0,4,6);
  prism(x,y+.38,z,r*1.52,.17,r*1.52,0x61362a,0,0,6,.24);
  for(let j=0;j<4;j++)prism(x+cos(j*1.57)*r,y+.07,z+sin(j*1.57)*r,.018,.32,.018,0x6a3925,0,0,4)
 }
 function flush(parent){
  if(!coords.length)return;
  const g=new T.BufferGeometry();
  for(const [name,data] of [['position',coords],['color',rgb],['finish',meta]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
  g.setIndex(ids.slice());g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,mat);o.receiveShadow=o.castShadow=true;parent.add(o);coords.length=rgb.length=meta.length=ids.length=0;return o
 }
 return {put,prism,beam,lantern,flush,dot,ids}
}
