// B2: deterministic regional daily presentation plans using real roster/home lots.
// All schedules exist independent of camera; no economic or save mutations.
import {visualPlan} from '../foundation/world-art-001a-villages.js';
import {regionalLayout,coreLayout,navigator} from './regional-layout255.js';
import {noise,DAY,HOME_BY} from './village255.js';
import {local} from './world255.js';
const roles={'лесоруб':'wood','строитель':'craft','плотник':'craft','каменщик':'craft','ремесленник':'craft','фермер':'field','травник':'field','торговец':'market','рыбак':'market','пекарь':'market','портной':'craft'};
const face=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
const clamp=t=>Math.max(0,Math.min(1,t));
export function regionalPlan(region,data,day,weather){
 const roster=region===0?{houses:Math.max(0,Math.min(16,Math.floor(data.houses)||0)),visible:(data.people??[]).map(p=>({...p,homeLot:p.home})).filter(p=>Number.isInteger(p.homeLot))}:visualPlan(data);
 const layout=region===0?coreLayout(roster.houses,data.farms):regionalLayout(region,roster.houses),route=navigator(layout),slots=new Map(),events=[];
 const cast=roster.visible.filter(p=>layout.houses[p.homeLot]).map(p=>{
  const n=Number(String(p.id).replace(/\D/g,''))||0,random=k=>noise(n+region*1000,k+day*101);
  const door=layout.houses[p.homeLot].door,pace=2.15+.45*noise(n,7);
  const a={p,n,random,door,pace,at:door,t:0,seq:[],deadline:Math.min(HOME_BY,31+8*random(4))};
  return a;
 });
 function stay(a,d,stage,activity,extra={}){
  if(d<=1e-8)return;
  a.seq.push({start:a.t,end:a.t+d,stage,activity,at:a.at,yaw:extra.yaw??0,...extra});a.t+=d;
 }
 function walk(a,to,path,stage='walk',extra={}){
  if(!path)throw Error('Missing regional path');
  stay(a,path.length/a.pace,stage,'walk',{path,...extra});a.at=to;
 }
 function home(a){
  if(a.at!==a.door){const path=route(a.at,a.door);walk(a,a.door,path,'return');}
  stay(a,DAY-a.t,weather==='Буря'?'shelter':'sleep','home',{inside:true});
 }
 for(const a of cast){
  const {p,random}=a;
  if(weather==='Буря'){stay(a,DAY,'shelter','home',{inside:true});continue}
  stay(a,1+5*random(1),'sleep','home',{inside:true});
  const role=p.age<18?'rest':roles[p.job]??'haul';
  const choices=[role,'water','rest'].map(k=>layout.stations.find(s=>s.key===k)).filter(Boolean);
  for(const s of choices){
   const out=route(a.at,s.work),back=route(s.work,a.door);
   if(!out||!back)continue;
   const arrival=a.t+out.length/a.pace,begin=Math.max(arrival,slots.get(s.key)??0);
   const duration=s.key==='rest'?2.8+random(6)*2:3.1+random(2)*2.5;
   // Reserve only actions that fit a genuine path home, not a disappearance.
   const end=begin+duration;
   if(end+back.length/a.pace>a.deadline)continue;
   if(begin>arrival)stay(a,begin-arrival,a.at===a.door?'sleep':'wait',a.at===a.door?'home':'idle',{inside:a.at===a.door});
   walk(a,s.work,out,'fetch',{tool:s.tool});
   stay(a,duration,s.stage,s.key==='rest'?'idle':'work',{yaw:face(s.work,s.p),tool:s.tool,item:s.item,slot:s.key});
   slots.set(s.key,end);
   // A carried item moves with the resident to a real nearby drop position.
   if(s.item&&s.key!=='water'){
    const drop=layout.storage,path=route(a.at,drop),ret=route(drop,a.door);
    if(path&&ret&&a.t+path.length/a.pace+.7+ret.length/a.pace<=a.deadline){
     walk(a,drop,path,'carry',{item:s.item});stay(a,.7,'place','work',{item:s.item});
    }
   }
  }
 }
 // Pair residents only if both can reach their meeting and return on time.
 for(let i=0;i+1<cast.length;i+=2){
  const a=cast[i],b=cast[i+1];if(weather==='Буря')break;
  const points=layout.meetings,arr=[a,b].map((p,j)=>route(p.at,points[j])),ret=[a,b].map((p,j)=>route(points[j],p.door));
  if(arr.some(p=>!p)||ret.some(p=>!p))continue;
  const begin=Math.max(a.t+arr[0].length/a.pace,b.t+arr[1].length/b.pace,slots.get('meeting')??0);
  if([a,b].some((p,j)=>begin+2.6+ret[j].length/p.pace>p.deadline))continue;
  for(const [j,p] of [a,b].entries()){
   const wait=begin-p.t-arr[j].length/p.pace;
   stay(p,wait,p.at===p.door?'sleep':'wait',p.at===p.door?'home':'idle',{inside:p.at===p.door});
   walk(p,points[j],arr[j],'meet');const peer=[b,a][j].p.id,yaw=face(points[j],points[1-j]);
   stay(p,1.3,j?'listen':'speak','social',{peer,yaw});stay(p,1.3,j?'speak':'listen','social',{peer,yaw});
  }
  slots.set('meeting',begin+2.6);events.push({where:'regional-meeting',region,begin,end:begin+2.6,members:[a.p.id,b.p.id],phase:'together'});
 }
 for(const a of cast)if(weather!=='Буря')home(a);
 function sample(f){
  const t=DAY*f;
  return cast.map(a=>{
   const q=a.seq.find(q=>q.end>t)??a.seq.at(-1),u=clamp((t-q.start)/(q.end-q.start)),p=q.path?q.path.at(u):{x:q.at[0],z:q.at[1],yaw:q.yaw};
   const [x,z]=local(p.x,p.z);
   return {id:a.p.id,name:a.p.name,job:a.p.job,age:a.p.age,region,homeLot:a.p.homeLot,x,z,projected:[p.x,p.z],yaw:p.yaw,stage:q.stage,activity:q.activity,inside:!!q.inside,progress:u,peer:q.peer,slot:q.slot,tool:q.tool,item:q.item};
  });
 }
 return {layout,cast,events,sample};
}
export function regionalReader(){
 const cache=new Map();
 return s=>{
  const actors=[],events=[];
  for(const region of [0,2,3]){
   const data=region===0?s:s.regional.find(q=>q.region===region),key=JSON.stringify([s.day,s.weather,data?.houses,data?.farms,data?.people?.map(p=>[p.id,p.job,p.age,p.household,p.home]),data?.households?.map(h=>h.id)]);
   let record=cache.get(region);
   if(record?.key!==key){record={key,plan:regionalPlan(region,data,s.day,s.weather)};cache.set(region,record)}
   actors.push(...record.plan.sample(s.dayFraction));events.push(...record.plan.events.filter(e=>s.dayFraction*DAY>=e.begin&&s.dayFraction*DAY<e.end));
  }
  return {actors,events};
 }
}
