import assert from 'node:assert/strict';
import * as T from '../../preview/master-002/foundation/vendor/three.module.min.js';
import {coreLayout} from '../../preview/master-002/golden/regional-layout255.js';
import {millWheel} from '../../preview/master-002/golden/wheel270.js';
import {floor,waterLevel} from '../../preview/master-002/golden/terrain255.js';
const scene=new T.Scene(),house=new T.Group(),q=coreLayout().houses[0];
house.position.set(q.p[0],floor(...q.p),q.p[1]);house.rotation.y=q.yaw;
const spin=millWheel(scene,house),wheel=scene.getObjectByName('MillWheel270'),mesh=wheel.children[0];
const pt=new T.Vector3();let low=Infinity,high=-Infinity,bank=Infinity;
for(let j=0;j<48;j++){
 spin(j*Math.PI*2/48/.455);scene.updateMatrixWorld(true);let min=Infinity;
 const attr=mesh.geometry.attributes.position;
 for(let i=0;i<attr.count;i++){
  pt.fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld);
  min=Math.min(min,pt.y);bank=Math.min(bank,pt.y-floor(pt.x,pt.z));
 }
 low=Math.min(low,min);high=Math.max(high,min)
}
console.log({low,high,bank,waterLevel});
assert.ok(high<waterLevel&&bank>0);
