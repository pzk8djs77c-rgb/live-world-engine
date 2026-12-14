import * as T from '../vendor/three.module.min.js';
import {brush,wood,oak,cream,gold,iron} from '../valley170/brush.js';
import {fire,seats,clamp} from './life.js';
const {sin,cos,PI}=Math,turn=PI*2;
export function court(root,paint,floor,region){
 const group=new T.Group();root.add(group);
 const b=brush(group,paint),[x,z]=fire,y=floor(x,z),sy=floor(.34,6.59);
 // A curved ring of stones, crossed birch logs and carved bench.
 b.put('drum',0x513129,x,y+.04,z,.425,.078,.418);
 for(let i=0;i<13;i++){
   const a=turn*i/13;
   b.put('rock',i%2?0xa18673:0x826764,x+.365*sin(a),y+.116,z+.365*cos(a),.145,.124,.12,0,[.1,a,.14]);
 }
 for(const i of [-1,1]){
   b.put('log',wood,x,y+.205,z,.072,.6,.072,0,[1.34,.83*i,0]);
   b.put('box',wood,.34+.52*i,sy+.15,6.59,.1,.31,.29);
   b.put('box',wood,.34+.52*i,sy+.29,6.45,.09,.58,.075);
 }
 b.put('box',oak,.34,sy+.26,6.59,1.34,.085,.31);
 b.put('box',0xad552e,.34,sy+.482,6.45,1.28,.162,.065);
 for(const side of [-1,1]){
   const u=side*2.15,v=5.96,h=floor(u,v);
   b.put('log',wood,u,h+.955,v,.052,2.01,.052);
   b.put('box',oak,u,h+1.79,v,.55,.061,.071);
   b.put('spire',gold,u,h+2.01,v,.118,.24,.118);
   for(const dx of [-.21,.21]){
     b.put('box',iron,u+dx,h+1.71,v,.019,.19,.019);
     b.put('spire',iron,u+dx,h+1.62,v,.132,.125,.132);
     b.put('drum',gold,u+dx,h+1.481,v,.075,.175,.075,4);
     b.put('drum',iron,u+dx,h+1.38,v,.091,.045,.091);
   }
 }
 const cord=t=>[4.3*t-2.15,sy+1.89-.45*sin(t*PI),5.96+.07*sin(PI*t)];
 for(let j=0;j<20;j++){
   const a=cord(j/20),c=cord((j+1)/20);
   b.beam(a,c,.013,wood);
   if(j>0&&j<19)b.tri(a,c,[(a[0]+c[0])/2,c[1]-.21,c[2]], [0xf84433,0xffcf48,0x269ea0,0xffecb2][j%4],7,1);
 }
 b.finish();
 const flames=new T.Group();group.add(flames);
 const f=brush(flames,paint);
 for(let j=0;j<8;j++){
   const a=j*2.4;
   f.put('spire',j%3?0xff6818:0xffd938,.14*sin(a),.116,.13*cos(a),.103,.35+.21*cos(j),.105,4,[.15,a,.25]);
 }
 f.finish();
 const basket=new T.Group();group.add(basket);
 const bb=brush(basket,paint);
 bb.put('flared',0xb85d24,0,0,0,.172,.143,.132);
 for(let i=0;i<3;i++)bb.put('drum',i===2?gold:0x813619,0,.063-.05*i,0,.176-i*.014,.017,.137-i*.011);
 for(let i=0;i<8;i++){
   const a=i*2.4;
   bb.put('rock',i%3?0xe9321f:0xffca26,.108*cos(a),.083+.054*(i%2),.079*sin(a),.062,.056,.055);
 }
 for(let j=0;j<10;j++){
   const pt=i=>[.153*cos(i*PI/10),.063+.19*sin(i*PI/10),0];
   bb.beam(pt(j),pt(j+1),.019,oak);
 }
 bb.finish();
 function update(frame,cast,s,world,dist,refresh){
   group.visible=dist<35;if(!group.visible)return;
   const t=world.time;
   flames.position.set(x,y+.22+.14*s.snow,z);
   flames.scale.y=1+.206*sin(t*12)+.14*sin(t*19);
   flames.rotation.y=t*1.25;
   const e=frame.active.find(e=>e.where==='market');basket.visible=!!e?.item;
   if(!basket.visible)return;
   function grip(q){
     const sitting=q.stage==='sit'||q.stage==='chat';
     return new T.Vector3(q.x+.248*sin(q.yaw),floor(q.x,q.z)+.204*s.snow+(sitting?.37:.448),q.z+.248*cos(q.yaw));
   }
   const table=new T.Vector3(-1.42,floor(-1.42,5.32)+.814+.15*s.snow,5.32);
   if(e.phase==='handover')basket.position.copy(grip(e.poses[0])).lerp(grip(e.poses[1]),e.mix);
   else if(e.owner)basket.position.copy(grip(e.poses[e.members.indexOf(e.owner)]));
   else if(e.phase==='arrive')basket.position.copy(table);
   else basket.visible=false;
 }
 return {update};
}
