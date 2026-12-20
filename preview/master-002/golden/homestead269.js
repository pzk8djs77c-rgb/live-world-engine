import * as T from '../foundation/vendor/three.module.min.js';
import {batch,finishMaterial} from './craft256.js';
import {floor} from './terrain255.js';
const {sin,cos,PI}=Math;
const timber=0x663829,oak=0x975032,edge=0x512d28,brass=0xf0af51;
export function dimensions(q,region){
 const mill=!region&&!q.i;
 const tall=mill||q.i===2||region===2&&q.i===0||region===3&&q.i===1;
 const w=region===1?3.48:mill?4.35:region===0?Math.max(q.w,3.14):q.w;
 const eave=mill?4.99:tall?4.47:3.58;
 return {w,d:region===1?2.45:q.d,eave,rise:w*(region===3?.48:.615),mill,tall,doorWidth:mill?1.52:1.32,doorHeight:2.16};
}
function portal(b,v,width,height,paint,witch=false){
 const {beam:B,prism,lantern}=b;
 const y=witch?.29:.18;
 for(let j=0;j<2;j++)B(0,-.08,v+.16+j*.19,width+.45+j*.14,y+.08-j*.105,.32,0xad8a70,0,0);
 if(witch){
  for(let i=-5;i<=5;i++){
   const h=height-.28*(i/5)**2;
   B(i*.11,y,v+.09,.109,h,.16,i%2?paint:0x783c28);
   B(i*.11,y+h,v+.115,.111,.105,.2,i%2?0xa57a60:0xc19674);
  }
  for(const s of [-1,1])for(let i=0;i<6;i++)B(s*.68,y+i*.29,v+.09,.16,.28,.21,i%2?0x936b58:0xb18466);
  for(const h of [.31,1.4])B(-.34,y+h,v+.18,.53,.064,.04,edge);
  for(let i=0;i<14;i++)B(.28+.09*cos(i*PI/7),y+.86+.1*sin(i*PI/7),v+.215,.041,.046,.048,brass);
  prism(.28,y+.97,v+.215,.054,.064,.054,brass);
  return;
 }
 B(0,y,v,width+.28,height+.15,.23,edge);
 for(let i=0;i<7;i++)B((i-3)*width/7,y,v+.13,width/7-.009,height,.064,paint);
 for(const s of [-1,1]){
  B(s*(width/2+.084),y,v+.111,.153,height,.18,oak);
  B(s*(width/2+.084),y,v+.126,.206,.37,.22,0xab8063);
 }
 B(0,y+height,v+.11,width+.49,.18,.27,timber);
 for(const h of [.4,1.76])B(-width*.31,y+h,v+.176,width*.38,.075,.04,edge);
 prism(width*.31,y+.91,v+.22,.076,.124,.076,brass,0,0,8);
 lantern(-width*.5-.31,y+1.41,v+.22,.116);
}
export function witchDoor(scene,U){
 const b=batch(finishMaterial(U));
 portal(b,0,1.21,1.97,0x71402d,true);
 const o=b.flush(scene);o.position.set(0,floor(0,0),1.96);o.name='WitchPortal269';
 return o;
}
export function buildHouse(scene,mat,q,region){
 const [x,z]=q.p,{w,d,eave:h,rise,mill,tall,doorWidth,doorHeight}=dimensions(q,region);
 const b=batch(mat),{beam:B,prism:R,dot,ids}=b;
 const a=w/2,v=d/2,i=q.i;
 const roof=[[0xb2472d,0xc35735,0xa43f2d],[0x416c72,0x785145,0x4c646a],[0x46787e,0x386270,0x50687c],[0x87505a,0x9d613e,0x555c78]][region][i%3];
 const paint=[0x287067,0x56614b,0x2d6877,0x723641][region];
 const wall=[i===2?0xefe1bf:0xffe6be,0xc7915b,0xf5ebda,0xe6b580][region];
 function face(pts,c,k=0){
  const vs=pts.map(([u,y,t])=>dot(u,y,t,c,1,k,t,u));
  for(let j=2;j<vs.length;j++)ids.push(vs[0],vs[j-1],vs[j]);
 }
 function brace(x0,y0,x1,y1,t,r,c){
  const len=Math.hypot(x1-x0,y1-y0),dx=(y1-y0)*r/len,dy=(x0-x1)*r/len;
  face([[x0-dx,y0-dy,t],[x1-dx,y1-dy,t],[x1+dx,y1+dy,t],[x0+dx,y0+dy,t]],c,5);
 }
 const depth=mill?2.16:.65;
 B(0,-depth,0,w+.07,depth+.34,d+.07,0x907264,0,0);
 B(0,.33,0,w,h-.33,d,wall,0,region===1?5:0);
 if(region===1)for(let k=0;k<11;k++)B(0,.4+.29*k,0,w+.14,.053,d+.07,oak);
 for(const s of [-1,1]){
  const t=s*v;
  face([[-a,h-.02,t],[a,h-.02,t],[0,h+rise,t]],wall);
  B(0,h-.08,t,w+.21,.16,.17,edge);
  B(0,h,t,.123,rise,.131,timber);
  for(const j of [-1,1]){
   B(j*(a-.04),.28,t,.132,h-.28,.159,timber);
   brace(j*a*.72,h,j*.08,h+rise*.6,t+s*.044,.068,oak);
  }
  if(s===1)for(const y of [.29,2.59,h-.12])B(0,y,0,w+.19,.129,d+.18,timber);
  // Projecting eaves, edge boards and tiled slopes.
  const e=a+.27,top=h+rise,lip=h-.21;
  face([[0,top,-v-.32],[0,top,v+.32],[s*e,lip,v+.32],[s*e,lip,-v-.32]],roof,1);
  B(s*e,lip-.075,0,.138,.166,d+.73,edge);
  for(const j of [-1,1])brace(0,top,s*e,lip,j*(v+.329),.092,timber);
  for(const p of [-.24,.24]){
   B(s*(a+.06),1.24,p*d,.14,.95,.73,edge);
   B(s*(a+.14),1.31,p*d,.045,.81,.61,brass,0,2);
   B(s*(a+.18),1.3,p*d,.054,.83,.052,oak);
   B(s*(a+.18),1.72,p*d,.054,.054,.64,oak);
  }
 }
 B(0,h+rise-.064,0,.2,.17,d+.82,oak);
 const chimney=(i%2?1:-1)*a*.6;
 B(chimney,h-.1,-v*.49,.44,rise*.89,.48,0x99533f,0,0);
 B(chimney,h+rise*.89-.18,-v*.49,.56,.14,.61,edge);
 // Paired upper windows, shutters and flower boxes.
 const wh=tall?1.16:.74,wy=tall?2.99:2.75;
 for(const s of [-1,1]){
  const u=s*a*.51;
  B(u,wy,v+.067,.79,wh,.109,edge);
  B(u,wy+.068,v+.14,.66,wh-.13,.06,brass,0,2);
  B(u,wy,v+.183,.055,wh,.05,timber);
  B(u,wy+wh*.56,v+.18,.69,.059,.055,timber);
  for(const j of [-1,1])B(u+j*.495,wy,v+.104,.166,wh,.093,paint);
  B(u,wy-.1,v+.167,.97,.135,.32,oak);
  for(let j=-2;j<=2;j++){
   R(u+j*.166,wy,v+.252,.121,.108,.089,0x587543,0,3,5);
   R(u+j*.166,wy+.08,v+.267,.058,.081,.06,j%2?0xff785c:0xffcf6a,0,0,5);
  }
 }
 const cy=h+rise*.385;
 for(let j=0;j<16;j++){
  const p=k=>[.321*sin(k*PI/8),cy+.321*cos(k*PI/8),v+.099];
  face([[0,cy,v+.099],p(j),p(j+1)],brass,2);
  const [u,y]=p(j),[U,Y]=p(j+1);brace(u,y,U,Y,v+.119,.046,timber);
 }
 B(0,cy-.33,v+.14,.054,.66,.054,edge);B(0,cy-.03,v+.14,.66,.053,.054,edge);
 portal(b,v+.056,doorWidth,doorHeight,paint);
 if(mill){
  for(let j=0;j<11;j++){
   const u=(j-5)*.242,col=j%2?0xf9dfaa:paint;
   B(u,2.49,v+.64,.243,.07,1.22,col,0,0,-.18);
   B(u,2.211,v+1.23,.241,.205,.083,col,0,0);
  }
  for(const s of [-1,1])B(s*1.25,0,v+1.19,.1,2.42,.1,timber);
 }
 const mesh=b.flush(scene);mesh.position.set(x,floor(x,z),z);mesh.rotation.y=q.yaw;
 mesh.userData.house={i,region,x,z,doorWidth,doorHeight};
 return mesh;
}
export function millWheel(scene,house){
 const root=new T.Group();scene.add(root);root.position.copy(house.position);root.rotation.y=house.rotation.y;
 const wheel=new T.Group();root.add(wheel);wheel.name='MillWheel269';
 wheel.position.set(2.79,.65,0);
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const b=batch(m);
 const rod=(a,c,r,col)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...c),dir=B.clone().sub(A);
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize());
  const g=new T.BoxGeometry(r,dir.length()+.045,r);g.applyQuaternion(q);g.translate(...A.lerp(B,.5).toArray());
  const k=b.dot(...g.attributes.position.array.slice(0,3),col);
  for(let i=3;i<g.attributes.position.array.length;i+=3)b.dot(...g.attributes.position.array.slice(i,i+3),col);
  for(const n of g.index.array)b.ids.push(k+n);g.dispose();
 };
 rod([-1.01,0,0],[.62,0,0],.31,timber);
 for(let j=0;j<16;j++){
  const p=(s,k,r=1.61)=>[s,r*cos(k*PI/8),r*sin(k*PI/8)];
  for(const s of [-.36,.36]){
   rod(p(s,j),p(s,j+1),.141,timber);
   if(j%2===0)rod([s,0,0],p(s,j),.105,oak);
  }
  rod(p(-.46,j,1.64),p(.46,j,1.64),.23,j%2?oak:0xb97844);
 }
 b.flush(wheel).castShadow=false;
 return (t)=>{root.visible=house.visible;wheel.rotation.x=-t*.455};
}
