import * as T from '../foundation/vendor/three.module.min.js';
import {cottages} from './cottages256.js';
import {sites,lots,visualPlan} from '../foundation/world-art-001a-villages.js';
import {houseDesign} from '../foundation/grove242/settlements248.js';
import {caveGeometry,estateGeometry} from '../foundation/grove242/architecture247.js';
import {den,manor} from '../foundation/geography243.js';
import {world} from './world255.js';
import {floor} from './terrain255.js';
import {get} from './art255.js';
import {regionalLayout,coreLayout} from './regional-layout255.js';

export async function regionalArt(scene,U,{envFlags=null,dracula=false,village=null}={}){
 const groups=[],origin=new T.Vector3(),box=new T.Box3(),size=new T.Vector3(),center=new T.Vector3();
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const houses=await cottages(scene,U,village);
 function group(key,x,z){
  const [a,b]=world(x,z),g=new T.Group();scene.add(g);
  const rec={key,g,x:a,z:b,homes:[],region:null};groups.push(rec);return rec;
 }
 function meshFrom(data,material){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(data.positions??data.position,3));
  g.setAttribute('color',new T.Float32BufferAttribute(data.colors??data.color,3));
  if(data.details)g.setAttribute('detail',new T.Float32BufferAttribute(data.details,4));
  g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
  return new T.Mesh(g,material);
 }
 function place(parent,o,cx,cz,yaw=0){
  const [x,z]=world(cx,cz);o.position.set(x,floor(x,z),z);o.rotation.y=yaw;
  o.traverse(m=>{if(m.isMesh)m.receiveShadow=true});parent.add(o);return o;
 }
 const core=group('home',-6,1);core.region=0;
 for(const site of sites.filter(s=>s.region!==1)){
  const rec=group(site.key,site.x,site.z);rec.region=site.region;
 }
 const cave=group('den',...den);place(cave.g,meshFrom(caveGeometry(),mat),...den);
 const estate=group('manor',...manor);if(!dracula)place(estate.g,meshFrom(estateGeometry(),mat),...manor);
 const names=['Bell_Tower','Mill','WallEntrance'];
 const assets=new Map(await Promise.all(names.map(async n=>[n,await get(n)])));
 function fitted(rec,name,x,z,w,h,d,yaw=0){
  const src=assets.get(name).scene.clone(true),wrap=new T.Group();
  src.updateMatrixWorld(true);box.setFromObject(src);box.getSize(size);box.getCenter(center);
  const sc=Math.min(w/Math.max(.001,size.x),d/Math.max(.001,size.z));
  const sy=h/Math.max(.001,size.y);
  src.scale.multiply(new T.Vector3(sc,sy,sc));
  src.position.add(new T.Vector3(-center.x*sc,-box.min.y*sy,-center.z*sc));
  src.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;const m=o.material;
   if(Array.isArray(m))return;
   o.material=new T.MeshLambertMaterial({color:m.color??0xffffff,map:m.map??null,side:m.side});
  });
  wrap.add(src);place(rec.g,wrap,x,z,yaw);return wrap;
 }
 fitted(core,'Bell_Tower',-7.2,-10.3,village?3.15:2.4,village?9.3:7.2,village?3.15:2.4,.18);
 // Existing regional landmark anchors (highstreet.js).
 for(const rec of groups.filter(q=>q.region===2||q.region===3)){
  const site=sites.find(s=>s.region===rec.region);
  if(rec.region===3&&envFlags?.gates)continue;
  fitted(rec,rec.region===2?'Mill':'WallEntrance',site.x,site.z-6.93,rec.region===2?3.7:5.8,rec.region===2?6.3:6.7,3.6);
 }
 return (s,eye)=>{
  let visible=0,homes=0;const details=[],counts=houses(s);
  for(const rec of groups){
   const count=counts[rec.region]||0;
   rec.g.visible=Math.hypot(rec.x-eye.position.x,rec.z-eye.position.z)<85;
   if(rec.g.visible){visible++;homes+=count}
   details.push({key:rec.key,houses:count,visible:rec.g.visible});
  }
  return {visible,homes,sites:details};
 }
}
