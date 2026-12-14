import assert from 'node:assert/strict';
import {selectFarmer,farmPlan} from '../preview/master-002/foundation/life191/farm.js';
const roster=Array.from({length:7},(_,i)=>({p:{id:'R'+(i+1),age:31,job:'фермер'},area:'crop',n:i+1,work:[(i-3)*.19,-3.96]}));
assert.equal(selectFarmer(roster),roster[3]);assert.equal(selectFarmer([]),null);assert.equal(selectFarmer([{...roster[0],p:{...roster[0].p,age:8}}]),null);assert.equal(selectFarmer([{...roster[0],p:{...roster[0].p,job:'рыбак'}}]),null);
let count=0;
for(const a of roster)for(const season of ['spring','summer','autumn','winter']){
 const f=farmPlan(a),s={spring:0,summer:0,autumn:0,winter:0,[season]:1},stages=new Set(),offset=((a.n%7)-3)*.005;let prev=null,delivered=false;
 for(let j=0;j<=1000;j++){
  const q=f.sample(.18-offset+j*.00028,s);assert.equal(q.id,a.p.id);assert(q.crate.every(Number.isFinite));assert(!delivered||q.delivered);delivered=q.delivered;
  if(q.pose){const x=q.pose;stages.add(x.stage);assert([x.x,x.z,x.yaw].every(Number.isFinite));assert(Math.abs(x.x)<=.75+1e-8&&x.z>=-5.27-1e-8&&x.z<=-3.96+1e-8);assert.equal(!!x.farmCarry,['carry','place'].includes(x.stage));assert.equal(x.activity,'work');if(prev)assert(Math.hypot(x.x-prev.x,x.z-prev.z)<.025);prev=x;}else prev=null;count++;
 }
 assert.equal(stages.size,7);assert(delivered);assert(!f.sample(0,s).delivered);assert.equal(f.sample(.32-offset,s).item,({spring:'seedlings',summer:'vegetables',autumn:'harvest',winter:'supplies'}[season]));
}
console.log(count+' farm state samples passed');
