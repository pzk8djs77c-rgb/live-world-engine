import {surface} from '../wilds242.js?r=242b';
const {sin,cos,PI}=Math;
export function hearth(A,x,z,t,night,state,mode='all'){
 const {base,orb,post,cone,box,human,lit,fire}=A;
 const fixed=mode!=='dynamic',moving=mode!=='static';
 if(fixed){
 base(x,z);
 const timber=0x663e32,trim=0x9e5e37;
 box(0,1.23,0,3.64,2.62,2.81,0xd18c52);
 for(let j=0;j<3;j++)for(let i=0;i<9;i++)
  box((i-4)*.423,.04+j*.164,1.402,.39,.151,.22,(i+j)%3===0?0x896a59:0x9a8270,0,.03*sin(i),.05*cos(i));
 for(const side of [-1,1]){
  for(const sign of [-1,1]){
   box(side*1.76,1.27,sign*1.36,.196,2.8,.24,timber);
   box(side*1.82,1.28,sign*.77,.18,2.57,.156,timber,sign*.46);
  }
  for(const X of [.51,1.62])box(side*X,1.25,1.474,.084,2.43,.17,timber);
  for(let i=0;i<4;i++)box(side*1.17,.92+.242*i,1.455,1.03,.185,.092,0xc17b4b);
  const x=side*1.071;
  box(x,1.442,1.535,.88,1.18,.142,timber);
  orb(x,1.9,1.54,.431,.355,.078,timber);
  lit(x,1.889,1.611,.336,.262,.042,0xffb544);
  for(const j of [-1,1])for(const k of [-1,1])
   lit(x+.176*j,1.49+.18*k,1.61,.156,.168,.044,k>0?0xffdb69:0xffab37);
  box(x,1.615,1.64,.055,.99,.063,timber);
  for(const a of [1.49,1.83])box(x,a,1.64,.77,.056,.076,timber);
  box(x,.963,1.63,.98,.256,.32,trim);
  for(const z of [.887,1.04])box(x,z,1.8,1.02,.051,.035,timber);
  for(let i=0;i<9;i++){
   const X=x-.416+.104*i;
   orb(X,1.143,1.77,.094,.084,.108,0x5d9347);
   orb(X,1.18+.055*cos(i*4),1.819,.064,.076,.067,i%2?0xf58a71:0xffdf8c)
  }
  for(let i=0;i<14;i++){
   const X=1.727*side+.092*sin(i*3),Y=2.45-i*.104;
   orb(X,Y,1.52,.092,.14,.08,i%2?0x6a9948:0x497e43,.13,0,.8*sin(i*3))
  }
 }
 box(0,1.1,1.48,1.01,2.16,.19,timber);
 for(let i=0;i<7;i++)box(.124*i-.372,1.03,1.59,.117,1.82,.094,i%2?0x36655a:0x3e7667);
 for(const h of [.31,1.49])box(0,h,1.644,.9,.084,.053,0x604432);
 orb(.28,.99,1.695,.072,.076,.062,0xf2bc68);
 for(let j=0;j<3;j++)post(0,2.26+j*.054,0,2.51+.067*j,.109,1.94+.08*j,j===1?trim:timber);
 for(let i=0;i<26;i++){
  const a=i*PI/13;
  box(2.42*sin(a),2.27,1.92*cos(a),.093,.167,.43,timber,0,a);
 }
 for(let i=0;i<10;i++)box(1.37,2.78+i*.228,-.32,.514,.221,.47,i%2?0x8e5140:0xa5664d);
 box(1.37,4.96,-.32,.65,.16,.63,0x513539);
 post(-1.102,6.17,0,.057,.48,.052,0xe3aa52);
 orb(-1.1,6.48,0,.128,.145,.131,0xffce68);
 for(const [dx,dz] of [[-3.13,4.52],[2.43,4.4],[0,1.99]]){
  const h=dx?1.52:2.06;
  base(x+dx,z+dz);
  if(dx){
   post(.237,.96,0,.052,2,.054,timber);
   box(.14,1.939,0,.54,.065,.074,timber);
  }
  post(0,h+.278,0,.026,.29,.028,timber);
  lit(0,h,0,.122,.17,.121,0xffcd6a);
  for(const j of [-1,1])post(0,h+.153*j,0,.16,.066,.16,0x492f2b);
  cone(0,h+.231,0,.176,.129,.176,0x3d5a5a)
 }
 base(x,z);
 for(let i=0;i<7;i++){
  const a=i*.45-1.35,b=2.396+.11*cos(i*2);
  post(a,b,1.66,.012,.43,.013,0x43241c);box(a,b-.23,1.66,.103,.103,.046,i%2?0xd39b32:0x299e8b,0,0,.785)
 }
 for(let i=0;i<4;i++)box(0,.24-i*.086,1.58+i*.21,1.19,.14,.25,timber);
 }
 const u=state.visit,arrived=u>=0&&u<1;
 const f=t>=17&&t<20?15:t>=20?(t-20)%17:t%17,walk=f<3||f>=9&&f<12;
 const a=arrived?0:f<3?f/3:f<9?1:f<12?(12-f)/3:0;
 if(moving)state.witch=arrived?'Обмен с травником':a>.95?'Сбор мандрагоры':walk?'Идёт к грядкам':'Варит зелье';
 if(fixed){
  base(x-3.41,z+2.61);
  for(const side of [-1,1]){
   box(.56*side,.128,0,.09,.19,2.52,0x8c4f34);
   box(0,.128,1.21*side,1.14,.19,.085,0x9e5e37);
   for(const end of [-1,1])post(.551*side,.139,end*1.197,.081,.345,.083,0x663e32)
  }
 }
 for(let i=0;i<10;i++){
  const X=x-3.68+.54*(i%2),Z=z+1.65+.48*Math.floor(i/2);
  base(X,Z);
  if(fixed){box(0,.055,0,.53,.129,.46,0x513129);
  for(let j=-1;j<2;j++)orb(.092*j,.263,0,.081,.224,.08,0x367363,0,0,-.66*j)}
  if(moving&&(i>=3||a<.92))lit(0,.48+.04*sin(t+i),0,.087,.13,.087,i%2?0xd586e8:0x60efbf)
 }
 if(moving){
 base(x,z);

 if(walk&&!arrived)state.steps={x:x+.56-3.11*a,z:z+2.55+.28*a};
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
  orb(.37*i,.501,0,.113,.055,.064,0x986047);
  post(.214*i,.155,.095,.044,.23,.043,0x372535,0,0,.37*i);
  box(0,.074,0,.78,.093,.149,0x633924,0,i*.73)
 }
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

