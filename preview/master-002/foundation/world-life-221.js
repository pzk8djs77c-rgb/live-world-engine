/* WORLD LIFE-002 — households and individual production in canonical regionDay. */
(function(global){
'use strict';
const names=['Арина','Орин','Лея','Мартин','Ива','Эрик','Селия','Ролан','Нора','Тео','Мила','Лин','Альма','Рован','Майя','Дан'];
const regionNames=['Ивовый Брод','Северный лес','Речная долина','Каменный край'];
const roles={food:['фермер','фермер','рыбак','ремесленник','торговец'],wood:['лесоруб','лесоруб','плотник','фермер','торговец'],mixed:['каменщик','ремесленник','фермер','лесоруб','торговец']};
function balanceNorth(list,day){
 const adults=list.filter(p=>p.ageStart+Math.floor(Math.max(0,day-p.profileDay)/365)>=18);
 const target={'лесоруб':3,'плотник':2,'фермер':3,'торговец':2,'травник':2,'пекарь':2,'портной':2};
 const counts={},surplus=[];
 for(const p of adults){if((counts[p.job]||0)<(target[p.job]||0)*adults.length/16){counts[p.job]=(counts[p.job]||0)+1}else surplus.push(p)}
 for(const p of surplus){
   const job=Object.keys(target).sort((a,b)=>(target[b]*adults.length/16-(counts[b]||0))-(target[a]*adults.length/16-(counts[a]||0)))[0];
   p.job=job;counts[job]=(counts[job]||0)+1;
 }
 return counts;
}
const northQuota={"лесоруб":3,"плотник":2,"фермер":3,"торговец":2,"травник":2,"пекарь":2,"портной":2};
function northOnce(s,l){if(!l.northJobs221){balanceNorth(l.rosters[1],s.day);l.northJobs221=true}return l}
function age(p,day){return p.ageStart+Math.floor(Math.max(0,day-p.profileDay)/365)}
function append(p,day,message){p.history.push({day,message});if(p.history.length>12)p.history.shift()}
function newPerson(s,i,initial){
 const l=s.region.life,n=l.next++,spec=s.region.settlements[i].specialty,seed=(Math.imul(n+1,2654435761)^Math.imul(i+1,1597334677))>>>0;
 const p={id:'R'+n,name:names[seed%names.length]+' '+(n+1),home:i,ageStart:initial?18+seed%38:0,profileDay:s.day,job:initial?(roles[spec]||roles.mixed)[seed%5]:'ребёнок',history:[]};
 append(p,s.day,initial?'Начало личной хроники':'Рождение');
 return p;
}
function ensure(s){
 const r=s.region;if(!r||r.version!==1)throw Error('Regional state missing');
 if(r.life?.version===2)return northOnce(s,r.life);
 if(r.life?.version===1){const l=r.life;l.version=2;initHouseholds(s,l);return northOnce(s,l);}
 for(let i=1;i<4;i++){const pop=r.settlements[i].pop;if(!Number.isInteger(pop)||pop<0||pop>96)throw Error('Invalid regional population '+i)}
 const l=r.life={version:2,next:0,rosters:[[],[],[],[]],archive:[],births:0,deaths:0,migrations:0,lastDay:s.day};
 for(let i=1;i<4;i++)for(let n=0;n<r.settlements[i].pop;n++)l.rosters[i].push(newPerson(s,i,true));
 initHouseholds(s,l);return northOnce(s,l);
}
function initHouseholds(s,l){
 l.nextHousehold=0;l.production=[null,null,null,null];
 for(let i=1;i<4;i++){
  const list=l.rosters[i],adults=list.filter(p=>age(p,s.day)>=18);
  for(let n=0;n<adults.length;n+=2){
   const a=adults[n],b=adults[n+1],id='H'+l.nextHousehold++;
   a.household=id;a.parents=[];a.partner=b?.id??null;a.guardian=null;
   if(b){b.household=id;b.parents=[];b.partner=a.id;b.guardian=null}
  }
  for(const p of list.filter(p=>age(p,s.day)<18)){
   const a=adults[0];p.household=a?.household??'H'+l.nextHousehold++;p.parents=[];p.partner=null;p.guardian=a?.id??null;
  }
 }
 for(const p of l.archive){p.household=p.household??'H'+l.nextHousehold++;p.parents=p.parents??[];p.partner=null;p.guardian=null}
}
function households(list){
 const map=new Map();
 for(const p of list){if(!map.has(p.household))map.set(p.household,[]);map.get(p.household).push(p)}
 return [...map.entries()].map(([id,members])=>({id,members}));
}
function registerBirth(s,i,p){
 const l=s.region.life,list=l.rosters[i],groups=households(list).filter(g=>g.members.some(q=>age(q,s.day)>=18));
 const paired=groups.filter(g=>g.members.some(q=>age(q,s.day)>=18&&q.partner&&g.members.some(b=>b.id===q.partner&&age(b,s.day)>=18)));
 const pool=paired.length?paired:groups;
 pool.sort((a,b)=>a.members.length-b.members.length||a.id.localeCompare(b.id));
 const group=pool[0],adult=group?.members.find(q=>age(q,s.day)>=18&&(!paired.length||q.partner&&group.members.some(b=>b.id===q.partner&&age(b,s.day)>=18)));
 p.household=group?.id??'H'+l.nextHousehold++;p.partner=null;p.guardian=adult?.id??null;
 p.parents=paired.length&&adult?[adult.id,adult.partner]:[];
 if(adult)append(adult,s.day,p.parents.length?'В семье родился '+p.name:'Взял под опеку '+p.name);
 const partner=group?.members.find(q=>p.parents.includes(q.id)&&q.id!==adult?.id);
 if(partner)append(partner,s.day,'В семье родился '+p.name);
}
function reconcileFamily(s,i){
 const l=s.region.life,list=l.rosters[i];
 for(const p of list){
  if(p.partner&&!list.some(q=>q.id===p.partner&&q.household===p.household&&q.partner===p.id)){p.partner=null;append(p,s.day,'Потеря партнёра')}
  if(p.guardian&&!list.some(q=>q.id===p.guardian&&q.household===p.household&&age(q,s.day)>=18))p.guardian=null;
  if(age(p,s.day)>=18)p.guardian=null;
 }
 for(const g of households(list)){
  const adults=g.members.filter(p=>age(p,s.day)>=18);
  if(adults.length){for(const p of g.members)if(age(p,s.day)<18&&!p.guardian)p.guardian=adults[0].id;continue}
  const dest=list.find(p=>age(p,s.day)>=18&&p.household!==g.id);
  if(dest)for(const p of g.members){p.household=dest.household;p.guardian=dest.id;append(p,s.day,'Перешёл под опеку '+dest.name)}
 }
 // New partnerships only among adult singleton households; no known relatives.
 if(s.day%30===0){
  const singles=households(list).filter(g=>g.members.length===1).map(g=>g.members[0]).filter(p=>age(p,s.day)>=18&&!p.partner);
  const related=(a,b)=>a.parents.includes(b.id)||b.parents.includes(a.id)||a.parents.some(id=>b.parents.includes(id));
  outer:for(let a=0;a<singles.length;a++)for(let b=a+1;b<singles.length;b++){
   const x=singles[a],y=singles[b];if(related(x,y))continue;
   y.household=x.household;x.partner=y.id;y.partner=x.id;
   append(x,s.day,'Создано хозяйство с '+y.name);append(y,s.day,'Создано хозяйство с '+x.name);break outer;
  }
 }
}
const yields={'фермер':[6.7,.3],'рыбак':[5.2,.25],'лесоруб':[1.5,5.1],'плотник':[2.2,2.1],'каменщик':[2.0,1.9],'ремесленник':[2.5,1.6],'торговец':[2.8,1.1],'травник':[3.5,.4],'пекарь':[3.8,.3],'портной':[2.5,1.6],'ребёнок':[0,0]};
function production(s,i,land,rate){
 const l=ensure(s),list=l.rosters[i];
 if(!Number.isFinite(rate)||rate<0||!Number.isInteger(land)||land<0)throw Error('Invalid production conditions');
 if(l.production[i]?.day===s.day)return {...l.production[i]};
 const weights=list.map(p=>{
  const adult=age(p,s.day)>=18,raw=adult?(yields[p.job]||[2,1]):[0,0];
  const variation=.9+((Math.imul(Number(p.id.slice(1))+1,2654435761)^Math.imul(s.day+17,1597334677))>>>0)%21/100;
  return {p,food:raw[0]*variation,wood:raw[1]*variation};
 });
 const total={day:s.day,food:0,wood:0,workers:weights.filter(w=>age(w.p,s.day)>=18).length};
 for(const w of weights)w.p.lastWork={day:s.day,region:i,food:0,wood:0};
 for(const [key,cap] of [['food',land*22],['wood',land*13]]){
  const sum=weights.reduce((a,w)=>a+w[key],0),target=Math.floor(Math.min(sum,cap)*rate);
  if(sum<=0||target<=0)continue;
  const shares=weights.map(w=>{const exact=w[key]/sum*target;return {w,units:Math.floor(exact),rest:exact-Math.floor(exact)}});
  let left=target-shares.reduce((a,q)=>a+q.units,0);
  shares.sort((a,b)=>b.rest-a.rest||a.w.p.id.localeCompare(b.w.p.id));
  for(let j=0;j<left;j++)shares[j].units++;
  for(const q of shares)q.w.p.lastWork[key]=q.units;
  total[key]=target;
 }
 l.production[i]=total;return {...total};
}
function assertCounts(s){
 const l=s.region.life,seen=new Set();
 for(let i=1;i<4;i++){
  if(l.rosters[i].length!==s.region.settlements[i].pop)throw Error('Roster mismatch '+i);
  const list=l.rosters[i];
  for(const p of list){
   if(p.home!==i||seen.has(p.id)||typeof p.household!=='string')throw Error('Duplicate or mismatched resident');
   if(p.partner&&!list.some(q=>q.id===p.partner&&q.partner===p.id&&q.household===p.household))throw Error('Invalid partnership');
   if(p.guardian&&!list.some(q=>q.id===p.guardian&&q.household===p.household&&age(q,s.day)>=18))throw Error('Invalid guardian');
   if(p.parents.includes(p.id)||new Set(p.parents).size!==p.parents.length)throw Error('Invalid parent');
   seen.add(p.id);
  }
 }
 for(const p of l.archive){if(seen.has(p.id))throw Error('Archived active resident');seen.add(p.id)}
 return true;
}
function advance(s,news,territory){
 const r=s.region,l=ensure(s);if(s.day<=l.lastDay)return l;
 for(let i=1;i<4;i++){
  const p=r.settlements[i],list=l.rosters[i];
  if(!Number.isInteger(p.pop)||p.pop<0||p.pop>96)throw Error('Invalid regional population '+i);
  while(list.length>p.pop){
   const victim=list.pop();victim.deathDay=s.day;append(victim,s.day,'Жизнь закончилась во время продовольственного кризиса');l.archive.push(victim);l.deaths++;
   news(victim.name+' · '+regionNames[i]+': погиб во время голода.');
  }
  while(list.length<p.pop){const child=newPerson(s,i,false);registerBirth(s,i,child);list.push(child);l.births++;news(regionNames[i]+': родился новый житель — '+child.name+'.')}
  for(const resident of list)if(resident.job==='ребёнок'&&age(resident,s.day)>=18){resident.job=i===1?Object.keys(northQuota).sort((a,b)=>list.filter(q=>q.job===a).length/northQuota[a]-list.filter(q=>q.job===b).length/northQuota[b])[0]:(roles[p.specialty]||roles.mixed)[Number(resident.id.slice(1))%5];append(resident,s.day,'Получена профессия: '+resident.job)}
  reconcileFamily(s,i);
 }
 if(s.day%14===0){
  const choices=[];
  for(let a=1;a<4;a++)for(let b=1;b<4;b++){
   if(a===b)continue;const x=r.settlements[a],y=r.settlements[b],rel=r.relations[Math.min(a,b)+':'+Math.max(a,b)];
   if(!rel||rel.status==='conflict'||rel.status==='tension'||x.pop<6||y.pop<1||y.pop>=Math.min(96,territory(b)*5))continue;
   const source=x.food/x.pop;if(source>=12)continue;
   for(const g of households(l.rosters[a])){
    const count=g.members.length,dest=y.food/(y.pop+count);
    if(!g.members.some(p=>age(p,s.day)>=18)||x.pop-count<4||y.pop+count>Math.min(96,territory(b)*5)||dest<24||dest-source<16)continue;
    choices.push({a,b,group:g,score:dest-source});
   }
  }
  choices.sort((x,y)=>y.score-x.score||x.a-y.a||x.b-y.b||x.group.id.localeCompare(y.group.id));
  if(choices.length){
   const {a,b,group}=choices[0],ids=new Set(group.members.map(p=>p.id));
   l.rosters[a]=l.rosters[a].filter(p=>!ids.has(p.id));l.rosters[b].push(...group.members);
   r.settlements[a].pop-=ids.size;r.settlements[b].pop+=ids.size;l.migrations+=ids.size;
   for(const p of group.members){p.home=b;append(p,s.day,'Переселение хозяйства: '+regionNames[a]+' → '+regionNames[b])}
   news('Хозяйство '+group.id+' ('+ids.size+' жителей): переселение из «'+regionNames[a]+'» в «'+regionNames[b]+'».');
  }
 }
 if(l.archive.length>128)l.archive.splice(0,l.archive.length-128);
 l.lastDay=s.day;assertCounts(s);return l;
}
function snapshot(s,i){
 const l=ensure(s),p=s.region.settlements[i],list=l.rosters[i],all=[...l.rosters.flat(),...l.archive],name=id=>all.find(p=>p.id===id)?.name??id;
 const people=list.map(q=>({id:q.id,name:q.name,age:age(q,s.day),job:q.job,household:q.household,partner:q.partner?name(q.partner):null,parents:q.parents.map(name),guardian:q.guardian?name(q.guardian):null,work:q.lastWork??null,history:q.history.slice(-3)}));
 return {name:regionNames[i],population:p.pop,food:p.food,wood:p.wood,leader:p.leader,people,households:households(list).map(g=>({id:g.id,members:g.members.map(p=>p.id)})),production:l.production[i],births:l.births,deaths:l.deaths,migrations:l.migrations};
}
global.LWERegionLife=Object.freeze({ensure,advance,assertCounts,snapshot,age,production});
})(globalThis);
