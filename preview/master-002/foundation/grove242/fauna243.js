import {surface,shore} from '../wilds243.js';
import {den,manor} from '../geography243.js';
const {sin,cos,hypot,atan2,abs,min,max}=Math;
const names=['Олень','Волк','Кабан','Заяц','Лиса','Ворон','Сова','Нетопырь','Оборотень'];
const coats=[0xba6634,0x596077,0x594037,0xb09d88,0xe05d23,0x221f34,0x88624d,0x342440,0x372b44];
export function creature(A,b,t,snow){
 const {base,orb,post,cone,lit}=A,{x,z,k,mode,yaw,id}=b;
 const run=mode==='flee'||mode==='hunt',move=run||mode==='roam',rest=mode==='sleep',beat=sin(t*(run?14:8)+id);
 const c=k===3&&snow>.5?0xf9eee4:coats[k];
 if(k>=5&&k<8){
  const h=rest?.3:move?1.9+.5*sin(t+id):.25;
  base(x,z,yaw,surface(x,z)+h);
  orb(0,0,0,.135,.17,.22,c);orb(0,.15,.13,.142,.138,.136,c);
  cone(0,.13,.278,.047,.114,.054,k===7?c:0xedb663,1.54);
  for(const j of [-1,1]){
   orb(.06*j,.175,.247,.031,.034,.022,0xffd354);
   if(k!==5)cone(.085*j,.287,.11,.056,.127,.065,c);
   if(move)orb(.31*j,.135*beat,0,.372,.042,.154,c,0,0,j*.66*beat);
  }
  return
 }
 const l=[1.06,.78,.82,.39,.61,0,0,0,1.47][k],deer=k===0,boar=k===2,hare=k===3;
 base(x,z,yaw,surface(x,z)+.04*snow);
 const h=l*((rest?.26:deer?.8:boar?.48:.565)+(move?.052*abs(beat):0));
 orb(0,h,0,.226*l,(boar?.32:.257)*l,.47*l,c);
 if(k===8){orb(0,h+.25,.32,.49,.5,.5,0x39293e);for(const j of [-1,1])cone(j*.34,h+.4,.32,.16,.46,.21,0x63536a,-.41,0,-.8*j)}
 if(!rest)for(const j of [-1,1])for(const a of [-1,1]){
  const d=move?beat*a*j*(run?.79:.46):0;
  post(.127*l*j,h*.49,.29*l*a+d*h*.45,.058*l,h,.062*l,c,-d);
  orb(.127*l*j,.052*l+max(0,d)*.15*l,.29*l*a+d*h,.066*l,.062*l,.082*l,0x382735)
 }
 const eat=mode==='feed'&&!rest,y=eat?.23*l:h+(deer?.53:k===8?.42:.23)*l,w=(eat?.61:.46)*l;
 orb(0,(h+y)/2,w*.78,.165*l,.173*l,hypot(h-y,w*.54)*.59,c,-atan2(y-h,w*.54));
 orb(0,y,w,.184*l,.18*l,.233*l,c);
 orb(0,y-.06*l,w+.184*l,.129*l,.098*l,.146*l,boar?0xcc906c:0xe6be93);
 orb(0,y-.039*l,w+.295*l,.073*l,.063*l,.046*l,0x292234);
 if(!deer&&!boar&&!hare)orb(0,h-.039*l,-.568*l,.125*l,.123*l,.317*l,c,-.49+.13*beat);
 for(const j of [-1,1]){
  cone(.11*l*j,y+(hare?.33:.19)*l,w-.047*l,.072*l,(hare?.53:.201)*l,.073*l,c,-.22,0,-.24*j);
  if(!rest)(k===8?lit:orb)(.129*l*j,y+.025*l,w+.148*l,.028*l,.036*l,.031*l,k===8?0xff5422:0x201c26);
  if(deer&&id%2===0)for(let f=0;f<3;f++)post(j*(.155+.056*f),y+.32+.067*f,w-.07*f,.024,.38-.08*f,.022,0x724022,-.47*f,0,-j*.38);
  if(boar||k===8)cone(j*.095*l,y-.1*l,w+.262*l,.034*l,.14*l,.03*l,0xffeed9)
 }
}
export function habitat(){
 const animals=[],add=(k,x,z,n)=>{for(let i=0;i<n;i++)animals.push({k,id:animals.length-1,x:x+i*.81,z:z+i%2*1.17,hx:x,hz:z,yaw:i+1,mode:'roam',until:0,hunger:.21+i*.23})};
 add(8,den[0],den[1]+3,1);add(0,24,-49,3);add(1,59,-51,2);add(2,23,-34,2);add(3,22,-50,3);add(4,26,-48,1);
 add(5,19,-54,2);add(6,21,-61,1);add(7,manor[0],manor[1]+3,5);add(0,den[0]+2,den[1]+5,2);add(3,-23,32,2);add(4,-26,34,1);
 let last,seed=1723;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 return (A,time,season,state,near,people)=>{
  const {night,storm}=state,snow=season.snow;
  if(last===undefined||time<last||time-last>5){last=time-.1;for(const b of animals)b.until=0}
  while(time-last>=.05){
   last+=.05;
   for(const b of animals){
    const {x,z,k,hx,hz}=b,active=(k===1||k===4||k>=6)===night;
    if(k===8&&!night){b.mode='sleep';b.x=den[0];b.z=den[1]+1.55;b.until=0;continue}
    const dist=a=>hypot(a.x-x,a.z-z);
    const victim=k===1&&active&&b.hunger>.48&&people.find(p=>hypot(p.x-x,p.z-z)<5.4);
    const danger=!victim&&people.find(p=>dist(p)<(k===1?1.8:3.1))||animals.find(p=>(p.k===8||p.k===1&&k!==1||p.k===4&&k===3)&&p!==b&&p.mode!=='sleep'&&dist(p)<4.2);
    const prey=victim||active&&b.hunger>.37&&animals.find(p=>(k===1&&p.k===0||k===4&&p.k===3||k===6&&p.k===3||k===8&&p.k<3)&&dist(p)<8);
    b.hunger=min(1,b.hunger+.004*(1+snow));
    if(danger&&k!==8){b.mode='flee';b.tx=x+(x-danger.x)*2;b.tz=z+(z-danger.z)*2;b.until=last+.47}
    else if(prey){
     b.mode='hunt';b.tx=prey.x;b.tz=prey.z;b.until=last+.22;
     if(dist(prey)<.7){b.hunger=0;if(prey.k!==undefined)prey.until=0;b.mode='feed';b.until=last+1.6}
    }else if(last>=b.until){
     const angle=rand()*6.28,r=(1+rand()*3.8)*(1-.35*snow);
     b.mode=storm||!active&&rand()<.77?'sleep':b.hunger>.63?'feed':'roam';
     b.until=last+1+rand()*3;b.tx=hx+r*sin(angle);b.tz=hz+r*cos(angle)
    }
    if(b.mode==='feed'){b.hunger=max(0,b.hunger-.023);continue}
    if(b.mode==='sleep')continue;
    const dx=b.tx-x,dz=b.tz-z,len=hypot(dx,dz);
    if(len<.15){b.mode='feed';b.until=last+1.4;continue}
    b.yaw=atan2(dx,dz);
    const step=min(len,.05*(b.mode==='hunt'?3.55:b.mode==='flee'?3:1.04)*(1-.22*snow));
    const u=x+dx/len*step,v=z+dz/len*step;
    if(shore(u,v)>.65&&hypot(u-hx,v-hz)<10){b.x=u;b.z=v}else b.until=0
   }
  }
  for(const b of animals)if((b.k!==8||night)&&near(b.x,b.z,23))creature(A,b,time,snow);
  state.fauna=animals.reduce((acc,b)=>(acc[b.mode]=(acc[b.mode]||0)+1,acc),{});
  return animals
 }
}