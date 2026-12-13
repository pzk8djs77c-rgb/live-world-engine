import * as T from '../vendor/three.module.min.js';
import {visualPlan,createVillages,sites} from '../world-art-001a-villages.js';
import {library} from './assets.js';
import {hamlet} from './village.js';
import {actors} from './actors.js';

export async function createPilot(scene,ground){
 const [models,rig]=await Promise.all([library(new URL('hamlet.glb',import.meta.url)),library(new URL('farmer.glb',import.meta.url))]);
 const legacy=createVillages(scene,ground),root=new T.Group(),site=sites[0];
 scene.add(root);root.position.set(site.x,0,site.z);
 const floor=(x,z)=>ground(x+site.x,z+site.z);
 const village=hamlet(root,models,floor),cast=actors(root,rig.Farmer,floor);
 root.traverse(o=>o.layers.set(1));
 const vp=new T.Matrix4(),frustum=new T.Frustum(),bounds=new T.Box3(new T.Vector3(30,2,-70),new T.Vector3(46,8,-54));
 let data,plan,other,previous,near=false;
 function update(regions,s,camera,fraction,paused){
   if(regions!==previous||!plan){
     previous=regions;data=regions?.find(r=>r.region===1);other=regions?.filter(r=>r.region!==1);
     plan=visualPlan(data);cast.bind(plan.visible);
   }
   const dist=camera.position.distanceTo(root.position)+0;
   near=dist<(near?62:56);
   const result=legacy(near?other:regions,s,camera,fraction);
   const visible=near&&plan.houses>0&&frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsBox(bounds);
   root.visible=visible;
   if(near)result.houses+=plan.houses;
   if(!visible){result.north={lod:near?'culled':'legacy'};return result}
   village.update(plan.houses,s,dist);
   result.north=cast.update(s,fraction,dist,paused,result);
   return result;
 }
 update.ground=village.ground;
 return update;
}
