import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as T from '../../preview/master-002/foundation/vendor/three.module.min.js';
import {GLTFLoader} from '../../preview/master-002/golden/lib/loader.js';
import {witchGround} from '../../preview/master-002/golden/witchHouse270.js';
import {outfit} from '../../preview/master-002/golden/attire270.js';
import {scale} from '../../preview/master-002/golden/joinery270.js';
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1}); // geometry only
let max=0;
const point=new T.Vector3(),loader=new GLTFLoader();
for(const [name,ratio] of [['Mage',.628],['Rogue_Hooded',.661],['Rogue_Hooded',.68],['Barbarian',.652]]){
 const bytes=readFileSync(new URL('../../preview/master-002/golden/models/'+name+'.glb',import.meta.url));
 const {scene,animations}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 scene.scale.setScalar(ratio);
 scene.traverse(o=>{if(/Shield|Mug|Spellbook|Knife|(?:1H|2H)_Axe|Wand/i.test(o.name))o.visible=false});
 const hat=scene.getObjectByName('Mage_Hat');
 if(hat){hat.rotation.x=-.57;hat.position.y+=.038;hat.scale.multiplyScalar(.94)}
 const dress=outfit(scene,.15);
 const mixer=new T.AnimationMixer(scene);let height=0,width=0,count=0;
 for(const clip of animations.filter(c=>['Idle','Walking_A','Running_A','Interact','PickUp','Use_Item'].includes(c.name))){
  mixer.stopAllAction();mixer.clipAction(clip).reset().play();
  for(let n=0;n<12;n++){
   if(!hat)dress(n%4);
   mixer.update(clip.duration/12);scene.updateMatrixWorld(true);count++;
   const box=new T.Box3();
   scene.traverseVisible(o=>{if(o.isMesh)for(let i=0;i<o.geometry.attributes.position.count;i++)
    box.expandByPoint(o.getVertexPosition(i,point).applyMatrix4(o.matrixWorld))});
   height=Math.max(height,box.max.y-box.min.y);
   if(/Walk|Idle/.test(clip.name))width=Math.max(width,box.max.x-box.min.x)
  }
 }
 console.log(name,ratio,{height,width,count});assert.ok(count>=36&&height>1.3);max=Math.max(max,height);
}
export function measure(mesh){
 const [start,end]=mesh.userData.panel,g=mesh.geometry,box=new T.Box3();
 for(let i=start;i<end;i++)box.expandByPoint(point.fromBufferAttribute(g.attributes.position,g.index.getX(i)));
 const {x,y}=box.getSize(point);
 assert.ok(y>max+.16&&x>1.18,mesh.name+' '+[x,y,max]);
 assert.ok(Math.abs(y-scale.spring-scale.rise)<.001);
 return {width:x,height:y}
}
const group=new T.Group();witchGround(group,{},0);
console.log('Witch panel',measure(group.children[0]));
const {house}=await import('../../preview/master-002/golden/cultures270.js');
const {regionalLayout,coreLayout}=await import('../../preview/master-002/golden/regional-layout255.js');
const {lots}=await import('../../preview/master-002/golden/layout252.js');
const {patterns,brodHouse}=await import('../../preview/master-002/golden/brod270.js');
// Read the same GLB bytes as the runtime without an HTTP server.
globalThis.ProgressEvent??=class {};
globalThis.fetch=async req=>new Response(readFileSync(new URL(req.url)));
await patterns();
for(let region=0;region<4;region++){
 const homes=!region?coreLayout(16).houses:region===1?lots.map(({x,z,yaw},i)=>({i,p:[x,z],yaw})):regionalLayout(region).houses;
 const forms=new Set();
 for(const h of homes){
  const mesh=region?house(group,{},h,region):brodHouse(group,{},h);
  measure(mesh);mesh.geometry.computeBoundingBox();
  const box=mesh.geometry.boundingBox;
  assert.ok(Number.isFinite(box.min.x+box.max.y+box.max.z));
  forms.add(box.max.y.toFixed(2))
 }
 console.log(region,homes.length,'panels checked, roof heights',Array.from(forms));
 assert.ok(forms.size>=3)
}
