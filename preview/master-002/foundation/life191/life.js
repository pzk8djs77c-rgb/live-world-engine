import {arrange,clearance} from '../valley170/schedule.js';
import {familyPair,familyScene} from '../life190/family.js';
import {selectFarmer,farmPlan} from './farm.js';
const {sin,cos,hypot,atan2,PI,min,max}=Math;
export const clamp=t=>max(0,min(1,t));
const ease=t=>(t=clamp(t),t*t*(3-2*t));
const pi=PI/2;
const doors=[[-2.15,-.68],[2.5,-.69],[-2.15,.66],[2.15,.65]];
export const fire=[.34,7.53],seats=[[.07,6.59],[.62,6.59]];
const seller=[-1.01,6.09],guest=[-.25,6.09],rack=[-1.42,5.61],counter=[-1.42,6.02];
const idle=([x,z],yaw,stage,activity='social',extra)=>({x,z,yaw,stage,activity,...extra});
function path(points){
 const lengths=[0];
 for(let i=1;i<points.length;i++){
   const [x,z]=points[i],p=points[i-1];
   lengths.push(lengths[i-1]+hypot(x-p[0],z-p[1]));
 }
 const total=lengths.at(-1);
 function at(d){
   let i=1;
   while(i<points.length-1&&lengths[i]<d)i++;
   const [x,z]=points[i-1],[a,b]=points[i],f=clamp((d-lengths[i-1])/max(.001,lengths[i]-lengths[i-1]));
   return [x+(a-x)*f,z+(b-z)*f];
 }
 return (t,extra)=>{
    const stride=total*clamp(t),p=at(stride),a=at(stride-.115),b=at(stride+.115);
    return idle(p,atan2(b[0]-a[0],b[1]-a[1]),'walk','walk',{stride,...extra});
 };
}
function approach(a,lane,stop){
 const door=doors[a.p.homeLot];
 return [door,[lane,door[1]],[lane,4],[lane,5.72],stop];
}
// A bounded, daily social simulation. Exactly one owner per prop and one
// reservation per seat. Re-evaluable after pause, fast-forward or LOD cull.
// Never consumes the colony's stores or writes to a regional snapshot.
export function planDay(people,data,day){
 const cast=arrange(people),adults=cast.filter(a=>a.p.age>=18);
 const pick=(group,k=0)=>group[(day+data?.region+k)%group.length];
 const vendors=adults.filter(a=>a.p.job==='торговец');
 const host=pick(vendors),visitor=pick(adults.filter(a=>a!==host&&a.area==='market'),1);
 const stock=data?.food>0,events=[],reservations=new Set();
 const wood=cast.find(a=>a.pose(.23).stage==='chop');
 const drop=wood&&[wood.work[0]-1.29,wood.work[1]+.46];
 function reserve(pair,where,run){
   if(pair.some(a=>!a||reservations.has(a)))return;
   for(const a of pair)reservations.add(a);
   events.push({slots:pair.map(a=>cast.indexOf(a)),members:pair.map(a=>a.p.id),where,run});
 }
 if(host&&visitor){
   const first=path(approach(host,-.24,rack)),second=path(approach(visitor,.28,guest));
   const bring=path([rack,seller]),sit=path([guest,[-.39,6.34],[-.37,6.83],[.07,6.89],seats[0]]);
   const walkBack=path([seller,[-.34,6.29],[-.34,6.91],[.62,6.91],seats[1]]);
   const back=[path([seats[1],[1.24,6.74],[1.24,5.89],...approach(host,.35,guest).slice(0,-1).reverse()]),
     path([seats[0],[-.41,6.91],[-.4,6.22],...approach(visitor,-.18,guest).slice(0,-1).reverse()])];
   reserve([host,visitor],'market',(t,s)=>{
     const item=s.winter>.48?'pie':s.spring>.48?'seed':'apple';
     const atShop=(stage,yaw=pi)=>idle(seller,yaw,stage,'work');
     const face=stage=>idle(guest,-pi,stage);
     const home=a=>idle(doors[a.p.homeLot],0,'home','home',{inside:true});
     let a,b,phase,owner=null,mix=0;
     if(t<.21){
       phase='arrive';a=t<.045?home(host):t<.17?first((t-.045)/.125):idle(rack,PI,'pick','work');
       b=t<.116?home(visitor):second((t-.116)/.145);
     }else if(t<.262){
       phase='prepare';a=bring((t-.21)/.052,{stage:'carry'});b=second((t-.116)/.145);owner=host;
     }else if(t<.325){
       phase='greet';a=atShop(t<.291?'listen':'speak');b=face(t<.291?'wave':'listen');owner=host;
     }else if(t<.385){
       phase=stock?'handover':'talk';mix=ease((t-.325)/.06);
       a=atShop(stock?'offer':'listen');b=face(stock?'take':'speak');owner=mix<.5?host:visitor;
     }else if(t<.47){
       phase='toFire';a=atShop('wave',atan2(.88,.58));b=sit((t-.385)/.085,{stage:stock?'carry':'walk'});owner=visitor;
     }else if(t<.558){
       phase='unpack';a=walkBack((t-.47)/.088);b=idle(seats[0],.45,'sit');owner=visitor;
     }else if(t<.675){
       phase='supper';const turn=t<.61;
       a=idle(seats[1],-.73,turn?'chat':'sit');b=idle(seats[0],.73,turn?'sit':'chat');owner=visitor;
     }else{
       phase=t<.82?'homeward':'end';a=t<.82?back[0]((t-.675)/.145):home(host);b=t<.699?idle(seats[0],0,'sit'):t<.82?back[1]((t-.699)/.121):home(visitor);
     }
     return {poses:[a,b],phase,item:stock?item:null,owner:stock?owner?.p.id:null,mix,table:counter};
   });
 }
 const household=familyPair(cast,reservations,day,data?.region);
 if(household)reserve(household,'family',familyScene(household));
 const farmer=selectFarmer(cast),farm=farmer?farmPlan(farmer):null;
 function sample(t,s){
   const poses=cast.map(a=>a.pose(t)),active=[];
   const farming=farm?.sample(t,s)??null;
   if(farming?.pose)poses[cast.indexOf(farmer)]=farming.pose;
   for(const e of events){
     const result=e.run(t,s);
     if(!result)continue;
     e.slots.forEach((slot,i)=>{poses[slot]=result.poses[i]});
     active.push({...result,members:e.members,where:e.where});
   }
   clearance(poses);
   const stacked=drop&&t+((wood.n%7)-3)*.005>=.3564;
   return {poses,active,drop,stacked,wood:wood?.p.id,day,farming};
 }
 return {cast,sample};
}
