import * as T from '../foundation/vendor/three.module.min.js';
import {cottages} from './cottages256.js';
import {sites,lots,visualPlan} from '../foundation/world-art-001a-villages.js';
import {houseDesign} from '../foundation/grove242/settlements248.js';
import {caveGeometry,estateGeometry} from '../foundation/grove242/architecture247.js';
import {den,manor} from '../foundation/geography243.js';
import {world} from './world255.js';
import {floor} from './terrain255.js';
import {gardens} from './gardens270.js';
import {finishMaterial} from './craft256.js';
import {regionalLayout,coreLayout} from './regional-layout255.js';

export async function regionalArt(scene,U,{trees,dracula=false}={}){
 const groups=[],origin=new T.Vector3(),box=new T.Box3(),size=new T.Vector3(),center=new T.Vector3();
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const houses=await cottages(scene,U);
 gardens(scene,finishMaterial(U),trees);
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
