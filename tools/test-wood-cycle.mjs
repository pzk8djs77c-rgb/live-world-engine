import assert from 'node:assert/strict';
import {woodCycle} from '../preview/master-002/foundation/valley170/wood-cycle.js';
const stages=new Set();let samples=0;
for(let i=0;i<32;i++){
 const w=Object.freeze([-4.83+.24*Math.sin(i),-.45+.9*i/31]);let last;
 for(let j=0;j<=1000;j++){
 const p=woodCycle(w,.19+.26*j/1000);samples++;stages.add(p.stage);
 assert([p.x,p.z,p.yaw,p.stride].every(Number.isFinite));
 assert(p.x<=w[0]+1e-8&&p.x>=w[0]-1.00001&&p.z>=w[1]-1e-8&&p.z<=w[1]+.46001);
 assert.equal(p.activity,'work');assert.equal(p.carrying,['carry','place'].includes(p.stage));
 if(last){assert(Math.hypot(p.x-last.x,p.z-last.z)<.02);assert(!last.delivered||p.delivered)}last=p;
 }
 assert.equal(last.stage,'settle');assert(last.delivered);assert.equal(last.x,w[0]);assert.equal(last.z,w[1]);assert(!woodCycle(w,.19).delivered);
}
assert.equal(stages.size,6);console.log(samples+' wood cycle pose samples passed');
