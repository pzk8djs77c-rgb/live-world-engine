import * as T from '../vendor/three.module.min.js';
import {visualPlan,createVillages,sites} from '../world-art-001a-villages.js';

import {hamlet} from '../life212/homes.js';
import {clear as originalClear} from '../routes230.js';
import {camp,trail} from './path.js?r=242b';
const clear=[...originalClear,[16,-85,12],[...camp,4.84],[19.8,-56.1,2.4],...trail.slice(5).map(([x,z])=>[x,z,2.4]),[24,-57.7,2.35],[27,-59,2.38]];
import {players} from './players.js?r=242b';
import {villagePets} from '../life202/nature.js';
import {hearthGlow} from '../life211/celestial.js';
import {court} from '../life180/court.js';
import {winterFestival} from '../life182/winter-festival.js';
import {seasonalCourtyard} from '../life183/seasonal-courtyard.js';
import {actors} from '../life200/actors.js';
import {residentKey,observationPoint} from '../life200/observation.js';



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

import {paints} from '../valley170/brush.js';
import {paving} from '../valley170/paving.js';
const districts=sites;
export async function createPilot(scene,ground,materials,metrics){
 const [models,rig]=await Promise.all(['hamlet','farmer'].map(file=>library(new URL('../north/'+file+'.glb',import.meta.url))));
 const legacy=createVillages(scene,ground),paint=paints(materials.leaf.map),roads=paving(sites);
 const active=districts.map(site=>{
   const root=new T.Group();root.position.set(site.x,0,site.z);scene.add(root);
   const floor=(x,z)=>ground(x+site.x,z+site.z);
   const bounds=new T.Box3(new T.Vector3(site.x-28,-1,site.z-(site.region===1?32:16)),new T.Vector3(site.x+16,20,site.z+16));
   const houses=hamlet(root,models,floor,site.region,paint,roads);
   const set=court(root,paint,floor,site.region);
   const festival=winterFestival(root,floor,site.region);
   const seasonal=seasonalCourtyard(root,floor,site.region);
   const pets=villagePets(root,floor,site.region);
   const glow=hearthGlow(root,floor);
   const buildings=new T.Group(),townBounds=new T.Box3(new T.Vector3(site.x-11,-1,site.z-10),new T.Vector3(site.x+11,14,site.z+13));
   if(site.region===1){buildings.add(...root.children.slice());root.add(buildings)}
   const cast=site.region===1?players(root,floor,set,metrics):actors(root,rig.Farmer,floor,rig.FarmerLOD,set);
   root.traverse(o=>o.layers.set(1));root.visible=false;
   return {site,root,buildings,townBounds,houses,cast,bounds,set,festival,seasonal,floor,pets,glow};
 });
 const vp=new T.Matrix4(),frustum=new T.Frustum();
 const trees=scene.children.filter(m=>m.isInstancedMesh&&m.geometry.hasAttribute('foliage'));
 const versions=new Map();
 function keepLaneOpen(){
   for(const m of trees){
     const a=m.instanceMatrix,c=m.instanceColor;
     if(!m.count||versions.get(m)===a.version)continue;
     let j=0;
     for(let i=0;i<m.count;i++){
       if(clear.some(([x,z,r])=>Math.hypot(a.array[i*16+12]-x,a.array[i*16+14]-z)<r)||districts.some(site=>{
         const x=a.array[i*16+12]-site.x,z=a.array[i*16+14]-site.z;
         return Math.hypot(x,z)<10 || z>5&&z<19&&Math.abs(x)<6 || x< -5&&x> -13&&z> -2&&z<10 || z>4&&z<21&&Math.abs(x-.29*z)<4.83 || x>6&&x<15&&Math.abs(z-(x-4.5)*.44)<3.8;
       }))continue;
       if(i!==j){a.copyAt(j,a,i);c.copyAt(j,c,i)}
       j++;
     }
     m.count=j;versions.set(m,a.version);
   }
 }
 function prepare(regions,world){
   for(const a of active){
     const data=regions?.find(r=>r.region===a.site.region);
     if(data!==a.data||!a.plan||a.day!==world.day||a.weather!==world.weather){a.weather=world.weather;a.data=data;a.day=world.day;a.plan=visualPlan(data);a.cast.bind(a.plan.visible,data,world)}
   }
 }
 function roster(regions,world){
   prepare(regions,world);
   return active.flatMap(a=>a.plan.visible.map(p=>({key:residentKey(a.site.region,p.id),id:p.id,name:p.name||p.id,job:p.job,age:p.age,region:a.site.region,place:a.site.name})));
 }
 function inspect(key,time,s){
   if(!key)return null;
   for(const a of active){
     const p=a.plan?.visible.find(p=>residentKey(a.site.region,p.id)===key);
     if(!p)continue;
     const q=a.cast.inspect(p.id,time,s);
     if(q){
       const point=observationPoint(q.person,q.pose,a.site,a.floor,s.snow);
       if(point&&q.pose.needs){
         const {hunger,fatigue,company}=q.pose.needs;
         point.activity=q.pose.caption;
         point.mood=hunger>.78?'хочет есть':fatigue>.71?'усталость':company>.75?'ищет компанию':'';
       }
       return point;
     }
   }
   return null;
 }
 function obstacles(regions,world,x,z){
   prepare(regions,world);
   const out=[];
   for(const a of active){
     if(Math.hypot(x-a.site.x,z-a.site.z)>19)continue;
     const count=a.plan.houses;
     if(a.collisionCount!==count||!a.collision){
       a.collisionCount=count;
       a.collision=a.houses.obstacles(count).map(b=>({min:[b.min[0]+a.site.x,b.min[1],b.min[2]+a.site.z],max:[b.max[0]+a.site.x,b.max[1],b.max[2]+a.site.z]}));
     }
     for(const b of a.collision){
       if(Math.hypot(x-(b.min[0]+b.max[0])*.5,z-(b.min[2]+b.max[2])*.5)<23)out.push(b);
     }
   }
   return out;
 }
 function update(regions,s,camera,fraction,paused,t,world){
   prepare(regions,world);
   keepLaneOpen();paint.userData.set(s,t);
   frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   let nearest=null;
   for(const a of active){
     a.dist=camera.position.distanceTo(a.root.position);
     a.near=a.dist<(a.near?64:59);
     a.root.visible=a.near&&a.plan.houses>0&&frustum.intersectsBox(a.bounds);
     if(a.root.visible&&(!nearest||a.dist<nearest.dist))nearest=a;
   }
   const result=legacy(regions?.filter(r=>!active.some(a=>a.near&&a.site.region===r.region)),s,camera,fraction);
   result.north={lod:'legacy'};
   for(const a of active){
     if(a.near)result.houses+=a.plan.houses;
     if(!a.root.visible)continue;
     const remote=a.site.region===1&&camera.userData.grove&&!frustum.intersectsBox(a.townBounds);
     a.buildings.visible=!remote;
     if(!remote)a.houses.update(a.plan.houses,s,a.dist,t);
     const festive=a.festival(s,a.dist,t);
     const seasonalLayers=a.seasonal(s,a.dist,t);
     const animals=a.pets(s,a.dist,t,fraction);
     const glowing=a.glow(s,a.dist,t);
     const stats=a.cast.update(s,fraction,a===nearest?a.dist:99,paused,result,world,remote);
     if(a===nearest)result.north={...stats,region:a.site.region,festive,seasonalLayers,animals,glowing};
   }
   return result;
 }
 update.ground=roads.ground;update.roster=roster;update.inspect=inspect;update.obstacles=obstacles;return update;
}
export function reservePlot(materials,build){
 const register=materials.registerSeason;
 materials.registerSeason=(m,role)=>{
   if(m.isInstancedMesh){
     const a=m.instanceMatrix,c=m.instanceColor;
     let keep=0;
     for(let i=0;i<m.count;i++){
       if(clear.some(([x,z,r])=>Math.hypot(a.array[i*16+12]-x,a.array[i*16+14]-z)<r)||districts.some(s=>Math.hypot(a.array[i*16+12]-s.x,a.array[i*16+14]-s.z)<10))continue;
       if(keep!==i){a.copyAt(keep,a,i);c?.copyAt(keep,c,i)}
       keep++;
     }
     m.count=keep;
   }
   register(m,role);
 };
 try{return build()}finally{materials.registerSeason=register}
}

