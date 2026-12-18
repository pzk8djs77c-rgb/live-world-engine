// A3a: restore selected legacy architecture at its canonical sites.
// Static presentation only. The existing roster determines housing visibility.
// This is an intermediate migration, not an accepted art or life pass.
import * as T from '../foundation/vendor/three.module.min.js';
import {liveHomes} from '../foundation/buildings.js';
import {sites,lots,visualPlan} from '../foundation/world-art-001a-villages.js';
import {houseDesign} from '../foundation/grove242/settlements248.js';
import {caveGeometry,estateGeometry} from '../foundation/grove242/architecture247.js';
import {den,manor} from '../foundation/geography243.js';
import {world} from './world255.js';
import {floor} from './terrain255.js';
import {get} from './art255.js';
import {regionalLayout,coreLayout} from './regional-layout255.js';

export async function regionalArt(scene,U){
 const groups=[],origin=new T.Vector3(),box=new T.Box3(),size=new T.Vector3(),center=new T.Vector3();
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const houseMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 houseMat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U);
  s.vertexShader='attribute vec4 detail; varying float windowRole; varying float roofRole;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwindowRole=detail.x>1.5?1.:0.;roofRole=detail.x>.5&&detail.x<1.5?1.:0.;');
  s.fragmentShader='uniform vec4 season; uniform float night; varying float windowRole; varying float roofRole;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.85,.94),season.w*roofRole*.83);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.53,.16),windowRole*night*.7);`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   totalEmissiveRadiance+=vec3(.8,.3,.045)*windowRole*night*.42;`);
 };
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
 function house(rec,region,i,x,z,w,h,d,yaw=0){
  const o=meshFrom(houseDesign(region,i%4),houseMat),b=o.geometry.boundingBox;
  b.getSize(size);
  o.scale.set(w/size.x,h/size.y,d/size.z);
  place(rec.g,o,x,z,yaw);rec.homes.push(o);
 }
 const core=group('home',-6,1);core.region=0;
 for(const h of coreLayout(liveHomes.length).houses)house(core,2,h.i,...h.canonical,h.w,h.h,h.d,h.yaw);
 for(const site of sites.filter(s=>s.region!==1)){
  const rec=group(site.key,site.x,site.z);rec.region=site.region;
  for(const h of regionalLayout(site.region).houses)house(rec,site.region,h.i,...h.canonical,h.w,h.h,h.d,h.yaw);
 }
 const cave=group('den',...den);place(cave.g,meshFrom(caveGeometry(),mat),...den);
 const estate=group('manor',...manor);place(estate.g,meshFrom(estateGeometry(),mat),...manor);
 // The original estate's eight grave markers remain in its mesh.
 // Full cemetery expansion and dragon chamber belong to later passes.
 const names=['Bell_Tower','Mill','WallEntrance','Well','MarketStand_1','Bench_1','Crate','TreeStump','Plant_1','WoodLog'];
 const assets=new Map(await Promise.all(names.map(async n=>[n,await get(n)])));
 function fitted(rec,name,x,z,w,h,d,yaw=0){
  const src=assets.get(name).scene.clone(true),wrap=new T.Group();
  src.updateMatrixWorld(true);box.setFromObject(src);box.getSize(size);box.getCenter(center);
  const sc=Math.min(w/Math.max(.001,size.x),d/Math.max(.001,size.z));
  const sy=h/Math.max(.001,size.y);
  src.scale.multiply(new T.Vector3(sc,sy,sc));
  src.position.add(new T.Vector3(-center.x*sc,-box.min.y*sy,-center.z*sc));
  src.traverse(o=>{if(!o.isMesh)return;const m=o.material;
   if(Array.isArray(m))return;
   o.material=new T.MeshLambertMaterial({color:m.color??0xffffff,map:m.map??null,side:m.side});
  });
  wrap.add(src);place(rec.g,wrap,x,z,yaw);return wrap;
 }
 fitted(core,'Bell_Tower',-7.2,-10.3,2.4,7.2,2.4,.18);
 const coreStations=coreLayout().stations.map(s=>({key:s.key,model:fitted(core,s.name,...s.canonical,s.w,s.h,s.d,0)}));
 // Existing regional landmark anchors (highstreet.js).
 for(const rec of groups.filter(q=>q.region===2||q.region===3)){
  const site=sites.find(s=>s.region===rec.region);
  fitted(rec,rec.region===2?'Mill':'WallEntrance',site.x,site.z-6.93,rec.region===2?3.7:5.8,rec.region===2?6.3:6.7,3.6);
  for(const s of regionalLayout(rec.region).stations)fitted(rec,s.name,...s.canonical,s.w,s.h,s.d,0);
 }
 return (s,eye)=>{
  let visible=0,homes=0;const details=[];
  for(const s0 of coreStations)s0.model.visible=s0.key!=='field'||s.farms>0;
  for(const rec of groups){
   const count=rec.region===0?Math.max(0,Math.min(rec.homes.length,Math.floor(s.houses)||0)):
    rec.region===null?0:visualPlan(s.regional.find(q=>q.region===rec.region)).houses;
   rec.g.visible=Math.hypot(rec.x-eye.position.x,rec.z-eye.position.z)<85;
   if(rec.region!==null){
    for(let i=0;i<rec.homes.length;i++)rec.homes[i].visible=i<count;
   }
   if(rec.g.visible){visible++;homes+=count}
   details.push({key:rec.key,houses:count,visible:rec.g.visible});
  }
  return {visible,homes,sites:details};
 }
}
