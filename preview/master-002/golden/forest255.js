import {legal} from './placement270.js';
// A3b: deterministic, camera-local woodland on the original geographic bounds.
// Reuses the approved northern brush atlas/shader; no new simulation entities.
import * as T from '../foundation/vendor/three.module.min.js';
import {bounds,den,manor,pathDistance} from '../foundation/geography243.js';
import {shore,expandedBounds,outside} from './expanse255.js';
import {clear} from '../foundation/routes230.js';
import {liveHomes} from '../foundation/buildings.js';
import {farmLots} from '../foundation/live-layout.js';
import {world,roads,trails,legacyTrails,fields,districts} from './world255.js';
import {floor} from './terrain255.js';
import {rng,clamp} from './land252.js';

const {hypot,sin,cos,min,max,abs}=Math;
const chunk=18,spacing=3.6;
const reserved=[...clear,...fields.map(([x,z,r])=>[x,z,r+2]),
 ...districts.map(s=>[s.x,s.z,10]),[-6,-4,19],[-21,-7,11],
 [67,14,12],[-36,-65,7],[-38,-76,4.2],[19,49,7],[23,-34,5],[-26,30,6],
 ...liveHomes.map(([x,z,w,h,d])=>[x,z,hypot(w,d)*.6+1]),
 ...farmLots.map(([x,z,w,d])=>[x,z,hypot(w,d)*.65+1])];
