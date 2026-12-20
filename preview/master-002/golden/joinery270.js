// Local metres, origin on the threshold axis. One indexed batch per selectable
// object. The arch is a hole in the lower storey, not a texture on a solid box.
import * as T from '../foundation/vendor/three.module.min.js';
import {batch} from './craft256.js';
import {floor} from './terrain255.js';
const {sin,cos,PI,hypot}=Math;
export const oak=0x915237,dark=0x512d2b,iron=0x40313a,gold=0xf5b84f;
export const scale=Object.freeze({sill:.21,spring:1.86,rise:.47,radius:.70,storey:2.78,rail:.86,canopy:2.23});
export function workshop(mat){
 const b=batch(mat),{dot,beam:B,prism:R,ids}=b;
 function face(points,c,k=0,light=1){
  const vs=points.map(([x,y,z])=>dot(x,y,z,c,light,k,z+x*.25,x));
  for(let i=2;i<vs.length;i++)ids.push(vs[0],vs[i-1],vs[i]);
 }
 function rod(p,q,r,c,k=5,d=r){
  const a=new T.Vector3(...p),v=new T.Vector3(...q).sub(a).normalize();
  const u=new T.Vector3().crossVectors(v,Math.abs(v.z)>.94?new T.Vector3(0,1,0):new T.Vector3(0,0,1)).normalize();
  const w=new T.Vector3().crossVectors(u,v).multiplyScalar(d/2);u.multiplyScalar(r/2);
  const corners=t=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>new T.Vector3(...t).addScaledVector(u,i).addScaledVector(w,j).toArray());
  const A=corners(p),C=corners(q);
  for(let i=0;i<4;i++){const j=(i+1)%4;face([A[i],A[j],C[j],C[i]],c,k)}
  face(A,c,k);face(C,c,k)
 }
 function mount(scene,name,x,z,a=0,y=floor(x,z)){
  const mesh=b.flush(scene);mesh.position.set(x,y,z);mesh.rotation.y=a;mesh.name=name;return mesh
 }
 // Extrude a polygon in the facade plane, including its reveals.
 function wall(ps,z,t,c,k=0){
  const front=ps.map(([x,y])=>[x,y,z]),back=ps.map(([x,y])=>[x,y,z-t]);
  face(front,c,k);face(back,c,k);
  for(let i=0;i<ps.length;i++){const j=(i+1)%ps.length;face([front[i],front[j],back[j],back[i]],c,k,.85)}
 }
 function ring(x,y,z,r,c,n=18,t=.035){
  const p=j=>[x+cos(j*2*PI/n)*r,y+sin(j*2*PI/n)*r,z];
  for(let j=0;j<n;j++)rod(p(j),p(j+1),t,c,0)
 }
 return {...b,B,R,wall,rod,face,ring,mount}
}
export function entry(b,a,v,h,stone,paint,wood=oak,trim=0xc39a76,stepped=true){
 const {B,wall,rod,ring}=b,{sill:y,radius:r,rise,spring}=scale;
 const top=y+spring;
 for(const s of [-1,1]){
  B(s*(r+a)/2,0,v-.09,a-r,h,.18,stone,0,0);
  for(let j=0;j<7;j++){
   const k=j%2?.172:.195;
   B(s*(r+k/2),y+j*spring/7,v+.025,k,spring/7-.009,.207,j%2?trim:0xa87e64,0,0)
  }
  B(s*(r+.09),top-.104,v+.035,.24,.1,.24,trim,0,0);
 }
 const arch=(i,offset=0)=>[(r+offset)*sin(i*PI/16),top+(rise+offset)*cos(i*PI/16)];
 for(let i=-8;i<8;i++){
  const p=arch(i),q=arch(i+1);
  wall([p,q,[q[0],h],[p[0],h]],v,.18,stone);
  wall([arch(i+.025),arch(i+.975),arch(i+.975,.18),arch(i+.025,.18)],v+.138,.17,(i&1)?trim:0xb78a69);
 }
 wall([[-.074,top+rise-.02],[.074,top+rise-.02],[.11,top+rise+.21],[-.11,top+rise+.21]],v+.164,.17,0xe7be8d);
 // Eight paired tongue-and-groove planks, cut to the same ellipse as the opening.
 const start=b.ids.length;
 for(let i=-8;i<8;i++){
  const p=arch(i),q=arch(i+1);
  wall([[p[0],y],[q[0],y],q,p],v-.036,.072,paint,5);
  if(i%2===0&&i!==-8)B(p[0],y,v-.029,.012,p[1]-y,.016,dark);
 }
 const end=b.ids.length;
 for(const H of [.4,1.43]){
  B(-.368,y+H,v+.002,.627,.072,.062,iron);
  for(const x of [-.57,-.16])B(x,y+H+.02,v+.039,.031,.03,.025,gold,0,0);
  for(const s of [-1,1])rod([-.21,y+H+.035,v+.017],[-.106,y+H+.035+s*.107,v+.017],.04,iron)
 }
 B(.34,y+.91,v+.012,.14,.17,.072,iron);ring(.34,y+.911,v+.092,.086,gold,12,.028);
 B(.34,y+.98,v+.062,.05,.043,.1,gold,0,0);
 if(stepped)for(let i=0;i<2;i++)B(0,-.2,v+.107+i*.28,1.78+i*.18,.2+y-i*.106,.29,trim,0,0);
 return [start,end]
}
export function base(b,a,v,h,wall,paint,{wood=oak,stone=0xb38972,depth=.68,stepped=true,screens=false}={}){
 const {B}=b;
 B(0,-depth,0,2*a+.13,depth+scale.sill,2*v+.13,stone,0,0);
 B(0,0,-v+.09,2*a,h,.18,wall,0,0);
 for(const s of [-1,1]){
  B(s*(a-.09),0,0,.18,h,2*v-.35,wall,0,0);
  for(const j of [-1,1]){
   B(s*(a-.035),.12,j*(v-.035),.14,h-.12,.15,wood);
   B(s*(a-.035),.055,j*(v-.035),.21,.38,.22,stone,0,0)
  }
 }
 B(0,h-.065,0,2*a+.24,.15,2*v+.24,wood);
 if(screens){
  const y=scale.sill,H=scale.spring+scale.rise;
  B(0,y+H,v-.09,a*2,h-H-y,.18,wall,0,0);
  for(const s of [-1,1]){
   B(s*(a+.70)/2,0,v-.09,a-.7,y+H,.18,wall,0,0);
   B(s*.776,y,v,.156,H,.182,wood)
  }
  const start=b.ids.length;
  for(let s of [-1,1]){
   B(s*.35,y,v-.057,.7,H,.081,paint);
   B(s*.35,y+.628,v,.619,1.58,.045,0xffddb4,2);
   for(let j=1;j<=6;j++)B(s*.35,y+.617+j*.228,v+.044,.651,.036,.038,wood);
   for(let j=1;j<=2;j++)B(s*j*.231,y+.62,v+.044,.039,1.59,.04,wood);
   B(s*.082,.706,v+.02,.034,.218,.048,gold)
  }
  return [start,b.ids.length]
 }
 return entry(b,a,v,h,wall,paint,wood,stone,stepped)
}
export function casement(b,x,y,z,yaw,paint,w=.77,h=.91,flowers=false,bars=1){
 const {B,R}=b;
 const p=(u,v)=>[x+cos(yaw)*u+sin(yaw)*v,z+cos(yaw)*v-sin(yaw)*u];
 function board(u,dy,v,W,H,D,c,k=5){let [X,Z]=p(u,v);B(X,y+dy,Z,W,H,D,c,yaw,k)}
 board(0,-.06,.029,w+.14,h+.12,.102,dark);
 board(0,0,.088,w,h,.031,0xffae43,2);
 for(let i=1;i<=bars;i++)board(w*(i/(bars+1)-.5),0,.113,.044,h,.044,oak);
 board(0,h*.53,.115,w,.048,.045,oak);
 for(let s of [-1,1]){
  if(paint){board(s*(w/2+.16),-.033,.054,.191,h+.05,.073,paint);
   for(let dy of [.11,h-.165])board(s*(w/2+.16),dy,.101,.19,.038,.039,dark)}
  board(0,s<0?-.114:h+.05,.08,w+.29,.079,.225,oak)
 }
 if(flowers){
  board(0,-.213,.139,w+.24,.185,.294,0x985139);
  for(let j=-3;j<=3;j++){
   let [X,Z]=p(j*w/7,.226);R(X,y-.051,Z,.133,.16,.13,0x47774b,0,3,6,.72);
   R(X,y+.058+.025*(j%3),Z,.079,.105,.089,j%2?0xff7954:0xffcb61,0,0,6,.5)
  }
 }
}
