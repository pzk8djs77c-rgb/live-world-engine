// Node 22+ (built-ins and the game's own vendor module only).
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planVillage,DAY} from '../../preview/master-002/foundation/life220/village.js';
import {visualPlan} from '../../preview/master-002/foundation/world-art-001a-villages.js';
import {geometry,profile} from '../../preview/master-002/foundation/life220/tailor.js';
const source=readFileSync(new URL('../../evidence/master-010/roster.json',import.meta.url),'utf8');
const data=JSON.parse(source);
const {visible}=visualPlan(data);
const summer={summer:1},annual=new Map(),types=new Set();
let total=0,leases=0,social=0,least=Infinity,peak=0,history=new Map();
for(let day=1;day<=32;day++){
 const v=planVillage(visible,data,{day},history);
 history=v.bonds;
 const ends={};
 for(const b of v.book){
  assert(b.start>=(ends[b.slot]||0)&&b.end>b.start&&b.end<DAY);
  ends[b.slot]=b.end;leases++;
 }
 assert.equal(v.cast.length,16);
 for(const a of v.cast){
  let t=0;
  for(const q of a.seq){
   assert.equal(q.start,t);assert(q.end>t);t=q.end;
   if(q.stage==='chop'){
    assert.equal(a.p.job,'лесоруб');assert.equal(q.tool,'axe');
    annual.set(a.p.id,(annual.get(a.p.id)||0)+1);
   }
   if(q.tool==='axe')assert.equal(a.p.job,'лесоруб');
   if(q.slot)assert(v.book.some(b=>b.id===a.p.id&&b.slot===q.slot&&b.start<=q.start&&b.end>=q.end));
   for(const value of Object.values(q.to))assert(value>=0&&value<=1);
  }
  assert.equal(t,DAY);assert(a.seq.at(-1).inside);
 }
 for(let step=0;step<600;step++){
  const {poses,active}=v.sample(step/600,summer);
  total++;
  const slots=new Set();
  for(let i=0;i<poses.length;i++){
   const p=poses[i];types.add(p.stage);
   assert(Number.isFinite(p.x+p.z+p.yaw+p.stride));
   if(p.slot){assert(!slots.has(p.slot));slots.add(p.slot)}
   if(p.inside||p.activity==='walk')continue;
   for(const b of poses.slice(i+1))if(!b.inside&&b.activity!=='walk')least=Math.min(least,Math.hypot(p.x-b.x,p.z-b.z));
  }
  peak=Math.max(peak,poses.filter(p=>p.stage==='chop').length);
  assert(poses.filter(p=>p.stage==='sit').length<=2);
  assert(poses.filter(p=>p.stage==='eat').length<=3);
  for(const e of active){
   const [a,b]=e.poses;
   assert.equal(a.peer,e.members[1]);assert.equal(b.peer,e.members[0]);
   assert(Math.hypot(a.x-b.x,a.z-b.z)<1);
   if(e.where==='market')assert(e.members.includes(e.owner));
   else assert.notEqual(a.stage,b.stage);
   social++;
  }
 }
}
assert.equal(peak,1);assert.equal(annual.size,6);
assert(least>.34);
for(const s of ['plane','repair','chop','unload','wave','eat','garden','carry','speak','rest','sit','draw','offer','take'])assert(types.has(s));
const plan=planVillage(visible,data,{day:1});
const f=.157,frame=plan.sample(f,summer);
const storm=planVillage(visible,data,{day:1,weather:'Буря'},new Map(),{...frame,time:f*DAY});
assert.equal(storm.book.length,0);
assert(storm.sample(f+.25,summer).poses.every(q=>q.inside));
const child={...visible[0],age:8,job:'ребёнок',guardian:visible[1].name};
const family=planVillage([child,...visible.slice(1)],data,{day:2});
assert(family.cast[0].seq.every(q=>q.activity!=='work'));
const hungry=planVillage(visible,{...data,food:0},{day:3});
assert(!hungry.cast.some(a=>a.seq.some(q=>q.stage==='eat')));
assert.equal(JSON.stringify(data),source);
assert.deepEqual(plan.sample(f,summer).poses.map(p=>p.stage),frame.poses.map(p=>p.stage));
const silhouettes=new Set(plan.cast.map(a=>JSON.stringify(profile(a))));
assert.equal(silhouettes.size,16);
const triangles=[];
for(let season=0;season<4;season++)for(const low of [false,true]){
 const g=geometry(plan.cast.map(profile),season,low);
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
 assert(g.attributes.joint.array.every(k=>k>=0&&k<176));triangles.push(g.index.count/3);g.dispose();
}
console.log(JSON.stringify({days:32,samples:total,reservations:leases,socialPairSamples:social,minimumStationaryDistance:least,peakChoppers:peak,chopsByWorker:Object.fromEntries(annual),stages:[...types],seasonalTrianglesNearAndMid:triangles},null,2));
