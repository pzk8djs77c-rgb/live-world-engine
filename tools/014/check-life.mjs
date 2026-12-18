import assert from 'node:assert/strict';
import {planVillage,DAY,DEEP_NIGHT} from '../../preview/master-002/golden/village255.js';
const jobs=['лесоруб','плотник','фермер','торговец','рыбак','травник','пекарь','портной','каменщик','ремесленник'];
const season={winter:0,spring:0,autumn:0,summer:1};
let plans=0,poses=0,activities=new Set(),deliveries=0,events=0,maxArrival=0;
for(const size of [6,10,16])for(let day=0;day<20;day++)for(const weather of ['Ясно','Дождь','Буря']){
 const people=Array.from({length:size},(_,i)=>({id:'R'+(i+1),name:'Person '+i,age:i%7===5?12:20+(i*9)%51,job:jobs[i%jobs.length],household:'H'+Math.floor(i/3),homeLot:Math.floor(i/4)}));
 const data={food:day%5===0?0:80,wood:day%3===0?40:100};
 const plan=planVillage(people,data,{day,weather});
 plans++;deliveries+=plan.deliveries.length;events+=plan.events.length;
 for(const a of plan.cast){
  assert(a.done&&a.seq.length>0);
  assert(Math.abs(a.seq.at(-1).end-DAY)<1e-6,'Unfinished timeline '+a.p.id);
  for(let i=0;i<a.seq.length;i++){
   const q=a.seq[i];activities.add(q.stage);
   if(i)assert(Math.abs(q.start-a.seq[i-1].end)<1e-6,'Timeline gap');
   if(q.activity==='walk')assert(q.path&&q.path.length>0);
  }
  const last=a.seq.at(-1);assert(last.inside);
  assert(Math.hypot(last.x-a.door[0],last.z-a.door[1])<.00001);
  assert(last.start<=DEEP_NIGHT*DAY+1e-5,'Late arrival '+JSON.stringify({day,weather,id:a.p.id,start:last.start}));
  maxArrival=Math.max(maxArrival,last.start);
 }
 for(let i=0;i<=120;i++){
  const f=i/121,frame=plan.sample(f,season);
  for(const p of frame.poses){
   assert(Number.isFinite(p.x)&&Number.isFinite(p.z));poses++;
   if(f>=DEEP_NIGHT)assert(p.inside,'Resident outdoors at deep night');
  }
 }
 const slots=new Map();
 for(const r of plan.book){
  assert((slots.get(r.slot)??0)<=r.start+1e-6,'Overlapping reservation');
  slots.set(r.slot,r.end)
 }
}
assert(activities.has('chop')&&activities.has('garden')&&activities.has('plane'),'Professions lost');
assert(deliveries>0&&events>0);
console.log('LIFE255 '+JSON.stringify({plans,poses,activities:[...activities].sort(),deliveries,events,maxArrival,deepNight:DEEP_NIGHT,fixture:'synthetic-rosters',actualBrowser:false,visualAccepted:false}));
