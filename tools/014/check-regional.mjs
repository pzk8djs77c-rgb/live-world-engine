import assert from 'node:assert/strict';
import {regionalPlan} from '../../preview/master-002/golden/regional-life255.js';
import {regionalLayout,clearSegment,clearPoint} from '../../preview/master-002/golden/regional-layout255.js';
import {DAY,HOME_BY} from '../../preview/master-002/golden/village255.js';
const jobs=['лесоруб','плотник','фермер','торговец','рыбак','ремесленник','каменщик','травник'];
let plans=0,poses=0,paths=0,events=0,working=0,maxArrival=0;
const stages=new Set();let corePlans=0,coreWork=0;
for(const region of [2,3])for(const count of [1,2,3,4])for(let day=1;day<=8;day++)for(const weather of ['Ясно','Дождь','Буря']){
 const households=Array.from({length:count*3},(_,i)=>({id:'H'+i}));
 const people=Array.from({length:count*3},(_,i)=>({id:'R'+(i+1),name:'Resident '+i,age:i%7===6?12:22+i,job:jobs[i%jobs.length],household:households[i].id}));
 const plan=regionalPlan(region,{people,households},day,weather);plans++;events+=plan.events.length;
 assert.equal(plan.cast.length,people.length);
 for(const a of plan.cast){
  const last=a.seq.at(-1);assert(last.inside&&last.end===DAY||last.inside&&Math.abs(last.end-DAY)<1e-6);
  assert(last.start<=HOME_BY+1e-6);maxArrival=Math.max(maxArrival,last.start);
  assert(Math.hypot(last.at[0]-a.door[0],last.at[1]-a.door[1])<1e-6);
  for(const [i,q] of a.seq.entries()){
   assert(q.end>q.start);
   if(i)assert(Math.abs(q.start-a.seq[i-1].end)<1e-6);
   stages.add(q.stage);if(q.activity==='work')working++;
   if(q.path){paths++;for(let j=1;j<q.path.points.length;j++)assert(clearSegment(q.path.points[j-1],q.path.points[j],plan.layout.blockers),'Blocked regional segment')}
  }
 }
 for(let i=0;i<121;i++)for(const p of plan.sample(i/121)){
  poses++;assert(p.projected.every(Number.isFinite));
  if(!p.inside)assert(clearPoint(p.projected,plan.layout.blockers),'Resident overlaps blocker');
  if(i/121>=HOME_BY/DAY)assert(p.inside);
 }
}
for(const houses of [2,4,8,16])for(let day=1;day<=8;day++)for(const weather of ['Ясно','Буря']){
 const people=Array.from({length:houses*4},(_,i)=>({id:i,name:'Core '+i,age:20+i%35,job:jobs[i%jobs.length],home:Math.floor(i/4)}));
 const plan=regionalPlan(0,{houses,farms:1,people},day,weather);corePlans++;
 assert.equal(plan.cast.length,people.length);
 for(const a of plan.cast){
  const last=a.seq.at(-1);assert(last.inside&&last.start<=HOME_BY+1e-6&&Math.abs(last.end-DAY)<1e-6);
  assert(Math.hypot(last.at[0]-a.door[0],last.at[1]-a.door[1])<1e-6);
  for(const q of a.seq){
   if(q.activity==='work')coreWork++;
   if(q.path)for(let j=1;j<q.path.points.length;j++)assert(clearSegment(q.path.points[j-1],q.path.points[j],plan.layout.blockers),'Blocked core segment');
  }
 }
 for(let i=0;i<121;i++)for(const p of plan.sample(i/121)){
  assert(p.projected.every(Number.isFinite));
  if(!p.inside)assert(clearPoint(p.projected,plan.layout.blockers),'Core resident overlaps blocker');
  if(i/121>=HOME_BY/DAY)assert(p.inside);
 }
}
assert(coreWork>0);
assert(paths>100&&working>100&&events>0);
for(const s of ['chop','garden','repair','sort','return','carry','speak','listen'])assert(stages.has(s),'Missing stage '+s);
console.log('REGIONAL255 '+JSON.stringify({plans,corePlans,coreWork,poses,paths,events,working,maxArrival,stages:[...stages].sort(),fixture:'synthetic-rosters',npcArtAccepted:false,weatherTransitionsAccepted:false}));
