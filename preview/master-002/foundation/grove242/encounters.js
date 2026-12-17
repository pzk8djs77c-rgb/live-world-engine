import {routeFor,pointAt} from '../roads230.js';
import {surface} from '../wilds242.js?r=242b';
import {firepit} from './path.js?r=242b';
const {hypot,abs,min,max,sin,cos,PI}=Math;
export function encounters(root){
 const board=document.createElement('div');
 board.style.cssText='position:absolute;top:68px;left:50%;transform:translateX(-50%);background:#10201cd9;color:#fff4d8;font:13px system-ui;padding:7px 12px;border-radius:12px;width:max-content;max-width:84%;text-align:center;pointer-events:none;z-index:3';
 board.hidden=true;root.appendChild(board);
 const walkers=[[0,1],[1,3],[2,0],[3,2],[1,0],[2,3]].map(([from,to],id)=>({from,to,id,delay:0,until:0}));
 let previous,history=[],fauna=[],alert=0;
 function tell(time,key,message,cool=53){
  if(history.some(e=>e.key===key&&time-e.time<cool))return false;
  history.push({time,key,message});if(history.length>20)history.shift();return true
 }
 return function tick(A,s,state,near,people,animals){
  const {base,human,post,lit,orb,cone,box}=A,{night,storm}=state;
  const time=s.day*60+s.dayFraction*60,dt=max(0,min(1,time-(previous??time)));
  if(animals){fauna=animals;return}
  if(time<previous){history=[];alert=0;for(const w of walkers){w.delay=w.until=0;w.route=null;w.lost=false}}
  previous=time;
  if(time<alert)state.danger=true;
  const risk=state.danger;
  const patrol=(x,z,yaw,guard,walking)=>{
   people.push({x,z});if(!near(x,z))return;
   base(x,z,yaw);human(guard?0x30516b:0x36613e,time,walking);
   if(guard){
    post(0,.965,0,.179,.172,.181,0x737e88);box(-.213,.59,.17,.33,.41,.095,0x773433);
    post(.266,.76,.16,.026,1.52,.025,0x713928);
    if(night)lit(.266,1.55,.16,.083,.162,.083,0xff9637);else cone(.266,1.56,.16,.067,.21,.067,0xbbc5c6)
   }else{post(.23,.71,0,.023,1.25,.025,0x603322,0,0,.11);orb(-.1,.62,-.166,.164,.241,.15,0x754028)}
  };
  const lost=walkers.find(w=>w.lost);
  const trail=routeFor(1,3),range=lost?lost.pos:null;
  const u=(time%24)/12,f=u>1?2-u:u;
  const watch=pointAt(trail,f*(risk?37:27));
  if(range){
   const dx=range.x-watch.x,dz=range.z-watch.z;
   const mix=min(1,(time-lost.since)/6);
   watch.x+=dx*mix;watch.z+=dz*mix;
   if(mix===1){lost.lost=false;lost.until=time+1;tell(time,'rescue','Дозор вывел путника к тракту');alert=time+9}
  }
  patrol(watch.x,watch.z,watch.yaw+(u>1?PI:0),true,true);
  if(!storm&&!night){
   const deer=fauna.find(b=>b.k===0&&b.x<32);
   const x=18+6*f,z=-53+4*f;
   const tracking=deer&&hypot(deer.x-x,deer.z-z)<4;
   patrol(x,z,tracking?Math.atan2(deer.x-x,deer.z-z):u<1?.96:4.1,false,true)
  }
  for(const w of walkers){
   if(time<w.until||w.lost)w.delay+=dt;
   const phase=(time-w.delay)/60+.17*w.id,leg=Math.floor(phase),v=phase-leg;
   if(!w.route||w.leg!==leg){
    w.leg=leg;w.route=leg%2?routeFor(w.to,w.from,risk):routeFor(w.from,w.to,risk);
    const camp=w.route.segments.find(q=>q.q[0]===17&&q.q[1]===-55);
    w.hold=storm?.23:night?.14:.067;
    w.stop=camp?camp.end/w.route.length:.44;
    w.camp=!!camp
   }
   const start=w.stop*(1-w.hold),waiting=v>=start&&v<start+w.hold;
   const d=(waiting?w.stop:(v<start?v:v-w.hold)/(1-w.hold))*w.route.length;
   const p=pointAt(w.route,d);w.pos=p;
   if(waiting&&w.camp){
    const m=Math.min(1,(v-start)*32,(start+w.hold-v)*32);
    p.x+=(firepit[0]-.32-p.x)*m;p.z+=(firepit[1]+.89-p.z)*m;p.y=surface(p.x,p.z);p.yaw=2.78;
    if(time%60>8)tell(time,'camp','Привал у костра на Старом тракте',93)
   }
   if(!lost&&s.day%5===3&&w.id===1&&s.dayFraction>.20&&s.dayFraction<.83&&!storm&&
      hypot(p.x-55,p.z+55)<11&&tell(time,'lost','В лесу пропал торговец. Дозор вышел на поиски',155)){
     w.lost=true;w.since=time;alert=time+19
   }
   const beast=fauna.find(b=>(b.k===1||b.k===8)&&b.mode!=='sleep'&&hypot(b.x-p.x,b.z-p.z)<3.8);
   if(beast&&!w.lost&&time>w.until+5&&hypot(watch.x-p.x,watch.z-p.z)>3){
    alert=time+26;state.danger=true;
    if((night||s.day%3===0)&&!lost&&tell(time,'lost','Путник пропал у ущелья. Дозор вышел на поиски',155)){
     w.lost=true;w.since=time
    }else{
     w.until=time+3.6;
     tell(time,'alarm',beast.k===8?'Оборотень на тропе. Объявлен обход':'Волки атаковали путника. Дозор усилен',75)
    }
   }
   if(!w.lost&&time>w.until+6){
    const friend=walkers.slice(0,w.id).find(b=>!b.lost&&time>b.until+6&&hypot(b.pos.x-p.x,b.pos.z-p.z)<1.36);
    if(friend&&tell(time,'meeting','Попутчики обмениваются новостями',81))friend.until=w.until=time+1.9
   }
   people.push(p);
   if(w.lost||!near(p.x,p.z))continue;
   const stopped=waiting||time<w.until;
   base(p.x,p.z,beast?Math.atan2(beast.x-p.x,beast.z-p.z):p.yaw,p.y+.12*(state.snow||0));
   human(w.id%2?0x297979:0x923927,time,!stopped,0,stopped?'trade':'');
   if(night)lit(.24,.83,.21,.057,.105,.054,0xffba39);
   state.trips++
  }
  if(s.day%3===2&&night&&s.dayFraction>.72&&s.dayFraction<.79){
   alert=time+11;tell(time,'visit','Хозяин усадьбы замечен у Каменного края',115)
  }
  if(s.day%5===3&&night&&s.dayFraction>.78){
   alert=time+14;tell(time,'wisp','Блуждающие огни закрыли перевал',200)
  }
  state.recent=history.at(-1)?.message;state.events=history.length;
  const show=history.length&&time-history.at(-1).time<4.2;
  if(show&&board.textContent!==state.recent)board.textContent=state.recent;
  board.hidden=!show
 }
}
