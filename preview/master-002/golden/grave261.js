import * as T from '../foundation/vendor/three.module.min.js';
import {world} from './world255.js';
import {floor} from './terrain255.js';
import {cemetery} from './cemetery255.js';
import {masonry} from './dracula260.js';
const {sin,cos,PI}=Math;
const [X,Z]=world(189,-116);
export const plots=[[-2.35,.2],[-3.4,4],[2.45,1.3],[3.3,4.6]].map(([x,z],i)=>({id:'undead-'+i,x:x+X,z:z+Z,side:Math.sign(x),i}));
export function oldGraveyard(scene){
 const site=new T.Group(),root=new T.Group();site.name='OldGraveyard261';
 scene.add(site);
 scene.userData.graveyardClearing=(x,z)=>Math.abs(x-X)<9&&z>Z-8&&z<Z+23;
 scene.userData.graveyardPath=(x,z)=>Math.abs(x-X)<1.32&&z>Z-1&&z<Z+13;site.add(root);root.position.set(X,0,Z);
 let seed=127;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {block:b,round:r,strut:l,rock,shape,arch,finish}=masonry(root,rnd);
 const ground=(x,z)=>floor(X+x,Z+z);
 const stone=0x87909b,light=0xb3b6b5,slate=0x525671,iron=0x292538,dark=0x16172b,flame=0xffb252,moss=0x64815b;
 function orb(x,y,z,w,h,d,c,k=0){shape(rock,x,y,z,w,h,d,c,k)}
 function cross(x,y,z,size,c){
  b(x,y,z,.19*size,size*1.25,.18*size,c);
  b(x,y+.76*size,z,.86*size,.19*size,.19*size,c);
  orb(x,y+.86*size,z+.105*size,.125*size,.125*size,.055*size,slate);
 }
 function candle(x,y,z,s=1){
  r(x,y,z,.088*s,.25*s,.078*s,0xf5ddb7,0,6);orb(x,y+.34*s,z,.072*s,.13*s,.072*s,flame,3);
 }
 function ivy(x,y,z,n){
  for(let i=0;i<n;i++){
   const u=x+sin(i)*.089;
   orb(u,y-.13*i,z,.14,.165,.09,[moss,0x405e56,0x78914d][i%3]);
  }
 }
 // The path meets the eastern trail at local (189,-103.22).
 for(let i=0;i<24;i++){
  const z=-.08+i*.56;
  for(let j=-1;j<=1;j++){
   const x=.35*sin(z*.62)+j*.55+(rnd()-.5)*.11;
   r(x,ground(x,z)-.12,z,.31,.16+rnd()*.035,.295,[stone,slate,0x9b9792][i%3],0,6);
  }
 }
 // Crypt. Stone ribs and stepped gable frame a recessed luminous iron gate.
 const y=ground(0,-.8)+.68;
 for(let i=0;i<5;i++)b(0,y-1,-.28-i*.32,3.8-i*.11,.34+.165*i,.4,stone,1);
 b(0,y-1.6,-3.61,4.6,1.64,4,slate,1);
 b(0,y,-3.64,4.08,3.32,3.56,stone,1);
 for(let i=0;i<12;i++){
  const w=4.75-i*.375;
  b(0,y+3.26+i*.18,-3.67,w,.21,4.14,slate,2);
  b(0,y+3.26+i*.18,-1.59,w,.19,.28,light);
  if(i<10)b(0,y+3.22+i*.18,-1.45,w-.53,.19,.08,stone,1);
 }
 cross(0,y+5.4,-1.6,1.1,light);
 arch(0,y,-1.78,2.95,3.96,light,0);arch(0,y,-1.73,2.54,3.75,slate,0);
 arch(0,y,-1.68,2.2,3.52,dark,0);arch(0,y+.04,-1.63,1.88,3.21,0x387685,3);
 for(let i=-4;i<=4;i++)r(i*.2,y,-1.57,.045,3.14-.16*Math.abs(i),.04,iron,0,5);
 for(let i=0;i<3;i++)b(0,y+.34+i*.86,-1.5,2,.095,.08,iron);
 orb(0,y+4.24,-1.32,.53,.52,.19,light);
 b(0,y+3.84,-1.22,.55,.31,.12,light);
 for(const s of [-1,1]){
  orb(s*.19,y+4.26,-1.13,.14,.16,.07,dark);
  const x=s*1.77;
  b(x,y,-1.75,.58,3.45,.65,slate,1);
  for(const h of [0,.28,2.86,3.21])b(x,y+h,-1.75,.78,.22,.85,light);
  r(x,y+3.43,-1.75,.36,.77,.04,slate,0,5);
  ivy(x+.14,y+3.21,-1.25,s===1?10:17);
  for(let j=0;j<3;j++)candle(s*(1.12+.18*j),y,-1.25,1.4-j*.28);
 }
 // Uneven headstones, slabs, obelisks and effigies.
 function monument(x,z,i){
  const h=ground(x,z),c=[stone,light,0x727888,0xaba9a4][i%4];
  b(x,h-.23,z,1.03,.31,1.57,slate,1);
  const a=ground(x,z-.78);
  b(x,a-.1,z-.78,1.02,.37,.45,c);
  switch(i%5){
   case 0: cross(x,a+.22,z-.78,1.2,c);break;
   case 1: arch(x,a+.24,z-.79,.93,1.26,c,0);arch(x,a+.34,z-.75,.7,.98,slate,0);cross(x,a+.44,z-.71,.6,light);break;
   case 2: r(x,a+.24,z-.78,.49,1.48,.21,c,1,4);r(x,a+1.72,z-.78,.24,.41,0,light,0,4);break;
   case 3: l([x,a+.15,z-.76],[x+.26,a+1.32,z-.76],.44,c,.43);orb(x+.26,a+1.3,z-.76,.44,.38,.42,c);break;
   case 4:b(x,h+.07,z,1.08,.54,1.74,stone,1);b(x,h+.61,z,1.18,.16,1.84,c);cross(x,a+.65,z-.77,.74,slate);break;
  }
  for(let j=0;j<5;j++)orb(x-.49,h+.07,z-.68+j*.27,.17,.13,.24,j%2?moss:0x435f52);
  if(i%2)candle(x+.34,h+.09,z+.37);
 }
 plots.forEach((g,i)=>monument(g.x-X,g.z-Z,i));
 [[-5.7,1.8],[-1.85,2.45],[5.45,-1.2],[5.65,3.45],[-5.7,-3.6],[2.05,-4.95],[-5.6,5.55]].forEach(([x,z],i)=>monument(x,z,i+4));
 // A winged sentinel on the western rise.
 const ax=-4.15,az=-1.52,ay=ground(ax,az);
 b(ax,ay-.34,az,1.4,1.09,1.35,slate,1);b(ax,ay+.75,az,1.54,.21,1.54,light);
 r(ax,ay+.96,az,.53,1.61,.26,light,0,8);orb(ax,ay+2.86,az,.3,.38,.3,light);
 for(const s of [-1,1]){
  l([ax+s*.31,ay+2.4,az],[ax,ay+2,az+.46],.155,stone,.09);
  for(let j=0;j<5;j++)l([ax+s*.28,ay+1.62+j*.11,az-.18],[ax+s*(1.15+j*.06),ay+1.94+j*.38,az-.34],.21,light,.03);
 }
 // Crooked trees behind the enclosure.
 for(const [x,z] of [[-6,-1],[5,-4],[3.74,-6.8],[-5,-6.8]]){
  const h=ground(x,z),s=Math.sign(x),bark=0x382d40;
  l([x,h-.3,z],[x+s*.52,h+2.6,z],.54,bark,.31);
  for(let j=0;j<5;j++){
   const p=[x+s*.48,h+2.3,z],q=[x+1.5*cos(j*2),h+3+j*.45,z+sin(j*2)],t=[q[0]+cos(j),q[1]+.27,q[2]+.38];
   l(p,q,.24,bark,.14);l(q,t,.15,bark,.095);
   l(t,[t[0]+.31,t[1]+1,t[2]],.1,bark,.01);l(q,[q[0]-.24,q[1]+.82,q[2]-.16],.105,bark,.02);
  }
 }
 for(const s of [-1,1]){
  const points=[[1.58,7],[4.4,6.83],[6.9,6],[7,3],[7,0],[7,-3],[7,-6]];
  let last;
  for(const [u,z] of points){
   const x=u*s,h=ground(x,z),big=!last,H=big?1.87:1.04;
   b(x,h-.24,z,.54,H+.24,.54,slate,1);b(x,h+H,z,.68,.18,.68,light);
   if(big){
    r(x,h+H+.19,z,.175,.42,.23,flame,3,6);r(x,h+H+.61,z,.35,.29,.03,iron,0,6);
    for(const i of [-1,1])b(x+.15*i,h+H+.19,z+.13,.036,.42,.04,iron);
   }
   if(last){
    const [a,k,d]=last;
    for(const v of [.37,.86])l([a,k+v,d],[x,h+v,z],.05,iron);
    for(let i=1;i<10;i++){
     const t=i/10,X=a+(x-a)*t,Y=k+(h-k)*t,Z=d+(z-d)*t;
     r(X,Y-.07,Z,.033,1.12,.033,iron,0,4);r(X,Y+1.05,Z,.084,.19,.001,iron,0,4);
    }
   }last=[x,h,z];
  }
 }
 finish();
 const actors=cemetery(site,plots,[X,Z]);
 const haze=new T.Group();root.add(haze);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'white');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 const map=new T.CanvasTexture(canvas);
 const sprites=[0x92b7ff,0x68faff,0xff9632].map(color=>new T.SpriteMaterial({map,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 const lights=Array.from({length:20},(_,i)=>{
  const m=new T.Sprite(sprites[i<10?0:i<18?1:2]);haze.add(m);
  if(i<10)m.scale.set(8,1.15,1);else if(i<18)m.scale.setScalar(.58);else m.scale.setScalar(2.4);
  return m;
 });
 function tick(s,eye){
  const stats=actors(s,eye);site.visible=stats.visible;
  const f=s.dayFraction,t=s.time;
  haze.visible=site.visible&&f>.53&&f<.96;
  if(haze.visible){
   const fade=Math.min(1,(f-.53)*19,(.96-f)*18);
   sprites.forEach((v,i)=>v.opacity=fade*[.21,.97,.55][i]);
   lights.forEach((m,i)=>{
    const x=i<18?sin(i*32+t*.23)*5.5:(i===18?-1.58:1.58),z=i<18?-3+i%10:7;
    m.position.set(x,ground(x,z)+(i<10?.46:i<18?1.22+.58*sin(t+i):2.25),z);
   });
  }
  return {...stats,graves:11};
 }
 tick.dispose=()=>{
  const resources=new Set([map]);site.traverse(o=>{if(o.geometry&&!o.isSprite)resources.add(o.geometry);if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}});
  for(const o of resources)o.dispose();site.removeFromParent();delete scene.userData.graveyardClearing;delete scene.userData.graveyardPath;
 };
 return tick;
}
