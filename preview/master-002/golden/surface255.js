// A2b: streamed terrain and water, shared height sampler, existing northern paint.
import * as T from '../foundation/vendor/three.module.min.js';
import {X,Z,cells,geometry,waterGeometry,deckSegments,northWeight} from './terrain255.js';
import {local} from './world255.js';
import {shore} from '../foundation/wilds245.js';
export function terrain(scene,U,northMap){
 const landMat=new T.MeshLambertMaterial({vertexColors:true});
 landMat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U,{northMap:{value:northMap}});
  s.vertexShader='attribute float northMix; varying float northBlend; varying vec2 northUV;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nnorthBlend=northMix; northUV=(position.xz+vec2(32.5,26.))/vec2(80.6,93.6);');
  s.fragmentShader='uniform sampler2D northMap; uniform vec4 season; varying float northBlend; varying vec2 northUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 meadow=mix(diffuseColor.rgb,texture2D(northMap,clamp(northUV,0.,1.)).rgb,northBlend);
   vec3 dye=meadow*mix(vec3(1.),vec3(1.66,.81,.52),season.z);
   float path=smoothstep(.05,.4,meadow.r-meadow.g);
   diffuseColor.rgb=mix(dye,vec3(.65,.82,1.)*(.25+1.12*meadow.g-.59*path),season.w*.94);
  `);
 };
 const waterMat=new T.MeshLambertMaterial({color:0x68a6ab,side:T.DoubleSide});
 waterMat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U);
  s.vertexShader='varying vec2 worldXZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworldXZ=position.xz;');
  s.fragmentShader='varying vec2 worldXZ; uniform vec4 season; uniform float tick;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float waves=.5+.5*sin(worldXZ.x*4.+worldXZ.y*1.2+tick*.6)*sin(worldXZ.y*3.1-worldXZ.x*.9-tick*.36);
   diffuseColor.rgb=mix(diffuseColor.rgb*(.85+.22*waves),vec3(.51,.68,.78),season.w*.83);
  `);
 };
 const tiles=[...cells()].map(q=>({...q,x0:X[q.i],x1:X[q.i1],z0:Z[q.j],z1:Z[q.j1],land:null,water:null,seen:0}));
 let generation=0,live=0;
 const dist=(q,x,z)=>Math.hypot(Math.max(q.x0-x,0,x-q.x1),Math.max(q.z0-z,0,z-q.z1));
 function load(q){
  const g=geometry(q),p=g.attributes.position,w=new Float32Array(p.count);
  for(let k=0;k<p.count;k++){const x=p.getX(k),z=p.getZ(k);w[k]=northWeight(x,z,shore(...local(x,z)))}
  g.setAttribute('northMix',new T.BufferAttribute(w,1));
  q.land=new T.Mesh(g,landMat);q.land.receiveShadow=true;scene.add(q.land);
  const wet=waterGeometry(g);if(wet){q.water=new T.Mesh(wet,waterMat);scene.add(q.water)}
  live++;
 }
 function drop(q){if(!q.land)return;scene.remove(q.land);q.land.geometry.dispose();q.land=null;if(q.water){scene.remove(q.water);q.water.geometry.dispose();q.water=null}live--}
 // Decks follow the explicit legacy height samples. Shared cross-sections
 // avoid individual plank gaps. Decorative rails/abutments are later work.
 const groups=[];
 for(const seg of deckSegments()){
  const last=groups.at(-1),p=last?.at(-1);
  if(p&&Math.hypot(p[0]-seg.a[0],p[2]-seg.a[2],p[1]-seg.a[1])<1e-5)last.push(seg.b);
  else groups.push([seg.a,seg.b]);
 }
 const bridgeMat=new T.MeshLambertMaterial({color:0x95724f,side:T.DoubleSide});
 for(const points of groups){
  const v=[],idx=[];
  for(let i=0;i<points.length;i++){
   const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;
   for(const side of [-1,1])v.push(p[0]+side*dz/l*1.1,p[1],p[2]-side*dx/l*1.1);
   if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,bridgeMat);mesh.receiveShadow=true;scene.add(mesh)
 }
 return (eye,focus,initial=false)=>{
  generation++;
  const range=Math.max(50,U.range.value+32),near=[];
  for(const q of tiles){
   const d=dist(q,eye.position.x,eye.position.z);
   const wanted=d<range||dist(q,focus.x,focus.z)<30;
   if(wanted){q.seen=generation;if(!q.land)near.push({q,d:Math.min(d,dist(q,focus.x,focus.z))})}
   if(q.land){q.land.visible=wanted;if(q.water)q.water.visible=wanted}
  }
  near.sort((a,b)=>a.d-b.d);
  // Prepare all visible cells at startup; later spread uploads across frames.
  for(const {q} of near.slice(0,initial?near.length:3))load(q);
  if(live>90){const stale=tiles.filter(q=>q.land&&q.seen!==generation).sort((a,b)=>a.seen-b.seen);for(const q of stale){if(live<=75)break;drop(q)}}
  return {loaded:live,pending:Math.max(0,near.length-(initial?near.length:3)),bridges:groups.length}
 }
}
