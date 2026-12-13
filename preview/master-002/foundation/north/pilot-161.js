import * as T from '../vendor/three.module.min.js';
import {visualPlan,createVillages,sites} from '../world-art-001a-villages.js';

import {hamlet} from './village.js';
import {actors} from './actors.js';



// Reader for our offline profile only. No external buffers, textures or decoders.
async function library(url){
  const res=await fetch(url);
  if(!res.ok)throw Error('Missing local model '+url);
  const bin=await res.arrayBuffer(),header=new DataView(bin),read=i=>header.getUint32(i,true);
  if(read(0)!==0x46546c67||read(4)!==2||read(8)!==bin.byteLength||read(16)!==0x4e4f534a)throw Error('GLB header');
  const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,20,read(12))));
  const begin=28+read(12);
  if(read(begin-4)!==0x004e4942||doc.buffers.length!==1||doc.buffers[0].uri)throw Error('Expected embedded GLB');
  function attr(id,type,n,format){
    const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],stride=n*type.BYTES_PER_ELEMENT;
    if(v.buffer!==0||a.componentType!==format||v.byteStride&&v.byteStride!==stride||a.count*stride>v.byteLength)throw Error('Invalid accessor');
    const data=new type(bin,begin+(v.byteOffset||0)+(a.byteOffset||0),n*a.count);
    return new T.BufferAttribute(data,n,!!a.normalized);
  }
  const geo={};
  for(const mesh of doc.meshes){
    const p=mesh.primitives[0],a=p.attributes,g=new T.BufferGeometry();
    g.setAttribute('position',attr(a.POSITION,Float32Array,3,5126));
    g.setAttribute('color',attr(a.COLOR_0,Uint8Array,4,5121));
    g.setAttribute('detail',attr(a._INFO,Uint8Array,4,5121));
    g.setIndex(attr(p.indices,Uint16Array,1,5123));g.computeBoundingBox();
    g.userData=mesh.extras||{};geo[mesh.name]=g;
  }
  return geo;
}

export async function createPilot(scene,ground){
 const [models,rig]=await Promise.all([library(new URL('hamlet.glb',import.meta.url)),library(new URL('farmer.glb',import.meta.url))]);
 const legacy=createVillages(scene,ground),root=new T.Group(),site=sites[0];
 scene.add(root);root.position.set(site.x,0,site.z);
 const floor=(x,z)=>ground(x+site.x,z+site.z);
 const village=hamlet(root,models,floor),cast=actors(root,rig.Farmer,floor,rig.FarmerLOD);
 root.traverse(o=>o.layers.set(1));
 // Preserve a sightline across the workshop yard. Only touch the freshly
 // populated instance ranges, never the source trees or simulation territory.
 const trees=scene.children.filter(m=>m.isInstancedMesh&&m.geometry.hasAttribute('foliage'));
 const versions=new Map();
 function keepLaneOpen(){
   for(const m of trees){
     const a=m.instanceMatrix,c=m.instanceColor;
     if(!m.count||versions.get(m)===a.version)continue;
     let j=0;
     for(let i=0;i<m.count;i++){
       const x=a.array[i*16+12]-site.x,z=a.array[i*16+14]-site.z;
       if(x>6&&x<15&&Math.abs(z-(x-4.5)*.44)<3.8)continue;
       if(i!==j){a.copyAt(j,a,i);c.copyAt(j,c,i)}
       j++;
     }
     m.count=j;versions.set(m,a.version);
   }
 }
 const vp=new T.Matrix4(),frustum=new T.Frustum(),bounds=new T.Box3(new T.Vector3(30,2,-70),new T.Vector3(46,8,-54));
 let data,plan,other,previous,near=false;
 function update(regions,s,camera,fraction,paused){
   keepLaneOpen();
   if(regions!==previous||!plan){
     previous=regions;data=regions?.find(r=>r.region===1);other=regions?.filter(r=>r.region!==1);
     plan=visualPlan(data);cast.bind(plan.visible);
   }
   const dist=camera.position.distanceTo(root.position);
   near=dist<(near?62:56);
   const result=legacy(near?other:regions,s,camera,fraction);
   const visible=near&&plan.houses>0&&frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsBox(bounds);
   root.visible=visible;
   if(near)result.houses+=plan.houses;
   if(!visible){result.north={lod:near?'culled':'legacy'};return result}
   village.update(plan.houses,s,dist,fraction*30);
   result.north=cast.update(s,fraction,dist,paused,result);
   return result;
 }
 update.ground=village.ground;
 return update;
}

// Scatter is authored before village placement. Reserve just this plot while
// the outer patches register, so the season system stores the trimmed buffers.
export function reservePlot(materials,build){
 const register=materials.registerSeason;
 materials.registerSeason=(m,role)=>{
   if(m.isInstancedMesh){
     const a=m.instanceMatrix,c=m.instanceColor;
     let keep=0;
     for(let i=0;i<m.count;i++){
       const x=a.array[i*16+12]-38,z=a.array[i*16+14]+62;
       if(Math.abs(x)<7.1&&Math.abs(z)<6.1||x>5&&x<10.7&&Math.abs(z)<4.2)continue;
       if(keep!==i){a.copyAt(keep,a,i);c?.copyAt(keep,c,i)}
       keep++;
     }
     m.count=keep;
   }
   register(m,role);
 };
 try{return build()}finally{materials.registerSeason=register}
}
