import * as T from '../foundation/vendor/three.module.min.js';
import {floor} from './terrain255.js';
import {line,roads} from './world255.js';
import {masonry} from './dracula260.js';
const {sin,cos,PI,atan2,hypot}=Math;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>(t=clamp(t),t*t*(3-2*t));
// Resample the painted road by distance. Trim the two busy village centres.
const path=new T.CatmullRomCurve3(line(roads[2]).slice(8,-16).map(([x,z])=>new T.Vector3(x,0,z)));
const length=path.getLength();
const at=d=>path.getPointAt(clamp(d/length));
const river={length,at};
const ramp=t=>t<0?0:t<1?t*t/2:t-.5;
export function journey(day,f,route=null){
 const {length,at}=route||river;

 const t=f*60,forward=day%2!==0,sign=forward?1:-1;
 const travel=(ramp(t-5)-ramp(t-33))/28;
 const d=length*(forward?travel:1-travel);
 const p=at(d),a=at(d-.85),b=at(d+.85);
 const tangent=atan2(b.x-a.x,b.z-a.z);
 const yaw=tangent+(forward?0:PI)-sign*PI*ease((t-41)/6);
 const speed=clamp(t-5)*clamp(34-t);
 const work=t<5?5-t:t-34;
 const unload=ease((work-.9)/2.8);
 const load=work<=0?'road':work<5?(t<5?'load':'unload'):'rest';
 const x=p.x,z=p.z,y=floor(x,z);

 const mx=x+1.08*cos(tangent)+unload*.88;
 const mz=z-1.08*sin(tangent);
 const packing=load==='load'||load==='unload',rest=load==='rest';
 const destination=route?route.ends[forward?1:0]:forward?'Речная долина':'Ивовый Брод';
 const person={id:'merchant268',region:8,name:'Купец Мирон',job:'торговец',projected:[mx,mz],
  yaw:packing?(-PI/2+PI*ease((work-1.05)/1.65)):rest?PI/2:yaw,
  stage:rest?'sit':packing?(work<1||work>3.7?'pick':'haul'):'walk',
  activity:rest?'idle':packing?'work':'walk',
  caption:rest?'Ночует у повозки':packing?(t<5?'Укладывает товар':'Разгружает повозку'):'В пути · '+destination};
 return {t,x,y,z,yaw,d,speed,work,unload,load,person,destination,sign};
}
function fused(group,draw){
 const {block,shape,rock,strut,round,finish}=masonry(group,()=>.5);
 const ball=new T.IcosahedronGeometry(1,1);
 draw(block,(x,y,z,w,h,d,c,lit=false)=>shape(ball,x,y,z,w,h,d,c,lit?3:0),strut,round,shape);
 ball.dispose();
 // These parts use plain vertex colours only. Skip the unused masonry textures.
 finish(true);
}
export function caravan(scene,horse=false){
 const group=(parent,name)=>{const o=new T.Group();o.name=name;parent.add(o);return o};
 const all=group(scene,'Caravan268'),cart=group(all,'Wagon'),donkey=group(all,'Donkey'),head=group(donkey,'Head'),crate=group(all,'Delivery');
 donkey.visible=!horse;
 const oak=0x9b542b,wood=0x583322,brass=0xe6a953,rim=0x3c3033,fur=0x8e7263,cream=0xffe6bc;
 fused(cart,(box,ball,line,r,shape)=>{
  for(let i=-3;i<=3;i++)box(0,.52,i*.24,1.15,.095,.23,i%2?oak:0xbc763c);
  for(const s of [-1,1]){
   for(let j=0;j<2;j++)box(.56*s,.63+j*.15,0,.065,.132,1.76,j?oak:0xba743b);
   for(const z of [-.79,.79]){
    box(.56*s,.51,z,.096,.89,.096,wood);box(.56*s,1.38,z,.127,.072,.126,brass);
   }
   line([s*.47,.52,.71],[s*.39,.82,2.38],.045,wood);
   ball(s*.58,1.21,.84,.079,.12,.079,0xffbb4e,true);
   r(s*.58,1.33,.84,.11,.08,.04,rim,0,6);
  }
  for(let i=0;i<8;i++){
   const z=-.81+i*.16,col=i%2?(horse?0x82423b:0x32706a):0xf9d491;
   for(let j=0;j<10;j++){
    const a=PI*j/10,b=a+PI/10;
    const pos=(u,v)=>[.66*cos(u),1.41+.45*sin(u),v];
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([pos(a,z),pos(b,z),pos(b,z+.16),pos(b,z+.16),pos(a,z+.16),pos(a,z)].flat(),3));
    shape(g,0,0,0,1,1,1,col);g.dispose();
   }
   for(const s of [-1,1])ball(s*.65,1.405,z+.08,.042,.105,.094,col);
  }
  for(const z of [-.82,.47])box(0,1.4,z,1.27,.065,.055,wood);
  for(const x of [-.25,.25]){
   r(x,.62,-.51,.207,.54,.207,oak);
   for(const h of [.7,1.05])r(x,h,-.51,.215,.059,.215,rim);
   ball(x,.82,-.06,.244,.25,.23,0xd7b071);
  }
 });
 const wheels=[-1,1].map(s=>{
  const w=group(cart,'Wheel');w.position.set(.695*s,.464,0);
  fused(w,(box,ball,line,r,shape)=>{
   for(const [rad,size,col] of [[.422,.062,rim],[.375,.049,oak]]){
    const g=new T.TorusGeometry(rad,size,6,20);g.rotateY(PI/2);shape(g,0,0,0,1,1,1,col);g.dispose();
   }
   for(let i=0;i<10;i++)line([0,0,0],[0,.37*sin(i*PI/5),.37*cos(i*PI/5)],.033,oak);
   line([-.11,0,0],[.11,0,0],.099,brass);
  });return w
 });
 fused(crate,(box,ball,line)=>{
  box(0,0,0,.51,.36,.41,0xc17a39);
  for(const s of [-1,1]){
   box(.19*s,-.013,0,.054,.39,.44,wood);
   line([-.21,.018,s*.22],[.21,.33,s*.22],.027,brass);
  }
  for(let i=-1;i<=1;i++)ball(i*.139,.36,0,.096,.091,.114,i?0xbf4329:0xe9a339);
 });
 if(!horse)fused(donkey,(box,ball,line)=>{
  ball(0,.797,0,.344,.373,.655,fur);
  ball(0,.69,0,.309,.253,.54,0xcaa88b);
  ball(0,.802,0,.372,.393,.242,0x356762);
  for(const s of [-1,1]){
   ball(0,.808,s*.207,.373,.393,.036,brass);
   line([s*.31,.81,.31],[s*.2,1.15,.58],.048,wood);
  }
  line([0,.89,-.58],[0,.54,-.74],.039,fur);ball(0,.46,-.75,.07,.155,.07,wood);
 });
 head.position.set(0,.84,.39);
 if(!horse)fused(head,(box,ball,line)=>{
  line([0,0,0],[0,.43,.239],.239,fur,.17);
  for(let j=0;j<6;j++)ball(0,.11+j*.077,-.16+.044*j,.09,.13,.073,wood);
  ball(0,.47,.29,.221,.243,.277,fur);
  ball(0,.355,.514,.194,.154,.18,cream);
  ball(0,.394,.43,.209,.162,.084,wood);
  for(const s of [-1,1]){
   line([s*.083,.62,.22],[s*.19,1.04,.156],.092,fur,.033);
   line([s*.094,.68,.291],[s*.182,1,.195],.05,0xda9987,.018);
   ball(s*.174,.51,.405,.047,.061,.05,0x221b22);
   ball(s*.178,.531,.441,.014,.017,.014,cream);
   ball(s*.09,.392,.664,.032,.029,.019,wood);
  }
 });
 const legs=[];
 if(!horse)for(const side of [-1,1])for(const front of [-1,1]){
  const leg=group(donkey,'Leg'),knee=group(leg,'Knee');leg.position.set(side*.185,.668,front*.37);knee.position.y=-.31;
  fused(leg,(box,ball,line)=>line([0,0,0],[0,-.335,0],.108,fur,.066));
  fused(knee,(box,ball,line)=>{line([0,0,0],[0,-.3,0],.067,cream,.055);ball(0,-.3,.018,.082,.068,.106,rim)});
  legs.push({leg,knee,side,front});
 }
 return (a,focus)=>{
  const {x,z,y,yaw,d,speed,work,sign}=a;
  all.visible=hypot(focus.x-x,focus.z-z)<55;
  if(!all.visible)return;
  const sx=sin(yaw),sz=cos(yaw),h=v=>floor(x+v*sx,z+v*sz);
  const left=floor(x-.695*sz,z+.695*sx),right=floor(x+.695*sz,z-.695*sx);
  cart.position.set(x,(left+right)*.5+.018,z);
  cart.rotation.set(-atan2(h(.8)-h(-.8),1.6),yaw,atan2(right-left,1.39),'YXZ');
  for(const w of wheels)w.rotation.x=d*sign/.48;
  const gait=d*sign*4.65;
  donkey.position.set(x+2.01*sx,h(2.01)+.023*speed*sin(2*gait),z+2.01*sz);
  donkey.rotation.set(-atan2(h(2.41)-h(1.61),.8),yaw,0,'YXZ');
  head.rotation.x=.09*speed*sin(gait)+(1-speed)*(.4+.37*sin(a.t*1.63));
  for(const {leg,knee,side,front} of legs){
   const phase=gait+(side*front>0?PI:0);
   leg.rotation.x=speed*(.48*sin(phase)+.1);
   knee.rotation.x=-speed*.63*Math.max(0,cos(phase));
  }
  const lift=ease(work/.96),drop=ease((work-3.63)/1.07);
  crate.position.set(x+.51*sx, .625,z+.51*sz);
  // Swing the cargo around the porter rather than through the torso.
  const [mx,mz]=a.person.projected;
  const angle=-PI/2+PI*ease((work-1.05)/1.65);
  const targetX=mx+.55;
  crate.position.x+=(mx+.55*sin(angle)-crate.position.x)*lift;
  crate.position.z+=(mz+.55*cos(angle)-crate.position.z)*lift;
  crate.position.y=y+.625+lift*(.29+.28*sin(PI*ease(work/.96)))+drop*(floor(targetX,mz)-y-.915);
  crate.rotation.y=yaw*(1-lift)+lift*(angle-PI/2);
 };
}
