// C2: bounded cemetery life on the existing estate site. No economy/save writes.
// Original eight estate markers are untouched; four new grave plots sit beyond them.
import * as T from '../foundation/vendor/three.module.min.js';
import {manor,secretTrails} from '../foundation/geography243.js';
import {world} from './world255.js';
import {floor} from './terrain255.js';
import {noise} from './village255.js';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x));
export const gravePlots=[[-5.7,3.8],[-5.7,7.3],[5.7,3.8],[5.7,7.3]].map(([x,z],i)=>{
 const origin=world(...manor);
 return {id:'undead-'+i,x:origin[0]+x,z:origin[1]+z,side:Math.sign(x),i};
});
export function cemeteryState(day,f,plots=gravePlots){
 return plots.map(g=>{
  const seed=noise(g.i+913,day),active=seed>.27||g.i===day%plots.length;
  const rise=.575+.035*noise(g.i,day+13),leave=rise+.038;
  const back=.89+.023*noise(g.i,day+42),end=back+.042;
  let stage='buried',height=0,x=g.x,z=g.z,yaw=0,stride=0;
  if(active&&f>=rise&&f<end){
   if(f<leave){stage='rise';height=ease((f-rise)/(leave-rise));}
   else if(f<back){
    stage='wander';height=1;
    // Out-and-back closed loop within its own plot; no approach to manor door.
    const u=(f-leave)/(back-leave),a=u*Math.PI*2;
    x+=g.side*.73*(1-Math.cos(a));z+=.75*Math.sin(a);
    yaw=Math.atan2(g.side*.73*Math.sin(a),.75*Math.cos(a));stride=u*12;
   }else{stage='retreat';height=1-ease((f-back)/(end-back))}
  }
  return {...g,x,z,yaw,height,stage,stride,active};
 });
}
// Restore the legacy estate night patrol, with a continuous round trip.
// Alternate nights use the old secret trail instead of a new teleport.
export function vampireState(day,f){
 const visit=day%3===2;
 const path=visit?[[manor[0],manor[1]+2],[manor[0],manor[1]+4],...secretTrails[1].slice(-4).reverse()]:[[manor[0],manor[1]+2],[manor[0],manor[1]+4],[manor[0]+1.65,manor[1]+5],[manor[0]+1.65,manor[1]+6.2]];
 // Keep patrol local until the secret trail collision/door test is accepted.
 const points=visit?path.slice(0,3):path;
 const active=f>=.57&&f<.96,u=clamp((f-.57)/.39),v=(u<=.5?u*2:(1-u)*2)*(points.length-1);
 const i=Math.min(points.length-2,Math.floor(v)),t=v-i,a=points[i],b=points[i+1];
 const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,projected=world(x,z);
 const A=world(...a),B=world(...b),yaw=Math.atan2(B[0]-A[0],B[1]-A[1])+(u>.5?Math.PI:0);
 return {id:'vampire',name:'Хранитель усадьбы',x,z,projected,yaw,inside:!active,stage:active?'patrol':'home',activity:active?'walk':'home'};
}
export function cemetery(scene,plots=gravePlots,origin=world(...manor)){
 const group=new T.Group();scene.add(group);
 const palette=[0x747c70,0x89908a,0x4d5650,0x64584d,0x39464d];
 const stone=new T.MeshLambertMaterial({color:palette[0]}),edge=new T.MeshLambertMaterial({color:palette[1]}),earth=new T.MeshLambertMaterial({color:palette[3]}),dark=new T.MeshLambertMaterial({color:palette[2]});
 const box=new T.BoxGeometry(1,1,1),sphere=new T.IcosahedronGeometry(1,1);
 function part(parent,material,x,y,z,w,h,d,geometry=box){
  const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
 }
 const graves=plots.map(g=>{
  const y=floor(g.x,g.z),base=new T.Group();base.position.set(g.x,y,g.z);group.add(base);
  if(plots===gravePlots){
  part(base,earth,0,.035,0,.96,.08,1.56);
  for(const sign of [-1,1])part(base,stone,sign*.49,.10,0,.12,.19,1.66);
  part(base,stone,0,.12,-.78,1.05,.23,.17);
  part(base,stone,0,.55,-.84,.62,.94,.18);
  part(base,edge,0,1.06,-.84,.69,.15,.23);
  part(base,dark,0,.71,-.737,.33,.31,.035);
  part(base,edge,0,.75,-.71,.075,.27,.04);part(base,edge,0,.78,-.71,.21,.067,.04);
  }
  const lid=part(base,earth,0,.096,0,.76,.08,1.37);
  const actor=new T.Group();group.add(actor);
  const skin=new T.MeshLambertMaterial({color:[0x82916d,0x9ca08a,0x6f8d7e,0x858f77][g.i]});
  const cloth=new T.MeshLambertMaterial({color:[0x665c4a,0x424e61,0x6d5059,0x53624f][g.i]});
  const pants=new T.MeshLambertMaterial({color:0x393d43});
  const eyes=new T.MeshBasicMaterial({color:0xd9e9a1});
  part(actor,cloth,0,.82,0,.39,.5,.25);
  part(actor,cloth,0,.54,0,.40,.12,.29);
  part(actor,skin,0,1.24,0,.25,.28,.24,sphere);
  part(actor,skin,0,1.085,.025,.13,.14,.13);
  for(const side of [-1,1])part(actor,eyes,side*.075,1.26,.205,.048,.036,.03);
  const arms=[],legs=[];
  for(const side of [-1,1]){
   const arm=new T.Group();arm.position.set(side*.24,.98,0);actor.add(arm);arms.push(arm);
   part(arm,cloth,0,-.12,0,.145,.27,.15);
   part(arm,skin,0,-.32,0,.105,.23,.12);
   part(arm,skin,0,-.45,.025,.115,.11,.14);
   const leg=new T.Group();leg.position.set(side*.11,.53,0);actor.add(leg);legs.push(leg);
   part(leg,pants,0,-.19,0,.16,.41,.19);
   part(leg,dark,0,-.43,.055,.17,.13,.28);
  }
  actor.visible=false;return {g,base,lid,actor,arms,legs};
 });
 // A few uneven perimeter posts, leave the original central approach open.
 if(plots===gravePlots)for(const side of [-1,1])for(let i=0;i<6;i++){
  const x=origin[0]+side*8.15,z=origin[1]+1.8+i*1.52;
  part(group,stone,x,floor(x,z)+.33,z,.27,.66,.29);
  part(group,edge,x,floor(x,z)+.72,z,.38,.16,.39);
 }
 return (s,eye)=>{
  const states=cemeteryState(s.day,s.dayFraction,plots),near=Math.hypot(eye.position.x-origin[0],eye.position.z-origin[1])<65;
  group.visible=near;
  for(const [i,p] of states.entries()){
   const q=graves[i];q.actor.visible=near&&p.height>.005;
   q.lid.position.y=.096+p.height*.055;
   if(!q.actor.visible)continue;
   q.actor.position.set(p.x,floor(p.x,p.z)-(1-p.height)*1.45,p.z);
   q.actor.rotation.y=p.yaw;
   const wave=Math.sin(p.stride*Math.PI),moving=p.stage==='wander'?1:0;
   q.actor.rotation.z=.035*wave*moving;
   q.arms.forEach((a,j)=>{a.rotation.x=-1.05-.23*Math.sin(p.stride*2+j)*moving;a.rotation.z=(j?1:-1)*.12});
   q.legs.forEach((a,j)=>a.rotation.x=.25*wave*(j?1:-1)*moving);
  }
  return {visible:near,graves:graves.length,active:states.filter(p=>p.stage!=='buried').length,actors:states};
 };
}
