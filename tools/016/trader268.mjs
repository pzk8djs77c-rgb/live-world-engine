import test from 'node:test';
import assert from 'node:assert/strict';
import {journey,caravan} from '../../preview/master-002/golden/trader268.js';
import * as T from '../../preview/master-002/foundation/vendor/three.module.min.js';
import {floor,waterLevel} from '../../preview/master-002/golden/terrain255.js';
test('Two consecutive trips stay on land, unload and reverse without a position jump',()=>{
 const scene=new T.Scene(),update=caravan(scene),animal=scene.getObjectByName('Donkey'),crate=scene.getObjectByName('Delivery');
 let prev,max=0,min=9;
 for(let i=0;i<7200;i++){
  const a=journey(1+Math.floor(i/3600),i%3600/3600);
  update(a,a);
  const p=animal.position;
  if(prev)max=Math.max(max,p.distanceTo(prev));prev=p.clone();
  min=Math.min(min,floor(p.x,p.z),a.y,floor(...a.person.projected));
  if(i%3600===2370)assert.ok(Math.abs(crate.position.y-floor(crate.position.x,crate.position.z))<1e-5);
 }
 console.log({max,min});
 assert.ok(max<.2);assert.ok(min>waterLevel);
 assert.deepEqual(journey(1,.31),journey(1,.31));
});
