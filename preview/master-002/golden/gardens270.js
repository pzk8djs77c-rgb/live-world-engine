import {workshop,base,casement,oak,dark,gold} from './joinery270.js';
import {paper,dome} from './cultures270.js';
import {floor} from './terrain255.js';
import {world} from './world255.js';
import {rng} from './land252.js';
const {sin,cos,PI}=Math;
export function gardens(scene,m,trees){
 const b=workshop(m),{B,R,face,rod}=b,rnd=rng(4355);
 let canopy=[];
 const finish=name=>{trees.cluster(canopy);canopy=[];const mesh=b.mount(scene,name,0,0,0,0);mesh.userData.place=name};
 function tree(x,z,kind,h){
  const y=floor(x,z);if(y<.39)return;
  const birch=kind==='birch',pine=kind==='pine',blossom=kind==='sakura';
  const trunk=birch?0xffebce:0x654130;
  R(x,y-.29,z,.036*h,.76*h,.036*h,trunk,0,0,7,.38);
  if(birch)for(let k=0;k<8;k++)B(x+.072*sin(k*8),y+.34*k,z+.133,.122,.066,.059,dark,k);
  const rows=[];
  for(let k=0;k<8;k++){
   const a=k*2.39,r=k===7?0:h*(pine?.099:.211)*(.67+rnd()*.48);
   const X=x+cos(a)*r,Z=z+sin(a)*r,H=y+(k===7?.64:pine?.147+k*.062:.45+rnd()*.181)*h;
   const tint=pine?[0x215e53,0x307367]:blossom?[0xff92ae,0xffcbc7,0xf8759c]:birch?[0x97be58,0xb5c363]:[0x5ca354,0x90b844];
   if(!pine)rod([x,y+.32*h,z],[X,H+.116*h,Z],.093,trunk);
   rows.push([X,H,Z,h*(pine?.49:.54),h*(pine?.57:.439),pine?1:k%2+2,tint[k%tint.length],.017])
  }
  canopy.push(...rows)
 }
 function palm(x,z,h){
  const y=floor(x,z);
  for(let i=0;i<11;i++)R(x+.019*i,y+i*h/11-.08,z,.195,h/11+.092,.195,i%2?0x9e542d:0xbd783f,.31*i,0,7,.73,.021);
  for(let j=0;j<13;j++){
   const a=j*2.4,t=j%3,r=t===0?1.16:t===1?1.81:2.17;
   const p=(u,v)=>[x+.206+cos(a)*u*r-sin(a)*v,y+h+(1.46-.31*t)*sin(u*2.764)-u*t*.6,z+sin(a)*u*r+cos(a)*v];
   for(let i=0;i<6;i++)for(let s of [-1,1]){
    let u=i/6,v=(i+1)/6,w=.32*sin(u*PI);
    face([p(u,0),p(v,0),p(v-.06,s*w*.86),p(u-.042,s*w)],j%2?0x49834e:0x7d9d3e,3,s<0?.91:1)
   }
  }
  for(let j=0;j<4;j++)R(x+.18+.19*sin(j*1.57),y+h-.31,z+.19*cos(j*1.57),.158,.29,.158,0x93542e)
 }
 for(const p of [[-29.1,140.2,3.54],[-28.85,134.11,4.27],[-23.2,129.2,4.61],[-33.37,144,3.91]])tree(p[0],p[1],'fruit',p[2]);
 finish('Яблоневый сад');
 for(const [x,z,k] of [[15,30,1],[17.31,28,1],[26.28,27,0],[29,30.5,1],[30.99,32.01,0],[14.12,42,1],[15.11,43.76,0],[29.21,44.38,1],[30.68,42.84,0],[12.35,40.31,1],[31.27,47.51,1]]){
  tree(x,z,k?'pine':'birch',4.71+rnd()*2.2);
  for(let j=0;j<8;j++){
   const a=2.4*j,u=x+.81*cos(a),v=z+.81*sin(a),h=floor(u,v);
   R(u,h-.065,v,.255,.34,.24,0x539845,0,3,6,.45);
   R(u,h+.194,v,.061,.084,.064,0xb32745)
  }
 }
 const X=27.36,Z=43.31,Y=floor(X,Z);
 R(X,Y-.126,Z,.67,.793,.67,0x886553,0,0,10);
 R(X,Y+.621,Z,.736,.116,.736,oak);R(X,Y+.732,Z,.506,.02,.506,0x217988);
 rod([X+1,Y,Z],[X+1,Y+2.42,Z],.153,dark);
 rod([X-.14,Y+1.88,Z],[X+2.18,Y+2.96,Z],.093,oak);
 rod([X-.14,Y+.858,Z],[X-.14,Y+1.88,Z],.02,dark);
 R(X-.14,Y+.788,Z,.152,.236,.153,oak,0,0,8,1.15);
 finish('Колодец-журавль');
 const bath=workshop(m),y=2.75;
 base(bath,1.36,1.291,y,0x9a5432,0x724636);
 for(let j=0;j<10;j++)for(const s of [-1,1])bath.B(1.34*s,.195+j*.25,0,.181,.221,2.77,oak);
 for(const s of [-1,1]){
  bath.face([[-1.68,y,1.59*s],[1.68,y,1.59*s],[1.68,y+.98,0],[-1.68,y+.98,0]],0x466359,1);
  bath.face([[s*1.36,y,-1.3],[s*1.36,y+.98,0],[s*1.36,y,1.3]],oak);
  casement(bath,1.441*s,1.22,0,s*PI/2,0x33766d,.71,.64)
 }
 bath.B(.75,3,-.48,.44,1.26,.44,0x903d2d);
 bath.mount(scene,'Баня',31.1,39.89,-1.49).userData.place='Баня';
 const [u,v]=world(-26,54);
 for(const [x,z,h] of [[-8,-6,5.1],[-6.94,3.62,4.43],[6.91,-6,5.33],[8.93,6.12,4.38],[-10,1.99,5.3],[-5.21,-9.6,4.57]])tree(u+x,v+z,'sakura',h);
 for(let j=0;j<31;j++){
  const x=u+(j%2?1:-1)*(8.47+2.75*rnd()),z=v-9.83+rnd()*6.41,y=floor(x,z),h=2.21+rnd()*2.61;
  R(x,y-.251,z,.077,h,.077,0x638d3a,0,3,5,.65);
  for(let i=1;i<=5;i++){
   const a=i*3.86+j,Y=y+h*i/6-.1;
   R(x,Y,z,.084,.047,.084,0xacb54d,0,3,6);
   for(let s of [-1,1])face([[x,Y,z],[x+.43*sin(a),Y+.21,z+.41*cos(a)],[x+.66*sin(a+s*.32),Y+.475,z+.57*cos(a+s*.32)]],0x508845,3)
  }
 }
 const [tx,tz]=world(-26,47.07),ty=floor(tx,tz);
 for(const j of [-1,1]){
  B(tx+j*1.31,ty-.441,tz,.316,4.151,.324,0xb82e20);
  B(tx+j*1.31,ty-.181,tz,.47,.936,.498,dark);
  paper(b,tx+j*.833,ty+2.165,tz+.01);
 }
 B(tx,ty+2.713,tz,3.872,.183,.342,0xb72d24);
 B(tx,ty+3.479,tz,4.631,.202,.432,0xbf3926);
 for(let j=-8;j<8;j++){
  const p=k=>[tx+k*.341,ty+3.76+.308*(k/8)**4,tz];
  rod(p(j),p(j+1),.213,0x293d53,5,.71)
 }
 const px=u+6.32,pz=v+8.921,py=floor(px,pz);
 R(px,py-.61,pz,3.179,.726,2.06,0x927c6c,0,0,24);
 R(px,py+.115,pz,2.881,.048,1.823,0x298d96,0,0,24);
 for(let j=0;j<25;j++){
  const a=j*PI*2/25,x=px+3.01*sin(a),z=pz+1.93*cos(a);
  R(x,py-.31,z,.41,.62+rnd()*.342,.311,j%2?0xb7afa4:0x877678,a,0,6,.6)
 }
 for(let j=-8;j<=8;j++){
  const x=px+j*.392,y=py+.33+.771*(1-(j/8)**2);
  B(x,y,pz,.394,.153,1.44,oak);
  for(const s of [-1,1]){
   const z=pz+s*.64;
   if(j%2===0)B(x,y,z,.114,.83,.112,0xb93121);
   if(j<8)rod([x,y+.81,z],[x+.392,py+1.14+.771*(1-((j+1)/8)**2),z],.101,0xb93121)
  }
 }
 finish('Сад у чайного дома');
 const [a,c]=world(81,-10);
 for(const [x,z,h] of [[-7.12,-6.32,4.67],[6.52,-6.66,4.84],[8.04,-5.17,3.288],[-6.58,2.9,3.768],[-8.37,4.014,5.211],[7.54,8.35,4.18],[-10.28,-2.62,4.48]])palm(a+x,c+z,h);
 const fx=a-5.76,fz=c+7.82,fy=floor(fx,fz);
 for(let j=0;j<3;j++){
  const r=1.896-j*.597,y=fy+.17+j*.592;
  R(fx,y-.397,fz,r,.514,r,0xf2bc72,0,0,12,.984);
  R(fx,y+.12,fz,r-.121,.057,r-.12,0x2daba8,0,0,16);
  R(fx,y+.175,fz,.234,.57,.239,0x158887);
  if(j>0)for(let n=0;n<6;n++){
   const t=n*PI/3;
   rod([fx+r*sin(t),y+.171,fz+r*cos(t)],[fx+(r+.179)*sin(t),y-.42,fz+(r+.179)*cos(t)],.043,0x77ded8,0)
  }
 }
 for(const s of [-1,1]){
  const x=a+s*2.6,z=c-11.088;
  dome(b,x,floor(a,z)+7.09,z,1.037,.931,0x158788)
 }
 finish('Фонтан и оазис')
}
