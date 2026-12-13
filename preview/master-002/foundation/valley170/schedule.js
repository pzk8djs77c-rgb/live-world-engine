import {residentRoutine} from '../world-art-001a-villages.js';
import {woodCycle} from './wood-cycle.js';

const {PI,atan2,cos,sin,hypot,min,max}=Math;
const doors=[[-2.15,-.68],[2.5,-.69],[-2.15,.66],[2.15,.65]];
const stations={'лесоруб':'wood','фермер':'crop','рыбак':'market','торговец':'market'};
const clamp=t=>max(0,min(1,t));
function route(points){
 const nodes=[points[0]];
 for(let i=1;i<points.length-1;i++){
   const [x,z]=points[i],towards=([u,v])=>{
     const t=min(.44,.32/max(.01,hypot(u-x,v-z)));return [x+(u-x)*t,z+(v-z)*t];
   };
   const [a,b]=towards(points[i-1]),[c,d]=towards(points[i+1]);
   for(let j=0;j<=4;j++){
     const t=j/4,r=1-t;nodes.push([a*r*r+2*r*t*x+c*t*t,b*r*r+2*r*t*z+d*t*t]);
   }
 }
 nodes.push(points[points.length-1]);
 const lengths=[0];
 for(let i=1;i<nodes.length;i++)lengths.push(lengths[i-1]+hypot(nodes[i][0]-nodes[i-1][0],nodes[i][1]-nodes[i-1][1]));
 const length=lengths[lengths.length-1];
 function at(distance){
   let i=1;
   while(i<lengths.length-1&&lengths[i]<distance)i++;
   const [a,b]=nodes[i-1],[x,z]=nodes[i],u=clamp((distance-lengths[i-1])/max(.001,lengths[i]-lengths[i-1]));
   return [a+(x-a)*u,b+(z-b)*u];
 }
 return t=>{
   const d=length*clamp(t),[x,z]=at(d),[a,b]=at(d-.12),[u,v]=at(d+.12);
   return {x,z,yaw:atan2(u-a,v-b),stride:d};
 };
}
// A purely visual projection. The original schedule remains the activity clock.
export function arrange(people){
 const totals={},rank={};
 const areas=people.map(p=>p.age<18?'play':stations[p.job]||'craft');
 for(const k of areas)totals[k]=(totals[k]||0)+1;
 return people.map((p,i)=>{
   const n=Number(p.id.slice(1)),area=areas[i],index=rank[area]||0;rank[area]=index+1;
   const lane=((n%5)-2)*.173,door=doors[p.homeLot],sign=Math.sign(door[1]);
   const start=[door,[door[0],sign*.58],[lane,sign*.58],[lane,lane]];
   const row=Math.floor(index/7),offset=(index%7-(min(7,totals[area]-7*row)-1)*.5)*.57;
   const west=area==='wood',east=area==='craft',south=area==='market';
   const stagger=.24*sin(2.4*index);
   const work=west||east?[(west?-1:1)*(4.83+row*.88+stagger),offset*1.24]:[offset*1.14,south?4.55+row*.73:-3.96-row*.76];
   if(area==='market')work[0]-=.28;
   if(area==='play')work[0]+=.29;
   const entry=west||east?[work[0]*.91,lane]:[lane,work[1]*.92];
   const facing=west?-PI/2:east?PI/2:south?0:PI;
   const side=i%4,arm=Math.floor(i/4),r=.58+arm*.49;
   const shift=.345+.17*sin(i*1.37);
   const gather=side===0?[r,-shift]:side===1?[-r,shift]:side===2?[shift,r]:[-shift,-r];
   const facingFriend=atan2(-gather[0],-gather[1])+sin(n*1.1)*.52;
   const go=route([...start,entry,work]),meet=route([work,entry,[lane,lane],gather]),back=route([gather,...start.slice().reverse()]);
   const offsetTime=((n%7)-3)*.005;
   // One central wood station per settlement; keep the other schedules unchanged.
   const woodPilot=area==='wood'&&index===Math.floor((min(7,totals.wood)-1)/2);
   return {p,n,area,work,facing,pose(time){
     const u=time+offsetTime,base=residentRoutine(p,time);
     if(base.inside)return base;
     if(base.activity==='walk'){
       const ease=f=>f+sin(n*4.83)*.144*sin(PI*f);
       return {...(u<.19?go(ease((u-.08)/.11)):u<.54?meet(ease((u-.45)/.09)):back(ease((u-.61)/.11))),activity:'walk'};
     }
     if(woodPilot&&base.activity==='work')return woodCycle(work,u);
     if(base.activity==='social')return {x:gather[0],z:gather[1],yaw:facingFriend,activity:'social'};
     return {x:work[0],z:work[1],yaw:facing,activity:base.activity};
   }};
 });
}

// Resolve simultaneous walkers from their unmodified path samples on each
// tick. Restrict changes to the crossing or sidewalk, and keep stations fixed.
export function clearance(poses){
 for(let pass=0;pass<4;pass++)for(let i=0;i<poses.length;i++){
   const a=poses[i];
   if(a.inside)continue;
   for(let j=0;j<i;j++){
     const b=poses[j],ma=a.activity==='walk'||a.motion==='walk',mb=b.activity==='walk'||b.motion==='walk';
     if(b.inside||!(ma||mb))continue;
     let x=a.x-b.x,z=a.z-b.z;
     if(Math.abs(x)>.42||Math.abs(z)>.42)continue;
     if(Math.abs(x)+Math.abs(z)<.001){x=.002*Math.cos(i);z=.002*Math.sin(i)}
     const d=hypot(x,z);
     if(d>=.393)continue;
     const push=(.393-d)/(d*(ma&&mb?2:1));
     if(ma){a.x+=push*x;a.z+=push*z}
     if(mb){b.x-=push*x;b.z-=push*z}
   }
   if(a.activity==='walk'&&Math.abs(a.x)<3.67&&Math.abs(a.z)<3.72&&Math.abs(a.x)>.59&&Math.abs(a.z)>.65){
     if(Math.abs(a.x)<Math.abs(a.z))a.x=.59*Math.sign(a.x);
     else a.z=.65*Math.sign(a.z);
   }
 }
 return poses;
}
