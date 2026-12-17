import {surface} from '../wilds242.js';
const {sin,cos,PI}=Math;
export function hearth(A,x,z,t,night,state,mode='all'){
 const {base,orb,post,cone,box,human,lit,fire}=A;
 const fixed=mode!=='dynamic',moving=mode!=='static';
 if(fixed){
 base(x,z);
 const timber=0x613632,plum=0x423052;
 post(0,.27,0,2.1,1.35,1.76,0x776157);
 box(0,1.43,0,3.54,2.5,2.58,0xc88456);
 for(const side of [-1,1]){
  box(side*1.65,1.4,1.31,.19,2.65,.18,timber);
  box(side*1.02,1.47,1.33,.75,1,.12,timber);
  for(const a of [-1,1])for(const b of [-1,1])lit(side*1.02+.153*a,1.47+.21*b,1.406,.138,.185,.032,0xffbc46);
  box(side*1.02,.918,1.41,.84,.14,.33,timber);
  for(let i=0;i<5;i++)orb(side*1.02-.29+.15*i,1.066,1.57,.108,.118,.121,i%2?0x924699:0x688738)
 }
 for(let i=0;i<5;i++)box(.144*i-.29,1,1.342,.133,1.64,.144,0x34615c);
 orb(.224,1.02,1.439,.069,.069,.052,0xf5b648);
 for(let i=0;i<3;i++){
  const r=2.84-.68*i;
  cone(-.118*i*i,3.26+i*.77,0,r,2.13,r*.79,[plum,0x564164,0x663760][i],0,.31,.05*i);
  post(-.118*i*i,2.23+i*.77,0,r,.134,r*.79,timber,0,.31)
 }
 cone(-.76,5.63,0,.52,1.36,.47,plum,0,0,.45);
 lit(-1.07,6.212,0,.121,.137,.126,0xffbf55);
 box(1.37,3.71,-.32,.48,2.05,.48,0x79433a);

 for(let i=0;i<7;i++){
  const a=i*.45-1.35,b=2.31+.13*cos(i*2);
  post(a,b,1.66,.012,.43,.013,0x43241c);box(a,b-.23,1.66,.103,.103,.046,i%2?0xd39b32:0x299e8b,0,0,.785)
 }
 for(let i=0;i<4;i++)box(0,.24-i*.086,1.58+i*.21,1.19,.14,.25,timber);
 }
 const u=state.visit,arrived=u>=0&&u<1;
 const f=t>=17&&t<20?15:t>=20?(t-20)%17:t%17,walk=f<3||f>=9&&f<12;
 const a=arrived?0:f<3?f/3:f<9?1:f<12?(12-f)/3:0;
 if(moving)state.witch=arrived?'Обмен с травником':a>.95?'Сбор мандрагоры':walk?'Идёт к грядкам':'Варит зелье';
 for(let i=0;i<10;i++){
  const X=x-3.68+.54*(i%2),Z=z+1.65+.48*Math.floor(i/2);
  base(X,Z);
  if(fixed){box(0,.055,0,.53,.129,.46,0x513129);
  for(let j=-1;j<2;j++)orb(.092*j,.263,0,.081,.224,.08,0x367363,0,0,-.66*j)}
  if(moving&&(i>=3||a<.92))lit(0,.48+.04*sin(t+i),0,.087,.13,.087,i%2?0xd586e8:0x60efbf)
 }
 if(moving){
 base(x,z);
 for(let i=0;i<5;i++){const u=(t*.38+i/5)%1,r=.082+.145*sin(u*PI);orb(1.38+u*.71,4.76+u*1.53,-.32,r,r,r,0x998592)}
 const hand=arrived?Math.min(1,u*5,(1-u)*5):0;
 base(x+.56-3.11*a-.67*hand,z+2.55+.28*a+.43*hand,arrived?-.72:walk&&f>9?1.54:a>.95?-.91:a>.12?-1.57:-.45);
 human(0x532c68,t,walk&&!arrived,1,arrived?'trade':'mix');
 if(arrived)lit(-.076,.64,.27,.057,.091,.058,0x55ffda);
 base(x+.35,z+3.09);fire(t);
 for(let j=0;j<6;j++)lit(.16*sin(j*4),.69+(t*.53+j/6)%1*.6,.139*cos(j),.028,.036,.027,0x92ffd3);
 }
 if(fixed){
 base(x+.35,z+3.09);
 orb(0,.45,0,.365,.288,.357,0x292333);post(0,.613,0,.381,.097,.372,0x413441);
 lit(0,.66,0,.313,.033,.316,0x43f4be);
 for(let i of [-1,1]){
  base(x+1.67*i,z+2.37);post(0,.194,0,.048,.39,.048,0xffdfae);lit(0,.437,0,.039,.083,.039,0xffad27)
 }
 }
 if(moving){
 base(x-1.24+.54*sin(t*.71),z+2.87,.52);
 orb(0,.19,0,.118,.146,.235,0x20182d);orb(0,.344,.165,.135,.119,.122,0x20182d);
 for(let j of [-1,1]){cone(.082*j,.457,.175,.064,.148,.06,0x20182d);lit(.055*j,.355,.281,.021,.022,.015,0x9dfa6a)}
 post(0,.356,-.229,.029,.383,.03,0x20182d,-.37,0,.41*sin(t*3))
 }
}

