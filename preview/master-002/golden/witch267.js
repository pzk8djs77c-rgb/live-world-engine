import * as T from '../foundation/vendor/three.module.min.js';
import {floor} from './terrain255.js';
import {masonry} from './dracula260.js';
const {sin,cos,PI}=Math;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const position=t=>{
 const phase=(t-45)*PI/5,u=ease((t-34)/3)*ease((57-t)/3);
 return [.61+u*(3.25*sin(phase)-.61),u*(3.3-.91*cos(phase)+.28*sin(phase*2)),2.94+u*(1.85+1.46*cos(phase)),u];
};
export function flight(a,t){
 if(t<=32||t>=59||a.stage==='trade')return a;
 const [x,y,z,u]=position(t),mix=ease((t-32)/2)*ease((59-t)/2);
 const prev=position(t-.03),next=position(t+.03);
 const yaw=Math.atan2(next[0]-prev[0],next[2]-prev[2]);
 const turn=yaw-a.yaw;
 const ride=ease((t-33.3)/1.2)*ease((57.7-t)/1.2);
 return {...a,x:a.x+(16+x-a.x)*mix,z:a.z+(z-87-a.z)*mix,
  yaw:a.yaw+Math.atan2(sin(turn),cos(turn))*ease(u*5),
  stage:ride?'flight':'walk',activity:ride?'fly':'walk',item:ride?'broom':a.item,
  flightTime:t,altitude:y,ride,bank:u*(.19+.09*sin(t)),pitch:Math.atan((next[1]-prev[1])*9)*.58};
}
function batchAt(parent){
 let seed=267;
 return masonry(parent,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
}
export function equip(scene,root,model){
 const broom=new T.Group();broom.name='WitchBroom';root.add(broom);
 const {strut,shape,rock,finish}=batchAt(broom);
 strut([0,0,-.96],[0,.12,.87],.048,0x864523,.036);
 strut([0,.12,.87],[0,.21,1.08],.036,0xcb8848,.049);
 shape(rock,0,.225,1.1,.07,.095,.07,0xffbc68,3);
 for(let i=0;i<19;i++){
  const a=i*2.4,r=.14+.127*sin(i*1.73);
  const mid=[.7*r*sin(a),.7*r*cos(a),-1.09];
  strut([0,.012,-.69],mid,.045,[0xbd7a32,0xd3984f,0x824529][i%3],.056);
  strut(mid,[r*sin(a),r*cos(a)+.11,-1.47-.16*sin(4*i)],.056,i%2?0xa05e29:0xde9d49,.013);
 }
 for(const z of [-.78,-.87])strut([0,0,z],[0,0,z-.055],.123,0x602538,.137);
 finish();
 const dust=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffca74}),32);
 dust.name='BroomTrail';scene.add(dust);dust.frustumCulled=false;
 const point=new T.Object3D(),hips=model.getObjectByName('hips'),chains=[];
 for(const sign of [-1,1]){
  const side=sign<0?'r':'l';
  for(const [joint,end,dx,dy,dz] of [
   ['upperleg','lowerleg',.42,-.45,.89],['lowerleg','foot',.06,-.93,-.46],
   ['upperarm','lowerarm',.24,-.88,.45],['lowerarm','hand',-.65,-.46,.86]
  ]){
   const b=model.getObjectByName(joint+side),tip=model.getObjectByName(end+side);
   if(b&&tip)chains.push({b,tip,dir:new T.Vector3(sign*dx,dy,dz).normalize(),original:b.quaternion.clone()});
  }
 }
 const origin=new T.Vector3(),v=new T.Vector3(),to=new T.Vector3(),q=new T.Quaternion(),parent=new T.Quaternion();
 let posing=false;
 return {
  reset(){
   broom.visible=dust.visible=false;
   if(posing)for(const c of chains)c.b.quaternion.copy(c.original);
   posing=false;
  },
  pose(a,t){
   if(!a.ride)return;
   posing=broom.visible=true;
   root.rotation.order='YXZ';root.rotation.z=-a.bank;root.rotation.x=.22*a.ride-a.pitch;
   root.updateMatrixWorld(true);
   for(const {b,tip,dir,original} of chains){
    original.copy(b.quaternion);
    tip.getWorldPosition(v).sub(b.getWorldPosition(origin)).normalize();
    to.copy(dir).applyQuaternion(root.quaternion);
    b.parent.getWorldQuaternion(parent).invert();
    q.setFromUnitVectors(v.applyQuaternion(parent),to.applyQuaternion(parent));
    b.quaternion.premultiply(q).slerp(original,1-a.ride);
   }
   if(hips)root.worldToLocal(hips.getWorldPosition(broom.position));else broom.position.set(0,.35,0);
   broom.position.y-=.088;broom.rotation.x=-.25*a.ride;
   broom.scale.setScalar(ease(a.ride*2));
   dust.visible=a.altitude>.3;
   if(!dust.visible)return;
   for(let j=0;j<32;j++){
    const age=(j*.618+t*1.17)%1,at=t-age*.85;
    const [x,h,z]=position(at),[px,,pz]=position(at-.05);
    const angle=Math.atan2(x-px,z-pz);
    point.position.set(x-1.3*sin(angle)+.23*age*sin(j*9),floor(x,z)+h+.62-age*.57+.17*sin(j),z-1.3*cos(angle)+.24*age*cos(j));
    point.scale.setScalar((1-age)*.046*ease(h));point.updateMatrix();dust.setMatrixAt(j,point.matrix);
   }
   dust.instanceMatrix.needsUpdate=true;
  }
 };
}
export function apothecary(scene){
 const group=new T.Group();scene.add(group);group.name='Apothecary';
 const {block,round,shape,rock,strut,finish}=batchAt(group);
 group.position.set(2.82,floor(2.82,2.77),2.77);
 const wood=0x663528;
 for(const s of [-1,1])block(s*.66,-.16,0,.088,2.22,.11,wood);
 for(const y of [.53,1.05,1.97])block(0,y,0,1.53,.08,.42,wood);
 for(let i=0;i<8;i++){
  const x=-.47+i%4*.31,y=i<4?.61:1.13,h=.098+.046*cos(i*4);
  round(x,y,0,.105,h,.132,0x393049);
  round(x,y+h,0,.127,.104,.051,[0x45b594,0xbb528f,0xf79837][i%3],3,7);
  round(x,y+h+.104,0,.047,.094,.052,0xb67e54);
 }
 for(let i=-2;i<=2;i++){
  const x=i*.28;
  strut([x,2,.21],[x,1.78,.21],.014,0xb58855);
  for(let k=-1;k<=1;k++)shape(rock,x+k*.061,1.7+.05*cos(i),.22,.059,.165,.062,k?0x708045:0xb184bc);
 }
 for(let i=0;i<15;i++){
  const x=(i%2?1:-1)*(1.96+.54*sin(i*7)),z=4.22+.61*cos(i*4),h=.14+.09*cos(i);
  const u=x-group.position.x,y=floor(x,z)-group.position.y,v=z-group.position.z;
  round(u,y-.04,v,.045,h+.04,.033,0xeee2ca);
  round(u,y+h,v,h*.78,.092,.04,i%3?0xb64935:0xef9938,0,7);
  for(let j=0;j<3;j++)shape(rock,u+.34*h*sin(2*j),y+h+.067,v+.34*h*cos(2*j),.025,.018,.025,0xffedcc);
 }
 finish();return group;
}
