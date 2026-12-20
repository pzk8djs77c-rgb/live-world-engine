// Build 255 northern planner. One clock, bounded home-return scheduling. No colony writes.
// Schedule in next-free order, so reservations include approach and delivery.
// Reconstructing a pose after camera culling never advances another clock.
import {clearance} from '../foundation/valley170/schedule.js';
const {min,max,PI,hypot,sin,cos,atan2}=Math;
export const DAY=60;
// Day fraction .66 is the hard ordinary-resident deep-night gate.
export const DEEP_NIGHT=.66,HOME_BY=DAY*DEEP_NIGHT;
const doors=[[-2.15,-.6],[2.15,-.6],[-2.15,.62],[2.15,.62]];
const seats=[[.04,6.65],[.66,6.65]];
const walks=[[-1.58,-4.05],[1.44,-4.55],[-3.66,.25],[4.18,-1.03],[.59,4.23],[1.53,5.25],[-.13,5.53],[1.74,7.23],[-.48,8.07],[.12,2.4],[-.33,-2.14],[.14,-.38],[1.38,4.18],[-.23,1.14],[-1.4,.08],[2.96,.29]];
const meeting=[[[1.31,6.25],[1.96,6.52]],[[-.68,6.88],[-.91,7.53]],[[-.38,4.77],[.36,4.83]],[[.24,-3.03],[.53,-3.64]],[[2.04,-.05],[2.65,-.08]]];
export const jobs={
 wood:{get:[-4.32,0],work:[-5.01,.04],target:[-5.47,.04],drop:[-5.88,1.36],tool:'axe',stage:'chop',item:'logs'},
 craft:{get:[4.12,-.33],work:[4.98,0],target:[5.43,0],drop:[5.66,1.03],tool:'plane',stage:'plane',item:'boards'},
 field:{get:[-.08,-3.86],work:[-.39,-4.54],target:[-.82,-4.46],drop:[.54,-5.13],tool:'hoe',stage:'garden',item:'harvest'},
 market:{get:[-1.42,5.92],work:[-1,6.11],target:[-1.42,5.32],drop:[-.38,6.1],stage:'sort',item:'basket'},
 haul:{get:[-4.32,.08],work:[-5.06,-1.34],target:[-5.2,-2.18],drop:[-6.22,-.72],stage:'unload',item:'logs'},
 repair:{get:[3.92,.1],work:[4.87,1.52],target:[5.31,1.52],drop:[5.48,2.1],tool:'mallet',stage:'repair',item:'boards'},
 herb:{get:[-4.32,-3.12],work:[-4.78,-3.04],target:[-5.18,-3.04],drop:[-4.72,-2.61],tool:'shears',stage:'gather',item:'herbs'},
 bake:{get:[-2.85,5.16],work:[-3.24,5.36],target:[-3.62,5.36],drop:[-3.32,5.94],tool:'paddle',stage:'bake',item:'bread'},
 sew:{get:[3.03,5.36],work:[3.61,5.42],target:[4.02,5.42],drop:[3.83,6.03],tool:'needle',stage:'sew',item:'cloth'},
 water:{get:[1.58,4.51],work:[2.65,4.45],target:[3.35,4.07],drop:[.81,4.82],stage:'draw',item:'bucket'}
};
const role={'лесоруб':'wood','плотник':'craft','каменщик':'craft','ремесленник':'craft','фермер':'field','торговец':'market','рыбак':'market','травник':'herb','пекарь':'bake','портной':'sew'};
export const labels={home:'дома',sleep:'спит',depart:'выходит из дома',walk:'прогуливается',wait:'ждёт у площади',return:'возвращается домой',fetch:'идёт за инструментом',equip:'берёт инструмент',tool:'несёт инструмент',chop:'колет дрова',plane:'строгает доску',chisel:'обтёсывает камень',garden:'ухаживает за грядкой',plant:'высаживает рассаду',tidy:'убирает снег',reap:'собирает урожай',sort:'раскладывает товар',unload:'разбирает воз',repair:'чинит ящик',draw:'набирает воду',pick:'подбирает груз',carry:'несёт груз',place:'разгружает',offer:'передаёт корзину',take:'принимает корзину',shop:'идёт на рынок',meet:'идёт на встречу',speak:'рассказывает',listen:'слушает',wave:'приветствует',sit:'сидит у огня',rest:'отдыхает',eat:'перекусывает',play:'играет',watch:'наблюдает за работой',shelter:'укрывается от бури',hurry:'спешит в укрытие',check:'проверяет запасы',pause:'переводит дух',warming:'греется у огня'};
Object.assign(labels,{drink:'принимает зелье',visit:"идёт к ведьме",trade:"меняет травы на зелье",gather:'собирает травы',bake:'печёт хлеб',sew:'шьёт одежду'});
const cargo={potion:'зелье',herbs:'травы',bread:'хлеб',cloth:'ткань',logs:'дрова',boards:'доски',basket:'корзину',harvest:'урожай',bucket:'воду',stone:'камень'};
const clamp=t=>max(0,min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const face=(a,b)=>atan2(b[0]-a[0],b[1]-a[1]);
const turn=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*ease(t);
export function noise(id,key){
 let x=Math.imul(id+1,0x9e3779b1)^Math.imul(key+41,0x5bd1e995);
 x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)/4294967296;
}
function family(a,b){
 return !!a.household&&a.household===b.household||a.partner===b.name||a.guardian===b.name||b.guardian===a.name||a.parents?.includes(b.name)||b.parents?.includes(a.name);
}
// Walk along the crossroads. The southern lane passes to the right of
// the market awning and around, not through, the bench and fire ring.
import {trail as forestTrail} from "../foundation/grove242/path.js?r=242b";
function route(start,end,lane){
 const pts=[start],add=p=>{if(dist(pts.at(-1),p)>.025)pts.push(p)};
 function exit(p){
  let [x,z]=p,r=[];
  if(z>6.36){
   const side=x<.32?-.5:1.23;
   if(z>7.16&&Math.abs(x-.34)<.63)r.push([side,z]);
   r.push([side,6.26]);
  }
  if(z>4.1)r.push([.29+lane,5.91],[.24+lane,4.04]);
  else if(z< -3.72)r.push([lane,-3.85]);
  else if(Math.abs(x)>3.66)r.push([Math.sign(x)*3.81,lane]);
  else if(Math.abs(x)>.61)r.push([lane,z]);
  return r;
 }
 const [x,z]=start,[u,v]=end;
 if(z>4.05&&v>4.05){
  if(x<-.52&&z<6.28)add([-.23,6.08]);
  if(max(z,v)>6.35&&(x-.33)*(u-.33)<0){add([x<.33?-.49:1.22,6.21]);add([u<.33?-.49:1.22,6.21])}
  else if(max(z,v)>6.35&&min(z,v)<6.31)add([(z>v?x:u)<.33?-.5:1.23,6.22]);
  if(u<-.52&&v<6.28)add([-.23,6.08]);
 }else if(!(x*u>0&&min(Math.abs(x),Math.abs(u))>3.74||z< -3.76&&v< -3.76)){
  exit(start).forEach(add);
  if(z*v<0||max(Math.abs(x),Math.abs(u))>3.66)add([lane,lane]);
  exit(end).reverse().forEach(add);
 }
 add(end);
 const lengths=[0];for(let j=1;j<pts.length;j++)lengths.push(lengths[j-1]+dist(pts[j-1],pts[j]));
 const length=lengths.at(-1);
 function at(d){
  let j=1;while(j<pts.length-1&&lengths[j]<d)j++;
  const a=pts[j-1],b=pts[j],t=clamp((d-lengths[j-1])/(lengths[j]-lengths[j-1]));
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 }
 return {length,sample(t){
  const d=length*t,[x,z]=at(d);
  return {x,z,yaw:face(at(d-.17),at(d+.17)),stride:d};
 }};
}
const bond=(a,b)=>[a.p.id,b.p.id].sort().join('/');
const friends=(a,b)=>family(a.p,b.p)?'family':'friends';
const special=(a)=>a.p.age<18?'play':role[a.p.job]||'craft';
export function planVillage(people,data,world,history=new Map(),interruption=null){
 const day=world.day,storm=world.weather==='Буря',food=data.food>0;
 const cast=people.map((p,i)=>{
  const n=Number(p.id.slice(1))||0,seed=k=>noise(n,k),r=k=>noise(n,day*103+k);
  const old=interruption?.poses[i],start=old?interruption.time:0;
  const door=doors[p.homeLot]||doors[0];
  const a={p,n,door,at:old?[old.x,old.z]:door,t:start,seq:[],lane:(seed(5)-.5)*.57,pace:1.38+.51*seed(7)-(p.age>=50?.15:0),bed:27+14.5*seed(10)+r(4)*2-(p.age<18?3:0),wake:.21+6.6*seed(8)+r(9)*2.1,
   needs:old?{...old.needs}:{hunger:.13+.57*r(1),fatigue:.04+.22*seed(3),company:.12+.54*r(7)},duty:0,met:0,round:0,curious:seed(15),sociable:seed(14),industry:seed(13),stride:0};
  a.bed=min(a.bed,HOME_BY-2.6);a.deadline=min(HOME_BY,a.bed+3.4);
  a.area=special(a);return a;
 });
 const slots=new Map(),book=[],events=[],deliveries=[],bonds=new Map(history);
 const free=(k,t)=>(slots.get(k)??0)<=t;
 function reserve(k,a,t,end=a.t){
  if(!free(k,t))throw Error('Double booking '+k);
  slots.set(k,end);book.push({slot:k,id:a.p.id,start:t,end});
 }
 function append(a,d,stage,activity,extra={}){
  if(d<1e-6)return;
  const from={...a.needs},w=activity==='work',onFoot=activity==='walk';
  const rest=['sit','sleep','shelter','rest','warming'].includes(stage);
  a.needs.hunger=clamp(from.hunger+d*(stage==='eat'?-.58:.016+.024*noise(a.n,25)));
  a.needs.fatigue=clamp(from.fatigue+d*(rest?-.33:w?.063:onFoot?.036:.008)*(a.p.age>48?1.19:1));
  a.needs.company=clamp(from.company+d*(extra.peer&&activity==='social'?-.32:.017+.019*a.sociable));
  const q={start:a.t,end:a.t+d,stage,activity,x:a.at[0],z:a.at[1],yaw:extra.yaw??0,stride:a.stride,from,to:{...a.needs},...extra};
  a.seq.push(q);a.t=q.end;
 }
 function go(a,to,stage='walk',extra={}){
  const path=route(a.at,to,a.lane);
  if(path.length>.025){
   append(a,path.length/(a.pace*(extra.item?.83:stage==='hurry'?1.24:1)),stage,'walk',{path,...extra});
   a.stride+=path.length;
  }
  a.at=to;
 }
 function homeTravel(a,from=a.at){return route(from,a.door,a.lane).length/a.pace}
 function settle(a,stage){
  go(a,a.door,stage==='shelter'?'hurry':'return');
  append(a,DAY-a.t,stage,'home',{inside:true});
  a.done=true;
 }
 function duty(a,key,r){
  const j=jobs[key],t=a.t,stone=a.p.job==='каменщик'&&key==='craft';
  const tool=stone?'chisel':j.tool,item=stone?'stone':j.item;
  go(a,j.get,tool?'fetch':key==='market'?'shop':'check');
  const yaw=face(j.work,j.target),meta={slot:key,yaw,tool};
  if(tool)append(a,.53,'equip','work',{...meta,yaw:face(j.get,j.work)});
  go(a,j.work,tool?'tool':'walk',{tool,slot:key});
  append(a,1.96+1.01*r,stone?'chisel':j.stage,'work',meta);
  if(tool)append(a,.36,'pause','idle',meta);
  append(a,.61,'pick','work',{slot:key,yaw,item});
  go(a,j.drop,'carry',{slot:key,item});
  append(a,.68,'place','work',{slot:key,item,yaw:face(j.work,j.drop)});
  deliveries.push({key,item,time:a.t,id:a.p.id});
  reserve(key,a,t);if(key==='water')a.water=true;else a.duty++;
 }
 function pair(a,b,k,market){
  const t=a.t,points=market?[jobs.market.get,jobs.market.drop]:meeting[k],where=market?'market':friends(a,b);
  const members=[a.p.id,b.p.id],metadata=[a,b].map((p,i)=>({peer:members[1-i],relation:friends(a,b),yaw:face(points[i],points[1-i])}));
  go(a,points[0],market?'shop':'meet',{peer:b.p.id});go(b,points[1],market?'shop':'meet',{peer:a.p.id});
  if(market){append(a,1,'sort','work',{yaw:PI,slot:'market'});go(a,jobs.market.work,'walk',{item:'basket'})}
  const begin=max(a.t,b.t);
  for(const [i,p] of [a,b].entries()){
   const m=metadata[i];
   append(p,begin-p.t,market&&i===0?'offer':'wait','idle',{...m,item:market&&i===0?'basket':null});
   if(market)append(p,1.25,i?'take':'offer',i?'social':'work',{...m,slot:i?null:'market'});
   else {
    append(p,.64,i?'listen':'wave','social',m);
    append(p,1.18,i?'speak':'listen','social',m);
    append(p,1.12,i?'listen':'speak','social',m);
   }
   p.met++;p.lastMeet=begin;
  }
  const end=a.t;
  if(market){
   go(b,[.67,5.26],'carry',{item:'basket'});append(b,.63,'place','work',{item:'basket',yaw:.65});
   a.duty++;reserve('market',a,t,b.t);
  }else {reserve('meeting'+k,a,t);reserve(free('chat0',t)?'chat0':'chat1',a,t)}
  events.push({where,begin,end,members,occasion:market?'exchange':'family-talk'});
  const key=bond(a,b);bonds.set(key,min(6,(bonds.get(key)||0)+1));
 }
 for(const a of cast){
  if(interruption&&!interruption.poses[cast.indexOf(a)].inside)continue;
  if(storm){
   // During a full storm day only a rotating watch leaves the houses.
   // An acute interruption instead sends everyone straight to shelter.
   if(!interruption&&a.p.age>=18&&a.p.age<55&&(a.n+day)%3===0){
    const post=walks[cast.indexOf(a)],wait=3+a.wake+noise(a.n,day+13)*18,watch=2+noise(a.n,5);
    const outward=route(a.door,post,a.lane).length/a.pace;
    const back=route(post,a.door,a.lane).length/(a.pace*1.24);
    if(wait+outward+watch+back<=HOME_BY){
     append(a,wait,'shelter','home',{inside:true});
     go(a,post,'check');append(a,watch,'check','idle',{yaw:face(post,a.door)});settle(a,'shelter');
    }else{append(a,DAY-a.t,'shelter','home',{inside:true});a.done=true}
   }else {append(a,DAY-a.t,'shelter','home',{inside:true});a.done=true}
   continue;
  }
  if(!interruption&&!storm&&day%2===1&&a===(cast.find(b=>b.area==='herb')||cast.find(b=>b.p.age>=18))){
   const trail=forestTrail.slice().reverse().map(([x,z])=>[x-38,z+62]);
   // A visit is only scheduled if the existing travel and a real walk home fit.
   if(35+homeTravel(a,[-3.81,0])<=HOME_BY){
   a.deadline=HOME_BY;
   append(a,3,'sleep','home',{inside:true});
   const trip=(points,item)=>{
    let left=14;
    const paths=points.map((to,i)=>route(i?points[i-1]:a.at,to,a.lane));
    const total=paths.reduce((sum,p)=>sum+p.length,0);
    for(const path of paths){
     append(a,left*path.length/total,item==='herbs'?'visit':'carry','walk',{path,item});
     a.stride+=path.length
    }
    a.at=points.at(-1)
   };
   trip(trail,'herbs');
   append(a,3,'trade','social',{yaw:PI*.71,item:'basket'});
   trip(trail.slice(0,-1).reverse().concat([[-3.81,0]]),'potion');
   append(a,1,'drink','idle',{item:'potion'});
   a.needs.fatigue*=.18;
   a.seq.at(-1).to.fatigue=a.needs.fatigue;
   settle(a,'sleep');continue
   }
  }
  append(a,min(DAY-a.t,a.wake),'sleep','home',{inside:true});
 }
 // Needs, profession, habit and the state of the village compete for the
 // next action. No resident owns a workplace for the entire shift.
 for(let iter=0;iter<1024;iter++){
  let a=null;
  for(const p of cast)if(!p.done&&(!a||p.t<a.t))a=p;
  if(!a)break;
  const t=a.t,n=a.n,r=k=>noise(n,day*809+a.round*23+k);
  if(storm&&t<DAY-9)append(a,.12+r(3)*1.75,'watch','idle',{yaw:face(a.at,a.door)});
  if(storm||t>=a.bed||t+homeTravel(a)>=a.deadline-.1||t>31&&a.needs.fatigue>.85&&r(1)>.55){settle(a,storm?'shelter':'sleep');continue}
  const {hunger,fatigue,company}=a.needs,key=a.area;
  const others=cast.filter(b=>a!==b&&!b.done&&b.t<=t+1.9&&b.t<b.bed&&b.t+homeTravel(b)<b.deadline-.1&&t-(b.lastMeet??-10)>5);
  const candidate=others.sort((u,v)=>{
   const interest=b=>Number(!!family(a.p,b.p))*1.65+(bonds.get(bond(a,b))||0)*.13+b.needs.company-.05*dist(a.at,b.at)+noise(n,b.n+day)*.72;
   return interest(v)-interest(u);
  })[0];
  const choices=[],add=(score,fn)=>choices.push({score,fn});
  if(key!=='play'&&t<31&&free(key,t)){
   const priority=(a.duty?-.42:1.12)+a.industry*.6+.27*r(1)+(key==='wood'&&data.wood<60?.6:0);
   add(priority,()=>key==='market'&&candidate&&food&&candidate.p.age>=18?pair(a,candidate,0,true):duty(a,key,r(2)));
  }
  const seat=seats.findIndex((s,i)=>free('seat'+i,t));
  if(fatigue>.39&&seat!==-1)add(fatigue*1.6+.18,()=>{
   go(a,seats[seat]);append(a,2.1+1.4*r(8),'sit','idle',{yaw:0});reserve('seat'+seat,a,t);
  });
  const point=walks.map((p,i)=>({p,i,s:dist(a.at,p)*.07+noise(n+i*77,day+a.round*57)*.74}))
   .filter(o=>free('path'+o.i,t)&&dist(a.at,o.p)>.55).sort((a,b)=>a.s-b.s)[0];
  function visit(stage,d,activity='idle'){
   if(point){go(a,point.p);reserve('path'+point.i,a,t,a.t+d)}
   append(a,d,stage,activity,{yaw:Math.abs(a.at[0])>3?Math.sign(a.at[0])*PI/2:(r(4)-.5)*2.1});
  }
  const table=['meal0','meal1','meal2'].find(k=>free(k,t));
  if(food&&hunger>.39+.28*noise(n,20)&&table)add(hunger*1.93,()=>{
   visit('eat',1.65+r(3)*.65);reserve(table,a,t);
  });
  if(fatigue>.49)add(fatigue*1.48,()=>visit('rest',1.82+r(4)));
  if(candidate&&t<32&&(free('chat0',t)||free('chat1',t))&&t-(a.lastMeet??-10)>5){
   const value=i=>dist(a.at,meeting[i][0])+dist(candidate.at,meeting[i][1])+noise(n,day+i)*5;
   const k=meeting.map((_,i)=>i).filter(i=>free('meeting'+i,t)).sort((i,j)=>value(i)-value(j))[0];
   if(k!==undefined)add(company*1.39+a.sociable*.29+(!a.met&&family(a.p,candidate.p)?.42:0),()=>pair(a,candidate,k,false));
  }
  const second=key==='wood'?'haul':key==='craft'?'repair':null;
  if(second&&free(second,t)&&t<31&&!a.duty)add(.96+.29*r(3),()=>duty(a,second,r(5)));
  if(a.p.age>=18&&!a.water&&free('water',t)&&t<31)add(.55+r(6)*.5,()=>duty(a,'water',r(4)));
  if(key==='play')add(.85+r(8)*.41,()=>visit('play',1.77+r(5),'play'));
  add(.38+.34*r(7)+.22*a.curious,()=>visit(!food?'check':point?.p[1]>7?'warming':r(3)>.5?'watch':'pause',.96+1.43*r(9)));
  // Evaluate proposed actions with their actual approach, dwell, handover
  // and delivery durations. Roll back a rejected proposal completely,
  // including the partner's schedule, station reservations and social bonds.
  const snapshot=p=>({ ...p, needs:{...p.needs}, seq:p.seq.slice() });
  function restore(p,old){
   for(const k of Object.keys(p))if(!(k in old))delete p[k];
   Object.assign(p,old);
  }
  let accepted=false;
  for(const choice of choices.sort((x,y)=>y.score-x.score)){
   const aa=snapshot(a),bb=candidate?snapshot(candidate):null;
   const before=[book.length,events.length,deliveries.length],oldSlots=new Map(slots),oldBonds=new Map(bonds);
   choice.fn();
   const partnerChanged=bb&&candidate.seq.length!==bb.seq.length;
   if(a.t+homeTravel(a)<=a.deadline+1e-6&&(!partnerChanged||candidate.t+homeTravel(candidate)<=candidate.deadline+1e-6)){accepted=true;break}
   restore(a,aa);if(bb)restore(candidate,bb);
   book.length=before[0];events.length=before[1];deliveries.length=before[2];
   slots.clear();for(const [k,v] of oldSlots)slots.set(k,v);
   bonds.clear();for(const [k,v] of oldBonds)bonds.set(k,v);
  }
  if(!accepted)settle(a,'sleep');else a.round++;
 }
 if(cast.some(a=>!a.done))throw Error('Unfinished daily plan');
 function pose(a,t,season){
  const i=a.seq.findIndex(q=>q.end>t),q=a.seq[i<0?a.seq.length-1:i],prev=a.seq[i-1];
  const u=clamp((t-q.start)/(q.end-q.start)),blend=ease((t-q.start)/min(.32,(q.end-q.start)*.52));
  const point=(k,f)=>k.path?k.path.sample(f):k,pos=point(q,u);
  const stage=q.stage==='garden'?(season.winter>.5?'tidy':season.spring>.5?'plant':season.autumn>.5?'reap':'garden'):q.stage;
  const needs={};for(const k of ['hunger','fatigue','company'])needs[k]=q.from[k]+(q.to[k]-q.from[k])*u;
  const peer=q.peer&&cast.find(b=>b.p.id===q.peer)?.p.name;
  return {x:pos.x,z:pos.z,yaw:prev&&!prev.inside?turn(point(prev,1).yaw,pos.yaw,blend):pos.yaw,stride:q.stride+(q.path?pos.stride:0),inside:!!q.inside,activity:q.activity,stage,tool:q.tool,item:q.item,peer:q.peer,relation:q.relation,slot:q.slot,needs,prev,blend,u,
   caption:stage==='carry'?'несёт '+cargo[q.item]:labels[stage]+(peer?' · '+peer:'')};
 }
 function sample(f,s){
  const t=DAY*f,poses=clearance(cast.map(a=>pose(a,t,s)));
  const active=events.filter(e=>t>=e.begin&&t<e.end).map(e=>{
   const mix=(t-e.begin)/(e.end-e.begin),market=e.where==='market';
   return {...e,poses:e.members.map(id=>poses[cast.findIndex(a=>a.p.id===id)]),phase:market?'handover':'together',mix:ease(mix),item:market?'basket':null,owner:market?e.members[+(mix>.5)]:null};
  });
  // Notice nearby work and turn towards a passing relative. Keep feet
  // planted during a glance. Use only instantaneous, shared world poses.
  for(let i=0;i<poses.length;i++){
   const p=poses[i];
   if(p.inside||p.peer||p.activity!=='idle')continue;
   let weight=0;
   for(let j=0;j<poses.length;j++){
    const q=poses[j];
    if(i===j||q.inside)continue;
    const dx=q.x-p.x,dz=q.z-p.z,range=hypot(dx,dz);
    if(range>3.1)continue;
    const relative=family(cast[i].p,cast[j].p);
    if(!(q.stage==='chop'||q.stage==='carry'||relative&&q.activity==='walk'))continue;
    const f=ease(1-range/3.1)*(relative?1:.8)*ease(6*q.u)*ease(6*(1-q.u));
    if(f>weight){
     weight=f;
     const delta=atan2(dx,dz)-p.yaw;
     p.glance=f*max(-.92,min(.92,atan2(sin(delta),cos(delta))));
    }
   }
  }
  return {poses,active,delivered:deliveries.filter(d=>d.time<=t)};
 }
 return {cast,book,events,deliveries,bonds,sample};
}

