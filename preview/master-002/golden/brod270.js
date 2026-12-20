import * as T from '../foundation/vendor/three.module.min.js';
import {workshop,base,casement,scale,oak,dark,gold} from './joinery270.js';
import {floor,waterLevel} from './terrain255.js';
import {get} from './art255.js';
import {world} from './world255.js';
const {sin,cos,PI}=Math;
const skins=[0x336d78,0xb74930,0x537351,0x905044];
const timber={Wood:0x682f23,Wood_Side:0xb16a36,Wood_Light:0x965129,Plaster:0xffe0b0,Windows:0xffbd63,Stone_Light:0xd9a077,Stone_Dark:0x975443,Stone:0x875648};
const upper=[];
// Preserve the projecting half-timber, dormers, chimneys and bowed tile mesh
// of the approved houses. Remove their small ground floors before batching.
export async function patterns(){
 for(const [i,name] of ['House_1','House_2'].entries()){
  if(upper[i])continue;
  const root=(await get(name)).scene;root.updateMatrixWorld(true);
  const out=[],pt=new T.Vector3();
  root.traverse(o=>{
   if(!o.isMesh)return;
   const {attributes:{position:p},index:{array:idx}}=o.geometry;
   const points=[],indices=[],map=[];
   for(let j=0;j<p.count;j++){
    pt.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);
    if(pt.y<.93)continue;
    map[j]=points.length;
    points.push([pt.x-(i?.029:0),pt.y-.958,pt.z+(i?.428:0)])
   }
   for(let j=0;j<idx.length;j+=3){
    const a=map[idx[j]],b=map[idx[j+1]],c=map[idx[j+2]];
    if(a!=null&&b!=null&&c!=null)indices.push(a,b,c)
   }
   out.push({points,indices,key:o.material.name,col:o.material.color})
  });upper[i]=out
 }
}
function timberTop(b,t,ratio,y,roof,turn){
 for(const {points,indices,key,col} of upper[t]){
  const tile=key.startsWith('RoofTiles'),k=tile?1:key==='Windows'?2:key.startsWith('Wood')?5:0;
  let first;
  for(let [x,h,z] of points){
   x*=ratio;z*=ratio;
   const bow=Math.max(0,h-.87)*(.12-.093*cos(z*2.7));
   const index=b.dot(turn?z:x,y+h*ratio+bow,turn?-x:z,tile?roof:timber[key]??col,tile?.93+.08*sin(21*z+13*h):1,k,z,x);
   first??=index
  }
  for(const id of indices)b.ids.push(first+id)
 }
}
export function brodHouse(scene,m,q){
 const b=workshop(m),{B,R,rod}=b,i=q.i,mill=i===0,type=i%3,shop=type===2;
 const tall=mill||shop,h=scale.storey+(mill?.21:0);
 const a=mill?1.69:shop?1.19:1.28,v=mill?1.69:shop?1.91:1.27;
 const paint=[0x29716a,0x537852,0x914033,0x48677a][i%4];
 const panel=base(b,a,v,h,mill?0x997565:shop?0xe9bd88:0xffdb9c,paint,{depth:mill?2.27:1.05,wood:dark});
 const roof=skins[(i+(i>>2))%4];
 timberTop(b,shop?1:0,mill?2.06:shop?1.46:1.56,h,roof,type===1);
 for(const side of [-1,1]){
  const x=side*a;
  for(let j=0;j<5;j++)B(x,.21+j*.212,-v*side,.226,.194,.214,j%2?0xa57452:0xb89074,0,0);
  if(!mill||side<0){
   casement(b,x,1.04,shop?-.82:0,side*PI/2,paint,.72,.92,true);
   if(shop)casement(b,x,1.04,.82,side*PI/2,paint,.68,.92)
  }
  for(const s of [-1,1]){
   const z=s*(v-.14);
   rod([x,1.97,z],[x+side*.21,h-.035,z],.112,dark);
   B(side*(a-.11),.21,s*v,.127,h-.21,.139,dark)
  }
  if(mill){
   for(let j=0;j<7;j++)B(0,-1.88+j*.285,0,2*a+.22,.264,2*v+.19,j%2?0x906f63:0xad8466,0,0);
   B(a+.1,-1.23,side*1.52,.23,3.54,.21,dark);
   B(0,.248,side*v,2*a+.1,.102,.127,dark);
   casement(b,side*.875,h+.54,1.802,0,paint,.67,.91,true);
   B(side*1.24,.2,v+.08,.094,2.52,.13,dark);
   rod([side*1.24,2.1,v+.08],[side*1.24,2.5,v+.81],.101,oak)
  }
 }
 if(mill){
  for(let i=-5;i<=5;i++){
   const c=i%2?0xffdda2:0x25615c;
   B(i*.26,2.653,v+.502,.26,.061,1,c,0,0,-.28);
   B(i*.26,2.395,v+.995,.257,.16,.062,c,0,0);
  }
  for(const side of [-1,1]){
   rod([a+.03,.61,side*.26],[a+.03,2.52,side*1.52],.143,dark);
   for(let j=0;j<5;j++)B(a+.014,.42+j*.32,side*1.334,.106,.27,.39,j%2?0xa2856e:0x9e7660,0,0)
  }
  B(a+.06,.25,0,.26,.76,.87,oak);
  B(a+.117,.33,0,.214,.48,.56,dark);
 }else if(type===1){
  B(0,h+.075,v+.048,2.82,.21,.33,oak);
  for(const s of [-1,1])rod([s*1.17,2.07,v+.025],[s*1.17,h,v+.52],.115,dark);
  B(0,2.759,v+.24,2.95,.137,.851,roof,0,1,-.38);
  B(0,2.58,v+.638,3.02,.105,.114,dark);
  casement(b,0,h+.31,1.268,0,paint,.88,.84,true)
 }else{
  for(const s of [-1,1]){
   B(s*1.06,0,v+.57,.144,2.77,.144,oak);
   rod([s*1.06,2.24,v+.57],[s*.55,2.67,v+.57],.111,dark);
  }
  B(0,h-.044,v+.34,2.68,.112,.88,roof,0,1,-.32);
  B(0,h-.191,v+.737,2.72,.126,.133,dark);
  casement(b,0,h+.367,1.97,0,paint,.69,.76,true);
 }
 casement(b,0,1.04,-v,PI,paint,.884,.953,true);
 b.lantern(-a+.255,1.45,v+.19,.117);
 B(-a+.255,2.017,v+.125,.085,.064,.39,dark);
 if(mill){
  const u=(i%2?-1:1)*.92;
  B(u,h+1.6,-.84,.435,tall?2.85:2.24,.49,0x974737,0,0);
  const y=h+(tall?4.34:3.72);
  for(let j=0;j<3;j++)B(u,y-j*.213,-.84,.47,.055,.51,0xc37850,0,0);
  B(u,y+.08,-.84,.58,.164,.62,dark);B(u,y+.245,-.84,.39,.01,.43,0x251e25)
 }
 const [x,z]=q.p,mesh=b.mount(scene,'Brod-'+i,x,z,q.yaw);
 mesh.userData={panel,house:{region:0,i,x,z}};return mesh
}
export function clock(scene,m){
 const b=workshop(m),{B,R,ring,rod,face}=b;
 const [x,z]=world(-9.45,-3.65);
 const panel=base(b,1.25,1.25,2.79,0xb89777,0x534038);
 B(0,2.79,0,2.32,3.61,2.32,0xffd69a,0,0);
 for(let j=0;j<4;j++){
  const a=j*PI/2,p=(u,h,v=1.192)=>[cos(a)*u+sin(a)*v,h,cos(a)*v-sin(a)*u];
  const disc=(r,v,c)=>{for(let k=0;k<32;k++){
   const q=n=>p(r*sin(n*PI/16),5.18+r*cos(n*PI/16),v);
   face([p(0,5.18,v),q(k),q(k+1)],c)
  }};
  disc(.867,1.174,dark);disc(.779,1.184,0xffd895);
  for(let k=0;k<12;k++){const t=k*PI/6;rod(p(.615*sin(t),5.18+.615*cos(t)),p(.741*sin(t),5.18+.741*cos(t)),.055,dark)}
  rod(p(0,5.18,1.21),p(.41,5.59,1.21),.053,dark);rod(p(0,5.18,1.21),p(-.34,5.29,1.21),.082,dark);
  rod(p(1.11,2.72,1.11),p(1.11,6.43,1.11),.17,oak);
  rod(p(-1.07,2.93),p(0,4.03),.124,dark);rod(p(1.07,2.93),p(0,4.03),.124,dark);
  face([p(-1.58,6.38,1.58),p(1.58,6.38,1.58),p(.61,7.77,.61),p(-.61,7.77,.61)],0x31707a,1);
  rod(p(.49,7.66,.49),p(.49,8.68,.49),.12,dark)
 }
 for(let y of [2.78,4.02,6.19])B(0,y,0,2.61,.192,2.61,dark);
 B(0,6.306,0,3.21,.102,3.21,oak);B(0,7.676,0,1.37,.127,1.37,dark);
 R(0,7.96,0,.36,.594,.36,gold,0,0,10,.4);
 R(0,8.56,0,1.15,1.51,1.15,0x336574,0,1,4,.034);R(0,10,0,.095,.34,.095,gold);
 b.mount(scene,'BrodClock',x,z,.12).userData={panel,place:'Часовая башня'}
}
export function quay(scene,m){
 const b=workshop(m),{B,R,rod,face}=b;
 for(let j=0;j<16;j++)B(-21.75+j*.258,.686+.51*Math.max(0,1-j/9),133.95,.249,.12,1.48,j%2?0x9c5d39:0xb5784a);
 for(const j of [0,1,2])for(const s of [-1,1])R(-21.62+j*1.79,-.98,133.95+s*.679,.118,2.021+(j===0?.45:0),.118,dark);
 b.lantern(-18.04,1.04,133.27);
 for(let s of [-1,1]){
  const p=(j,top)=>[-16.97+s*(top?.527:.31)*sin(j*PI/10),waterLevel+(top?.345+.18*Math.abs(j/5-1)**3:.024),133.9+(j-5)*(top?.35:.317)];
  for(let j=0;j<10;j++){
   face([p(j,0),p(j+1,0),p(j+1,1),p(j,1)],0x864528);
   rod(p(j,1),p(j+1,1),.086,0xd99051);
   const a=p(j,0),c=p(j+1,0);
   face([a,c,[-16.97,.207,c[2]],[-16.97,.207,a[2]]],oak)
  }
 }
 for(const j of [-1,0,1])B(-16.97,.394,133.9+j*.75,j?.85:1.04,.067,.261,0xc88448);
 rod([-17.44,.52,133.44],[-18.04,.946,133.27],.034,0xe5bc7e);
 rod([-17.14,.544,132.82],[-16.68,.535,134.96],.054,dark);
 b.mount(scene,'BrodQuay',0,0,0,0).userData.place='Причал мельника'
}