const lines=[...roads,...trails],oldLines=[...roads,...legacyTrails];
function roadDistance(x,z,paths=lines){
 let d=Infinity;
 for(const p of paths)d=min(d,pathDistance(x,z,p));
 return d;
}
function protectedNorth(x,z){
 // Existing 255 brush rows cover this presentation rectangle.
 return x>=-31&&x<=47&&z>=-25&&z<=69;
}
function generate(i,j,extended=false){
 const rand=rng((Math.imul(i+4096,73856093)^Math.imul(j+4096,19349663)^(extended?752561:255801))>>>0);
 const trees=[],rows=[];
 const leaf=(x,y,z,w,h,k,c,m)=>rows.push([x,y,z,w,h,k,c,m]);
 for(let a=0;a<5;a++)for(let b=0;b<5;b++){
  const u=i*chunk+(a+.15+.7*rand())*spacing,v=j*chunk+(b+.15+.7*rand())*spacing;
  const [x,z]=world(u,v);
  // Draw random values unconditionally so exclusion changes are local.
  const roll=rand(),type=rand(),height=rand(),tint=rand(),variation=rand();
  const regionBounds=extended?expandedBounds:bounds;
  if(u<regionBounds.minX||u>regionBounds.maxX||v<regionBounds.minZ||v>regionBounds.maxZ||protectedNorth(x,z)||(extended&&outside(u,v)===0))continue;
  if(shore(u,v)<2.1||reserved.some(([a,b,r])=>hypot(u-a,v-b)<r))continue;
  const dist=roadDistance(u,v,extended?lines:oldLines);if(dist<2.1)continue;
  const y=floor(x,z);if(y>15.5||y<.32||abs(floor(x+1.3,z)-y)>1.35||abs(floor(x,z+1.3)-y)>1.35)continue;
  const belt=sin(u*.093+v*.12)+cos(v*.145-u*.07);
  const density=clamp(.65+.25*belt+(v<-65?.13:0),.15,.98);
  if(roll>density||!legal(x,z,.86,null,.72))continue;
  const pine=type<(v<-55||y>7.5?.75:.3),h=(pine?4.7:3.4)+height*(pine?3.5:2.9);
  const palette=pine?[0x428477,0x33786e,0x53886c,0x558a73]:[0x76ad67,0x96b95d,0x5da879,0x8db960];
  const color=palette[Math.floor(tint*palette.length)];
  trees.push({u,v,x,z,y,h});
  if(pine){
   leaf(x,y+.052*h,z,h*.78,h,variation>.5?0:1,color,.018);
   for(let k=0;k<4;k++){const a=k*1.57+variation;leaf(x+h*.122*cos(a),y+.126*h,z+h*.122*sin(a),h*.44,h*(.45+.23*rand()),1,color,.026)}
  }else for(let k=0;k<6;k++){
   const a=k*1.257,r=k===5?0:h*.208;
   leaf(x+r*cos(a),y+h*(k===5?.49:.27+.13*rand()),z+r*sin(a),h*.63,h*.61,2+k%2,color,.018)
  }
  for(let k=0;k<3;k++){
   const a=rand()*6.283,r=1.1+rand()*1.8,X=x+r*cos(a),Z=z+r*sin(a),s=.35+rand()*.45;
   const f=floor(X,Z);if(f>.36)leaf(X,f-.015,Z,s*1.4,s, k===0?7:5,0x8cb566,.12)
  }
 }
 return {trees,rows};
}
export function generateCell(i,j){
 const a=generate(i,j),b=generate(i,j,true);
 // The old random sequence and its trees are preserved except where a new
 // connecting trail needs clearance. New land uses an independent seed.
 const excluded=a.trees.filter(t=>roadDistance(t.u,t.v)<2.1);
 if(excluded.length){a.trees=a.trees.filter(t=>!excluded.includes(t));a.rows=a.rows.filter(r=>!excluded.some(t=>hypot(r[0]-t.x,r[2]-t.z)<3.1))}
 return {trees:[...a.trees,...b.trees],rows:[...a.rows,...b.rows]};
}
export function outerWood(scene,mat){
 const tiles=[];
 for(let j=Math.floor(expandedBounds.minZ/chunk);j<=Math.floor(expandedBounds.maxZ/chunk);j++)for(let i=Math.floor(expandedBounds.minX/chunk);i<=Math.floor(expandedBounds.maxX/chunk);i++){
  const corners=[world(i*chunk,j*chunk),world((i+1)*chunk,j*chunk),world(i*chunk,(j+1)*chunk),world((i+1)*chunk,(j+1)*chunk)];
  tiles.push({i,j,x0:min(...corners.map(p=>p[0]))-6,x1:max(...corners.map(p=>p[0]))+6,z0:min(...corners.map(p=>p[1]))-6,z1:max(...corners.map(p=>p[1]))+6,mesh:null,seen:0,count:0,ready:false});
 }
 const plane=new T.PlaneGeometry(),color=new T.Color(),pt=new T.Vector3();
 let generation=0,live=0;
 const dist=(q,x,z)=>hypot(max(q.x0-x,0,x-q.x1),max(q.z0-z,0,z-q.z1));
 function load(q){
  let {trees,rows}=generateCell(q.i,q.j);
  const clear=scene.userData.graveyardClearing;
  if(clear){
   trees=trees.filter(t=>!clear(t.x,t.z));
   rows=rows.filter(r=>!clear(r[0],r[2]));
  }
  if(scene.userData.continuity){
   const keep=o=>!scene.userData.outerTrail(o.x,o.z)
   const cut=trees.filter(t=>!keep(t));trees=trees.filter(keep)
   if(cut.length)rows=rows.filter(r=>!cut.some(t=>hypot(t.x-r[0],t.z-r[2])<2.8))
  }
  q.ready=true;q.count=trees.length;
  if(!rows.length)return;
  const g=new T.InstancedBufferGeometry().copy(plane),bases=[],kinds=[],colors=[],box=new T.Box3();
  for(const [x,y,z,w,h,i,tint,motion] of rows){
   bases.push(x,y,z);kinds.push(w,h,i,motion);color.set(tint);colors.push(color.r,color.g,color.b);box.expandByPoint(pt.set(x,y,z));
  }
  for(const [name,a,n] of [['base',bases,3],['kind',kinds,4],['ink',colors,3]])g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(a),n));
  g.instanceCount=rows.length;g.boundingSphere=box.expandByScalar(9).getBoundingSphere(new T.Sphere());
  q.mesh=new T.Mesh(g,mat);scene.add(q.mesh);live++;
 }
 return (eye,focus,range,initial=false)=>{
  generation++;const pending=[];let active=0,trees=0;
  for(const q of tiles){
   const d=dist(q,eye.position.x,eye.position.z);
   const wanted=d<range+30||dist(q,focus.x,focus.z)<30;
   if(wanted){q.seen=generation;if(!q.ready)pending.push({q,d});else{active++;trees+=q.count}}
   if(q.mesh)q.mesh.visible=wanted;
  }
  pending.sort((a,b)=>a.d-b.d);const cap=initial?pending.length:3;
  for(const {q} of pending.slice(0,cap)){load(q);active++;trees+=q.count}
  if(live>90){for(const q of tiles.filter(q=>q.mesh&&q.seen!==generation).sort((a,b)=>a.seen-b.seen)){
    if(live<=75)break;scene.remove(q.mesh);q.mesh.geometry.dispose();q.mesh=null;q.ready=false;q.count=0;live--;
  }}
  return {loaded:live,active,trees,pending:max(0,pending.length-cap)};
 }
}
