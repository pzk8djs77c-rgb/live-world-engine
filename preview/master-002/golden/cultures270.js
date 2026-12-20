import {workshop,base,casement,scale,oak,dark,gold} from './joinery270.js';
const {sin,cos,PI}=Math;
const ivory=0xffdfa4,red=0x9d3223,cedar=0x743c2e,jade=0x28726e,night=0x253c53;
// The four slopes of a swept hip are sampled along the eaves as well as
// from ridge to edge. Corners are lifted independently of the ridge.
export function hip(b,y,w,d,h,c,cx=0,cz=0){
 const {face,rod}=b;
 for(let j=0;j<4;j++){
  const a=j*PI/2,s=sin(a),t=cos(a),u=j%2?d:w,v=j%2?w:d;
  const point=(k,l)=>{
   const f=l/5,q=k/6,r=q*u*f,z=f*v;
   return [cx+t*r+s*z,y+h*(1-f)**1.5+.1+.28*q**4*f**3,cz+t*z-s*r]
  };
  for(let k=-6;k<6;k++){
   for(let l=0;l<5;l++)face([point(k,l),point(k+1,l),point(k+1,l+1),point(k,l+1)],c,1,.91+.08*(k&1));
   rod(point(k,5),point(k+1,5),.107,dark);
   if(k%2===0){let p=point(k,5);b.R(p[0],p[1]-.073,p[2],.062,.07,.062,gold,0,0,5)}
  }
  for(let l=0;l<5;l++)rod(point(6,l),point(6,l+1),.124,0x325563);
 }
}
export function paper(b,x,y,z,c=0xff5132){
 const {R}=b;
 R(x,y,z,.127,.067,.127,dark);R(x,y+.059,z,.129,.15,.129,c,0,4,10,1.58);
 R(x,y+.201,z,.204,.156,.204,c,0,4,10);R(x,y+.349,z,.204,.156,.204,c,0,4,10,.64);
 R(x,y+.489,z,.14,.057,.14,dark);R(x,y-.127,z,.032,.13,.032,gold);
 for(let j=0;j<3;j++)R(x,y+.19+j*.085,z,.212,.019,.212,red)
}
export function dome(b,x,y,z,r,h,c){
 const {R,face}=b;
 R(x,y-.15,z,r,.19,r,ivory,0,0,20);
 R(x,y,z,r*1.03,.099,r*1.03,gold,0,0,20);
 function p(i,j){
  const u=i*PI/10,v=j*PI/16,rad=r*cos(v)*(1+.12*sin(2*v));
  return [x+rad*sin(u),y+.09+h*sin(v),z+rad*cos(u)]
 }
 for(let i=0;i<20;i++)for(let j=0;j<8;j++)face([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],c,0,i%5===0?.81:1);
 R(x,y+h+.035,z,.131,.5,.131,gold,0,0,8,.014);
 R(x,y+h+.3,z,.108,.13,.108,gold)
}
function gable(b,a,v,h,rise,c,tint,turn=false,cx=0,cz=0){
 const {face,rod}=b;
 const p=(u,y,z)=>[cx+(turn?z:u),y,cz+(turn?-u:z)];
 for(const s of [-1,1]){
  face([p(-a,h,s*v),p(a,h,s*v),p(0,h+rise,s*v)],tint,5);
  for(let j=1;j<rise/.235;j++){
   const t=a*(1-j*.235/rise);rod(p(-t,h+j*.235,s*v),p(t,h+j*.235,s*v),.03,cedar)
  }
  const w=a+.326,d=v+.391;
  face([p(s*w,h-.18,-d),p(s*w,h-.18,d),p(0,h+rise+.12,d),p(0,h+rise+.12,-d)],c,1);
  rod(p(s*w,h-.18,-d),p(s*w,h-.18,d),.158,cedar);
  for(const z of [-d,d]){
   rod(p(s*w,h-.18,z),p(-s*.181,h+rise+.39,z),.165,cedar);
   rod(p(s*w,h-.29,z*1.013),p(0,h+rise+.02,z*1.013),.066,ivory);
   for(let k=1;k<11;k++){
    const t=k/11;rod(p(s*w*t,h+rise-(rise+.32)*t,z),p(s*w*t,h+rise-(rise+.32)*t-.141,z),.073,ivory)
   }
  }
 }
 rod(p(0,h+rise+.105,-v-.43),p(0,h+rise+.105,v+.43),.179,cedar)
}
function north(b,i){
 const {B,R,rod}=b,a=[1.54,1.67,1.55,1.47][i],v=1.48,h=i===1?4.39:i===2?2.91:3.26,paint=[0x28716c,0xa43428,0x43668b,0x58733c][i],log=0xb36a37;
 const panel=base(b,a,v,h,0x7d4329,paint,{wood:cedar,stone:0xc38d5a});
 for(let k=0;k<(h-.34)/.249;k++){
  const y=.352+k*.249,c=k%2?0xa66031:log;
  for(let s of [-1,1]){
   B(s*(a+.012),y-.117,0,.151,.231,2*v+.29,c);
   B(s*(a+.012),y-.089,v+.15,.168,.184,.023,0xd18c50);
   B(s*(a+.95)/2,y-.116,v+.024,a-.87,.232,.134,c);
   B(s*(a+.95)/2,y-.116,-v-.024,a-.87,.232,.134,c)
  }
  B(0,y-.116,-v-.021,1.95,.232,.141,c);
  if(y>2.91)B(0,y-.116,v+.012,1.95,.229,.14,c)
 }
 const cross=i===3;
 gable(b,cross?v:a,cross?a:v,h,[2.52,2.18,1.53,1.82][i],[0x356365,0x87372c,0x4c6a58,0x354858][i],log,cross);
 for(let s of [-1,1]){
  casement(b,s*(a+.09),1.08,0,s*PI/2,paint,.88,1.07,true);
  B(s*(a+.173),2.235,0,.19,.132,1.58,ivory);
  for(let k=-3;k<=3;k++)B(s*(a+.18),2.31,k*.209,.179,.088+.104*(k%2===0),.115,paint);
  B(s*.985,.135,v+.554,.146,2.61,.146,cedar);
  for(let y of [.35,1.91,2.41])B(s*.985,y,v+.554,.208,.113,.208,ivory);
  rod([s*.985,2.13,v+.554],[s*.52,2.65,v+.554],.113,paint);
  B(0,2.64,s*(v+.037),a*2+.3,.141,.174,paint)
 }
 B(0,.104,v+.24,2.31,.097,.638,oak);
 if(i===2||cross)gable(b,1.02,.315,2.78,.74,paint,oak,false,0,v+.36);
 else B(0,2.724,v+.31,2.61,.14,.97,paint,0,1,-.221);
 if(!cross){
  for(const s of [-1,1]){
   casement(b,0,i===1?3.11:h+.142,s*(v+.087),s<0?PI:0,paint,.735,.77);
   for(let j of [-1,1])rod([j*.73,(i===1?3.11:h+.142)+.867,s*(v+.224)],[0,(i===1?3.11:h+.142)+1.144,s*(v+.224)],.119,ivory)
  }
 }
 casement(b,0,1.07,-v-.095,PI,paint,1.09,1.1,true);
 if(i===1){
  B(0,2.831,v+.34,3.54,.114,.884,cedar);
  for(let k=-6;k<=6;k++)B(k*.257,2.91,v+.73,.082,.657,.094,ivory);
  B(0,3.56,v+.73,3.32,.109,.142,paint);
  for(const s of [-1,1])casement(b,s*(a+.09),3.12,0,s*PI/2,paint,.93,.79)
 }
 B(-.85,h-.18,-.64,.42,2.07,.42,0xa9462d,0,0);B(-.85,h+1.86,-.64,.558,.137,.55,cedar);
 for(let j=0;j<3;j++)for(let k=0;k<4-j;k++)rod([a+.184,.184+j*.184,-1.19+k*.203+j*.1],[a+.516,.184+j*.184,-1.19+k*.203+j*.1],.176,oak);
 return panel
}
function tea(b,i){
 const {B,rod,R}=b,a=i===2?1.57:1.43,v=i===1?1.43:1.34,h=i===2?2.96:3.22,c=[night,0x276868,0x525061,0x224d58][i];
 const panel=base(b,a,v,h,0xffe6bc,red,{wood:dark,stone:0x806454,screens:true});
 B(0,.086,0,2*a+.812,.119,2*v+.932,cedar);
 for(let s of [-1,1]){
  casement(b,s*a,.776,0,s*PI/2,null,1.84,1.598,false,6);
  for(let j of [-1,1]){
   B(s*(a+.26),.125,j*(v+.29),.139,h,.143,red);
   B(s*(a+.26),h-.37,j*(v+.29),.212,.139,.23,gold);
   B(s*(a+.26),2.693,j*(v+.29),.329,.1,.326,dark)
  }
  B(s*(a+.314),.776,0,.084,.12,2*v+.65,red);
  B(s*(a+.314),.519,0,.07,.077,2*v+.65,red);
  for(let j=-4;j<=4;j++)B(s*(a+.314),.196,j*.304,.063,.582,.066,red);
  B(0,2.641,s*(v+.272),a*2+.921,.181,.198,dark);
  paper(b,s*1.18,2.09,v+.464,i%2?0xffbe5b:0xff3926);
  B(s*1.18,2.611,v+.39,.061,.052,.23,dark)
 }
 casement(b,0,.853,-v,PI,null,1.86,1.58,false,6);
 hip(b,h-.081,a+.709,v+.786,i===2?1.221:1.461,c);
 if(i!==2){
  const tall=i===0,w=tall?1.016:.834;
  B(0,h+.579,0,w*2,1.31,w*2,ivory,0,0);
  for(let j=0;j<4;j++){
   const yaw=j*PI/2;
   casement(b,sin(yaw)*w,h+.911,cos(yaw)*w,yaw,null,w*1.368,.713,false,4);
   B((sin(yaw)+cos(yaw))*w,h+.672,(cos(yaw)-sin(yaw))*w,.123,1.213,.132,red)
  }
  hip(b,h+1.893,w+.66,w+.66,1.213,c);
  if(tall){
   B(0,h+2.48,0,1.131,1.021,1.143,red);
   for(let j=0;j<4;j++)casement(b,sin(j*PI/2)*.57,h+2.793,cos(j*PI/2)*.57,j*PI/2,null,.639,.511,false,2);
   hip(b,h+3.492,1.143,1.143,1.26,c)
  }
  R(0,h+(tall?4.593:3.01),0,.136,.91,.136,gold,0,0,8,.045)
 }else rod([-1.57,h+.064,.01],[1.57,h+.064,.01],.093,red);
 return panel
}
function sun(b,i){
 const {B,R,rod}=b,a=i===3?1.56:1.51,v=1.425,h=i===1?3.77:3.04,c=[0x167978,0xb85e30,0x834340,0x347284][i],stone=0xf5c587;
 const panel=base(b,a,v,h,0xffdba0,c,{stone:0xd9a166,wood:stone});
 for(const s of [-1,1]){
  for(let k=0;k<7;k++){
   const u=(k-3)*.455;
   B(u,h+.127,s*v,.281,.312,.176,stone,0,0);
   B(s*a,h+.127,u,.185,.312,.287,stone,0,0)
  }
  for(const j of [-1,1]){
   B(s*a,.21,j*v,.29,h+.28,.299,stone,0,0);
   R(s*a,h+.443,j*v,.198,.368,.198,ivory,0,0,6,.138);
   casement(b,s*a,1.13,j*.636,s*PI/2,null,.486,1.111,false,2);
   B(s*1.282,.05,j*v,.18,h-.04,.254,0xe2af72,0,0)
  }
  B(s*a,h-.249,0,.153,.142,2*v+.29,c);
  B(0,h-.249,s*v,2*a+.29,.144,.171,c);
  B(s*1.177,0,v+.673,.136,2.515,.131,cedar);
  R(s*1.177,2.31,v+.673,.162,.188,.162,gold,0,0,8,.4)
 }
 B(0,h,0,a*2+.418,.158,v*2+.437,ivory,0,0);
 for(let k=-5;k<=5;k++){
  const tint=k%2?c:ivory;
  B(k*.248,2.59,v+.4,.248,.055,.916,tint,0,0,-.224);
  B(k*.248,2.346,v+.848,.247,.181,.047,tint,0,0)
 }
 casement(b,0,1.216,-v,PI,c,1.051,1.013,false,3);
 if(i===0||i===3)dome(b,0,h+.291,0,i?1.053:1.379,i?.883:1.395,c);
 if(i===1||i===3){
  const x=.742,z=-.615;
  B(x,h+.11,z,1.086,2.257,1.024,stone,0,0);
  for(let j=0;j<4;j++){
   const a=j*PI/2;casement(b,x+sin(a)*.545,h+1.239,z+cos(a)*.514,a,null,.581,.893,false,3)
  }
  B(x,h+2.32,z,1.39,.18,1.31,ivory,0,0);dome(b,x,h+2.529,z,.674,.722,c)
 }
 if(i===2){
  for(const j of [-1,1])for(const s of [-1,1])B(s*.987,h+.15,j*.926,.111,1.291,.111,cedar);
  for(let j=-4;j<=4;j++)B(j*.263,h+1.4,0,.143,.112,2.246,cedar)
 }
 return panel
}
export function house(scene,mat,q,region){
 const b=workshop(mat),panel=[null,north,tea,sun][region](b,q.i);
 const [x,z]=q.p,mesh=b.mount(scene,['','Izba','Tea','Oasis'][region]+'-'+q.i,x,z,q.yaw);
 mesh.userData={panel,house:{region,i:q.i,x,z}};
 return mesh
}
