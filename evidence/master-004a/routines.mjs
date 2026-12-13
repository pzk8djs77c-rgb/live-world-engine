import assert from 'node:assert/strict';
import fs from 'node:fs';
import {visualPlan,residentRoutine} from '../../preview/master-002/foundation/world-art-001a-villages.js';
import {arrange} from '../../preview/master-002/foundation/north/schedule.js';
import '../../preview/master-002/foundation/world-life-002.js';
const state={day:1,region:{version:1,settlements:[{},...['wood','food','mixed'].map((specialty,i)=>({name:specialty,specialty,pop:[16,22,14][i],wood:65,food:90}))]}};
LWERegionLife.ensure(state);
const view=LWERegionLife.snapshot(state,1);
const before=JSON.stringify([view,state]);
let samples=0;
function check(view){
 const plan=visualPlan(view),cast=arrange(plan.visible);
 assert.ok(cast.length<=16);
 assert.equal(new Set(cast.map(a=>a.p.id)).size,cast.length);
 for(const a of cast){
   const src=view.people.find(p=>p.id===a.p.id);
   for(const k of ['name','age','job','household'])assert.equal(a.p[k],src[k]);
   assert.equal(a.p.homeLot,Math.min(3,Math.floor(view.households.findIndex(h=>h.id===src.household)/3)));
   for(let i=0;i<=1000;i++){
     const t=i/1000,q=a.pose(t),v=residentRoutine(a.p,t);
     assert.equal(q.activity,v.activity);
     assert.equal(!!q.inside,v.inside);
     assert.ok([q.x,q.z,q.yaw].every(Number.isFinite)&&Math.hypot(q.x,q.z)<7.9);
     if(a.p.age<18)assert.notEqual(q.activity,'work');
     samples++;
   }
 }
 return cast;
}
const cast=check(view);
assert.equal(before,JSON.stringify([view,state]));
const example=structuredClone(view);
example.people[0].age=8;
example.people[0].job='ребёнок';
check(example);
const base=new URL('../../preview/master-002/',import.meta.url);
const html=file=>fs.readFileSync(new URL(file,base),'utf8').split('</script><main>')[1];
assert.equal(html('world-art-001a.html'),html('north-160.html').replace('north-entry.js','world-art-001a-entry.js'));
const input=file=>fs.readFileSync(new URL('foundation/'+file,base),'utf8').split('canvas.style.touchAction')[1].split('const fail=')[0];
assert.ok(input('north-valley.js').length>300);
assert.equal(input('north-valley.js'),input('world-art-001a-valley.js'));
console.log(JSON.stringify({samples,simulationUnchanged:true,inputHandlersUnchanged:true,adults:cast.length,identities:cast.map(a=>[a.p.id,a.p.job,a.p.homeLot])},null,2));
