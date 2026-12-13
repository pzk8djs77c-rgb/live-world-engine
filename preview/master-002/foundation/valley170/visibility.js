import * as T from '../vendor/three.module.min.js';
import {sites} from '../world-art-001a-villages.js';

// Tight bounds for river triangles and the long, curved terrain strips.
// Repack the preallocated index buffer only on a cell visibility change.
function clusters(mesh,water){
 const g=mesh.geometry,attr=g.index,v=g.attributes.position,p=new T.Vector3(),cells=new Map();
 for(let i=0;i<attr.count;i+=3){
   p.fromBufferAttribute(v,attr.array[i]);
   const id=Math.floor(p.x/9)*1024+Math.floor((water?-p.y:p.z)/9);
   if(!cells.has(id))cells.set(id,{box:new T.Box3(),indices:[],visible:null});
   const cell=cells.get(id);
   for(let j=0;j<3;j++){
     const n=attr.array[i+j];
     p.fromBufferAttribute(v,n);
     if(water)p.set(p.x,.025,-p.y);
     cell.box.expandByPoint(p);
     cell.indices.push(n);
   }
 }
 for(const cell of cells.values()){
   cell.box.expandByScalar(.49);
   cell.indices=new Uint16Array(cell.indices);
 }
 attr.setUsage(T.DynamicDrawUsage);
 let count=0;
 return function visible(frustum,all){
   let changed=false;
   for(const c of cells.values()){
     const on=all||frustum.intersectsBox(c.box);
     if(on!==c.visible){c.visible=on;changed=true}
   }
   if(changed){
     count=0;
     for(const c of cells.values())if(c.visible){
       attr.array.set(c.indices,count);count+=c.indices.length;
     }
     if(count){
       attr.clearUpdateRanges();attr.addUpdateRange(0,count);attr.needsUpdate=true;
     }
   }
   mesh.visible=count>0;g.setDrawRange(0,count);
 };
}
export function localLight(inner,water,outer,sun,renderer){
 const core=clusters(inner,false),river=clusters(water,true);
 const frustum=new T.Frustum(),vp=new T.Matrix4(),old=new T.Vector3(),home=new T.Vector3(-1,0,-1);
 let selected=null;
 const centre=new T.Vector3();
 return (target,camera,s)=>{
   frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   const mirror=water.material.uniforms.mirror.value>.01;
   river(frustum,false);core(frustum,mirror);
   const site=sites.find(p=>Math.hypot(target.x-p.x,target.z-p.z)<15&&camera.position.distanceTo(target)<37);
   if(site!==selected){
     selected=site;
     for(const mesh of outer.tiles)mesh.receiveShadow=!!site;
     const r=site?13:22;
     Object.assign(sun.shadow.camera,{left:-r,right:r,top:site?r:21,bottom:site?-r:-21});
     sun.shadow.camera.updateProjectionMatrix();sun.shadow.intensity=site?.72:1;
     renderer.shadowMap.needsUpdate=true;
   }
   // Reconstruct from the calendar weights so the offset cannot accumulate
   // even during consecutive jumps between villages.
   const w=s.weights,blend=(a,b,c,d)=>a*w[0]+b*w[1]+c*w[2]+d*w[3];
   centre.copy(site?old.set(site.x,3,site.z):home);
   sun.target.position.copy(centre);
   sun.position.set(blend(-12,-15,-24,-17),blend(18,26,13,16),blend(20,16,12,10)).sub(home).add(centre);
 };
}
