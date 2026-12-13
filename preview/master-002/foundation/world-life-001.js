/* WORLD LIFE-001 — named neighbor residents over canonical regionDay. */
(function(global){
'use strict';
const names=['Арина','Орин','Лея','Мартин','Ива','Эрик','Селия','Ролан','Нора','Тео','Мила','Лин','Альма','Рован','Майя','Дан'];
const regionNames=['Ивовый Брод','Северный лес','Речная долина','Каменный край'];
const roles={food:['фермер','фермер','рыбак','ремесленник','торговец'],wood:['лесоруб','лесоруб','плотник','фермер','торговец'],mixed:['каменщик','ремесленник','фермер','лесоруб','торговец']};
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
 if(r.life?.version===1)return r.life;
 for(let i=1;i<4;i++){const pop=r.settlements[i].pop;if(!Number.isInteger(pop)||pop<0||pop>96)throw Error('Invalid regional population '+i)}
 const l=r.life={version:1,next:0,rosters:[[],[],[],[]],archive:[],births:0,deaths:0,migrations:0,lastDay:s.day};
 for(let i=1;i<4;i++)for(let n=0;n<r.settlements[i].pop;n++)l.rosters[i].push(newPerson(s,i,true));
 return l;
}
function assertCounts(s){
 const l=s.region.life,seen=new Set();
 for(let i=1;i<4;i++){
  if(l.rosters[i].length!==s.region.settlements[i].pop)throw Error('Roster mismatch '+i);
  for(const p of l.rosters[i]){if(p.home!==i||seen.has(p.id))throw Error('Duplicate or mismatched resident');seen.add(p.id)}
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
  while(list.length<p.pop){const child=newPerson(s,i,false);list.push(child);l.births++;news(regionNames[i]+': родился новый житель — '+child.name+'.')}
  for(const resident of list)if(resident.job==='ребёнок'&&age(resident,s.day)>=18){resident.job=(roles[p.specialty]||roles.mixed)[Number(resident.id.slice(1))%5];append(resident,s.day,'Получена профессия: '+resident.job)}
 }
 if(s.day%14===0){
  const choices=[];
  for(let a=1;a<4;a++)for(let b=1;b<4;b++){
   if(a===b)continue;const x=r.settlements[a],y=r.settlements[b],rel=r.relations[Math.min(a,b)+':'+Math.max(a,b)];
   if(!rel||rel.status==='conflict'||rel.status==='tension'||x.pop<6||y.pop<1||y.pop>=Math.min(96,territory(b)*5))continue;
   const source=x.food/x.pop,dest=y.food/(y.pop+1);
   if(source>=12||dest<24||dest-source<16)continue;
   const person=l.rosters[a].find(p=>age(p,s.day)>=18);if(person)choices.push({a,b,person,score:dest-source});
  }
  choices.sort((x,y)=>y.score-x.score||x.a-y.a||x.b-y.b);
  if(choices.length){
   const {a,b,person}=choices[0];l.rosters[a].splice(l.rosters[a].indexOf(person),1);l.rosters[b].push(person);
   r.settlements[a].pop--;r.settlements[b].pop++;person.home=b;l.migrations++;
   append(person,s.day,'Переселение: '+regionNames[a]+' → '+regionNames[b]);
   news(person.name+': переселение из «'+regionNames[a]+'» в «'+regionNames[b]+'».');
  }
 }
 if(l.archive.length>128)l.archive.splice(0,l.archive.length-128);
 l.lastDay=s.day;assertCounts(s);return l;
}
function snapshot(s,i){
 const l=ensure(s),p=s.region.settlements[i];return {name:regionNames[i],population:p.pop,food:p.food,wood:p.wood,leader:p.leader,people:l.rosters[i].map(q=>({id:q.id,name:q.name,age:age(q,s.day),job:q.job,history:q.history.slice(-3)})),births:l.births,deaths:l.deaths,migrations:l.migrations};
}
global.LWERegionLife=Object.freeze({ensure,advance,assertCounts,snapshot,age});
})(globalThis);
