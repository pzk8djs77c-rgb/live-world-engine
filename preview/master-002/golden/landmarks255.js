// A3b: restore selected old landmarks at their established canonical sites.
// Static visual migration, not a new economy, camp schedule or navigation graph.
import * as T from '../foundation/vendor/three.module.min.js';
import {shelter} from '../foundation/grove242/shelter244.js';
import {camp} from '../foundation/grove242/path.js';
import {camps} from '../foundation/grove242/camps244.js';
import {farmLots} from '../foundation/live-layout.js';
import {world} from './world255.js';
import {floor,waterLevel} from './terrain255.js';
import {get} from './art255.js';
export async function landmarks255(scene,U){
 const groups=[],box=new T.Box3(),size=new T.Vector3(),center=new T.Vector3(),dummy=new T.Object3D();
 const mats=new Map();
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
 const cube=new T.BoxGeometry(1,1,1);
 function zone(key,x,z){
  const [a,b]=world(x,z),g=new T.Group();scene.add(g);const q={key,g,x:a,z:b};groups.push(q);return q;
 }
 const keys=['Rock_Moss_1','Column','Column_Broken','Column_Broken2','Bonfire_Lit','Bench_1','Crate','WoodLog','Cart','Hay'];
 const assets=new Map(await Promise.all(keys.map(async n=>[n,await get(n)])));
 function prop(q,name,cx,cz,w,h,d,yaw=0,lift=0){
  const model=assets.get(name).scene.clone(true),wrap=new T.Group(),[x,z]=world(cx,cz);
  model.updateMatrixWorld(true);box.setFromObject(model);box.getSize(size);box.getCenter(center);
  const sx=w/Math.max(.001,size.x),sy=h/Math.max(.001,size.y),sz=d/Math.max(.001,size.z);
  model.scale.multiply(new T.Vector3(sx,sy,sz));model.position.add(new T.Vector3(-center.x*sx,-box.min.y*sy,-center.z*sz));
  model.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)){const m=o.material;o.material=new T.MeshLambertMaterial({color:m.color??0xffffff,map:m.map??null,side:m.side})}});
  wrap.add(model);wrap.position.set(x,floor(x,z)+lift,z);wrap.rotation.y=yaw;q.g.add(wrap);return wrap;
 }
 function plank(q,x,y,z,w,h,d,c,angle=0){
  const mesh=new T.Mesh(cube,mat(c));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.y=angle;q.g.add(mesh);return mesh;
 }
 // Original arch over the east road. Keep its opening, not a castle gate.
 const gate=zone('gate',67,14),[gx,gz]=world(67,14),gy=floor(gx,gz);
 for(let i=0;i<15;i++){
  const a=i/14*Math.PI,t=Math.cos(a),q=Math.sin(a),cx=67+5.33*t+.63*q,cz=14+.72*Math.sin(a*2);
  const [x,z]=world(cx,cz),h=2.1+.4*Math.abs(t),y=gy+7.13*q+.48*t-h*.5;
  prop(gate,'Rock_Moss_1',cx,cz,2.4+.5*Math.abs(t),h,2.8,a*.19,y-floor(x,z));
 }
 // Existing sanctuary and its broken columns.
 const ruins=zone('ruins',23,-34);
 for(const [x,z,n,h] of [[-2,-1,'Column',2.8],[2,-1,'Column_Broken',1.8],[-2,2,'Column_Broken2',1.25],[2,2,'Column_Broken',2.05],[0,-2.8,'Column_Broken2',.85]]){
  prop(ruins,n,23+x,-34+z,.8,h,.82,.16*x);
 }
 for(let i=0;i<7;i++){
  const a=i*2.39;prop(ruins,'Rock_Moss_1',23+2.9*Math.cos(a),-34+2.9*Math.sin(a),.8,.45,.65,a);
 }
 // Three exact authored tents from the original camp/shelter module.
 for(const [i,p] of [camp,...camps].entries()){
  const q=zone('camp-'+i,...p),m=shelter(q.g,p,i),[x,z]=world(...p);
  m.position.set(x,floor(x,z),z);m.layers.set(0);
  prop(q,'Bonfire_Lit',p[0]+1.67,p[1],.75,.65,.75);
  prop(q,'Crate',p[0]-1.45,p[1]+.65,.55,.55,.55,.35);
  prop(q,'WoodLog',p[0]+1.8,p[1]+1.1,.95,.45,.65,.8);
 }
 const lodge=zone('lodge',-26,30);
 // Restore the original hunting lodge footprint, log facade and green roof.
 const [lx,lz]=world(-26,28.26),ly=floor(lx,lz);
 plank(lodge,lx,ly+1.12,lz,3.2,2.24,2.5,0x895336);
 for(let j=0;j<7;j++)plank(lodge,lx,ly+.16+.28*j,lz+1.27,3.44,.22,.17,0x754128);
 for(const side of [-1,1]){
  const roof=plank(lodge,lx+side*.98,ly+2.53,lz,2.81,.16,3.48,0x3f5546);roof.rotation.z=-.644*side;
 }
 for(let j=0;j<6;j++)plank(lodge,lx,ly+2+j*.2,lz,3.32-j*.55,.21,2.47,0x8c4c26);
 plank(lodge,lx-.56,ly+.88,lz+1.39,.91,1.76,.08,0x432824);
 for(let j=0;j<4;j++)plank(lodge,lx+.45+j%2*.29,ly+1.08+Math.floor(j/2)*.34,lz+1.39,.13,.15,.043,0xe9b56c);
 prop(lodge,'Bench_1',-26,29.3,1.4,.85,.75,.2);
 prop(lodge,'Cart',-27.9,30.5,1.7,1.45,2.3,.28);
 // Restore lake landing using original dock centreline, over the shared water.
 const lake=zone('lake-landing',-36,-65);
 for(let i=0;i<20;i++){
  const [x,z]=world(-36,-60.5-i*.409);
  plank(lake,x,waterLevel+.52,z,2.28,.13,.69,i%2?0xa4764b:0xb58758,i%2?.015:-.015);
 }
 for(const sx of [-.96,.96])for(let i=0;i<4;i++){
  const [x,z]=world(-36+sx,-61.1-i*2.35);
  plank(lake,x,waterLevel+.34,z,.15,1.7,.15,0x76513b);
 }
 // Core farmland follows the real farm lots; nothing is harvested here.
 const farm=zone('farms',-22,-3),plots=[],soil=mat(0x9d7951),crop=mat(0xd2b65c);
 for(const [cx,cz,w,d] of farmLots){
  const g=new T.Group();farm.g.add(g);plots.push(g);
  const rows=new T.InstancedMesh(cube,soil,5);
  for(let i=0;i<5;i++){
   const [x,z]=world(cx+(i-2)*w/5,cz),[a,b]=world(cx+(i-2)*w/5,cz-d*.5),[c,e]=world(cx+(i-2)*w/5,cz+d*.5);
   dummy.position.set(x,floor(x,z)+.035,z);dummy.scale.set(w*.155,.09,Math.hypot(c-a,e-b));dummy.rotation.set(0,0,0);dummy.updateMatrix();rows.setMatrixAt(i,dummy.matrix);
  }g.add(rows);
  const stems=new T.InstancedMesh(cube,crop,30);
  for(let i=0;i<30;i++){
   const [x,z]=world(cx+(i%5-2)*w/5,cz+(Math.floor(i/5)-2.5)*d/6);
   dummy.position.set(x,floor(x,z)+.22,z);dummy.scale.set(.075,.35,.075);dummy.rotation.set(0,i*.8,.08);dummy.updateMatrix();stems.setMatrixAt(i,dummy.matrix);
  }g.add(stems);
 }
 return (s,eye)=>{
  let visible=0;const sites=[];
  for(const q of groups){q.g.visible=Math.hypot(q.x-eye.position.x,q.z-eye.position.z)<82;if(q.g.visible)visible++;sites.push({key:q.key,visible:q.g.visible})}
  const count=Math.max(0,Math.min(plots.length,Math.floor(s.farms)||0));
  plots.forEach((g,i)=>g.visible=i<count);
  return {visible,farms:count,sites};
 }
}
