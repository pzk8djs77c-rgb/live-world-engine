import * as T from '../foundation/vendor/three.module.min.js';
import {get} from './art.js';
import {clone} from './lib/SkeletonUtils.js';
import {clamp,floor,sin,cos,smooth} from './land.js';

// Preserve the lodge familiar. Adapt the CC0 small quadruped in bind space:
// shorten the muzzle, broaden cheeks and reshape the brush into a narrow tail.
// Coordinates are in the source GLB's centimetre transform (Z up).
export async function familiar(scene,shade){
 const glb=await get('Fox'),model=clone(glb.scene);
 const fur={Main:0x30293e,Main_Light:0x453850,Grey:0x262338,Black:0xab7284,Eyes:0xc2fa79};
 model.traverse(o=>{
  if(!o.isSkinnedMesh)return;
  const name=o.material.name,g=o.geometry.clone(),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const taper=smooth((y-.012)/.005),head=smooth((-y-.013)/.006)*smooth((z-.012)/.006);
   x*=1-.64*taper+.26*head;
   z+=(.0204-z)*.64*taper+.003*taper**2;
   y+=.72*Math.max(0,-y-.022);
   if(name==='Eyes'){x=Math.sign(x)*.00285+(x-Math.sign(x)*.00235)*1.76;z=.0215+(z-.0215)*1.65}
   p.setXYZ(i,x,y,z)
  }
  g.computeVertexNormals();o.geometry=g;
  o.material=new T.MeshLambertMaterial({color:fur[name],emissive:name==='Eyes'?0xa0fe56:0x000000});
  o.frustumCulled=false
 });
 const mixer=new T.AnimationMixer(model),clip=n=>mixer.clipAction(glb.animations.find(c=>c.name===n)).play();
 const walk=clip('Walk'),idle=clip('Idle'),shadow=new T.Mesh(new T.PlaneGeometry(.76,.6),shade);
 model.scale.set(.246,.219,.184);shadow.rotation.x=-1.571;scene.add(model,shadow);
 const sphere=new T.Sphere(new T.Vector3(),.81);
 return (t,dt,cone)=>{
  const x=-1.61+.45*sin(t*.71),z=3.88+.34*cos(t*.71),y=floor(x,z),pace=.77*Math.abs(cos(t*.71));
  sphere.center.set(x,y+.28,z);
  model.visible=shadow.visible=cone.intersectsSphere(sphere);
  if(!model.visible)return;
  walk.weight=pace;walk.timeScale=.69;idle.weight=1-pace;mixer.update(dt);
  model.rotation.y=1.26*cos(t*.71);model.position.set(x,y,z);shadow.position.set(x,y+.013,z)
 }
}
