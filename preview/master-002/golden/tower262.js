import * as T from '../foundation/vendor/three.module.min.js';
import {world} from './world255.js';
import {floor} from './terrain255.js';
import {masonry} from './dracula260.js';
const {sin,cos,hypot,PI}=Math,turn=2*PI;
const [X,Z]=world(192,141),Y=floor(X,Z);
const brass=0xe6a953,rim=0xffd77b,navy=0x30254d,blue=0x364887,stone=0xb6b0c6,ivory=0xffdfae,ink=0x342044,ice=0x71f5ff,amber=0xffba57;
export function observatory(scene){
 const root=new T.Group();root.name='Observatory262';root.position.set(X,Y,Z);scene.add(root);
 let seed=127;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {round:r,block:b,strut:rod,arch,shape,rock,finish}=masonry(root,rnd);
 const ground=(x,z)=>floor(X+x,Z+z)-Y;
 const torus=(x,y,z,radius,thick,c,k=0)=>{const g=new T.TorusGeometry(radius,thick,6,36);shape(g,x,y,z,1,1,1,c,k);g.dispose()};
 function roof(x,h,z,w,t){
  const rings=[1,.72,.47,.3,.16,.03];
  for(let i=0;i<5;i++){
   const y=h+t*i*i/25;
   r(x,y,z,w*rings[i],t*(2*i+1)/25,w*rings[i+1],i%2?0x4258a0:blue,2,16);
   r(x,y-.04,z,w*rings[i]+.04,.086,w*rings[i],i===0||i===4?brass:navy,0,16);
  }
  r(x,h+t-.28,z,.12,.43,.08,brass);
  shape(rock,x,h+t+.16,z,.15,.22,.15,rim);
 }
 // Octagonal archivist's hall with a projecting gallery.
 r(0,-1.34,0,2.88,2.14,2.7,0x897889,1);
 r(0,.78,0,2.54,6.45,1.98,stone,1);
 for(const [h,w] of [[.66,2.86],[3.92,2.41],[6.76,2.28],[7.08,2.75]]){
  r(0,h,0,w,.23,w,navy);r(0,h+.23,0,w+.03,.07,w,brass);
 }
 for(let i=0;i<12;i++){
  const a=(i+.5)*turn/12,x=sin(a),z=cos(a);
  rod([x*2.08,6.3,z*2.08],[x*2.8,7.27,z*2.8],.12,brass,.19);
  r(2.42*x,7.28,2.42*z,.13,2.15,.12,ink);
  for(const h of [7.4,9.24])r(2.42*x,h,2.42*z,.19,.15,.19,brass);
 }
 r(0,7.29,0,2.87,.16,2.87,navy);
 r(0,7.45,0,2.29,2.03,2.29,amber,3);
 r(0,8.75,0,2.45,.09,2.45,ink);
 r(0,9.44,0,2.48,.28,2.82,navy);
 roof(0,9.75,0,3.38,4.87);
 for(let i=0;i<24;i++){
  const a=i*turn/24;
  shape(rock,sin(a)*3.16,9.55,cos(a)*3.16,.09,i%2?.13:.24,.09,i%2?brass:ice,3);
 }
 // Stair turret and telescope.
 const L=-2.65;
 r(L,-1.37,-.35,1.27,7.15,1.04,stone,1);
 r(L,5.75,-.35,1.23,.38,1.35,navy);
 r(L,6.12,-.35,1.19,1.35,1.19,0x91cfdd,3);
 for(let i=0;i<8;i++)r(L+sin(i*PI/4)*1.21,6.1,-.35+cos(i*PI/4)*1.21,.074,1.5,.07,ink);
 roof(L,7.54,-.35,1.66,3.05);
 function lancet(x,y,z){
  arch(x,y,z,.85,1.68,ink,0);arch(x,y+.12,z+.04,.6,1.39,amber,3);
  b(x,y+.1,z+.1,.055,1.3,.05,ink);b(x,y+.88,z+.1,.66,.07,.07,ink);
  b(x,y-.1,z,.95,.18,.4,ivory);
 }
 lancet(L,3.34,.83);lancet(L,1,1);
 r(2.18,-1.55,-.4,1.59,6.08,1.38,0x98869f,1);
 r(2.18,4.46,-.4,1.79,.31,1.79,brass);
 const dome=new T.SphereGeometry(1.63,16,10,0,turn,0,PI/2);shape(dome,2.18,4.74,-.4,1,1,1,0x359a9c,2);dome.dispose();
 lancet(2.52,2,1.13);
 const lens=t=>[2.43+t*1.77,5.16+t*1.51,-.22+t*1.59];
 rod(lens(0),lens(1),.29,navy,.49);
 for(const t of [.48,.75,.98])rod(lens(t-.04),lens(t+.04),.35+t*.21,brass,.35+t*.21);
 rod(lens(1.02),lens(1.04),.44,ice);
 // Solar dial, door and radial stone steps.
 b(0,.67,2.29,2.65,3.02,1.02,stone,1);
 arch(0,.71,2.84,2.37,3.25,brass,0);arch(0,.73,2.9,2.06,3,navy,0);
 arch(0,.76,2.94,1.7,2.69,0x28505b,0);
 b(0,.78,2.99,.069,2.46,.06,brass);
 for(const s of [-1,1]){
  r(s*1.23,.62,2.82,.19,2.97,.16,ivory);
  shape(rock,s*.19,1.86,3,.104,.104,.104,rim);
  for(let i=0;i<9;i++)shape(rock,s*(1.36+.13*cos(i)),3.66-i*.18,2.9,.18,.22,.13,i%2?0x327761:0x52985b);
 }
 for(let i=0;i<7;i++)b(0,-.8,3.2+i*.34,2.81+.16*i,1.57-i*.142,.44,ivory,1);
 for(let i=0;i<20;i++){
  const x=i*.67,z=5.28+.86*sin(i*.27);
  for(let j=-1;j<2;j++)r(x,ground(x,z+j*.59)-.13,z+j*.59,.4,.19,.38,i%2?0xaf9e95:stone,0,7);
 }
 const disc=new T.CylinderGeometry(1.29,1.29,.34,36);
 shape(disc,0,5.54,2.34,1,1,1,navy,0,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),PI/2));disc.dispose();
 torus(0,5.54,2.51,1.27,.1,brass);torus(0,5.54,2.53,.91,.032,rim,3);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  shape(rock,1.07*sin(a),5.54+1.07*cos(a),2.56,.075,.08,.08,amber,3);
 }
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  rod([0,5.54,2.6],[.79*sin(a),5.54+.79*cos(a),2.6],.135,brass,.01);
 }
 shape(rock,0,5.54,2.68,.35,.35,.14,ice,3);
 // Crystal beds and brass garden lamps.
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const x=s*(2.5+rnd()*2.5),z=s===1&&i===3?8:i*1.6+1,y=ground(x,z);
  if(i===2){
   r(x,y-.16,z,.14,1.39,.075,navy);r(x,y+1.18,z,.21,.45,.26,amber,3,6);r(x,y+1.63,z,.36,.33,.02,blue);
  }else for(let j=-2;j<3;j++){
   const h=.42+rnd()*.92;
   rod([x+j*.16,y-.12,z],[x+j*.34,y+h,z],.145,j%2?0x9656cd:0x469ba8,.13);
   rod([x+j*.34,y+h,z],[x+j*.39,y+h+.32,z],.14,j%2?0xdf99ff:ice,.002);
  }
 }
 finish();
 const sphere=new T.Group();sphere.position.y=16.48;root.add(sphere);
 const shine=new T.MeshBasicMaterial({color:rim}),cyan=new T.MeshBasicMaterial({color:ice});
 const rings=[1.49,1.22,.96].map(w=>{const m=new T.Mesh(new T.TorusGeometry(w,.048,6,54),shine);sphere.add(m);return m});
 const gem=new T.Mesh(new T.OctahedronGeometry(.63),cyan);gem.scale.y=1.48;sphere.add(gem);
 const motes=new T.InstancedMesh(new T.OctahedronGeometry(.092),shine,72),o=new T.Object3D();
 motes.frustumCulled=false;root.add(motes);
 // The whole visible model responds to a tap, including the floating rings.
 let active=false;
 root.userData.place='Башня магов';
 root.userData.stars=()=>{active=!active;root.userData.active=active};
 const clear=scene.userData.graveyardClearing,path=scene.userData.graveyardPath;
 scene.userData.graveyardClearing=(x,z)=>clear(x,z)||(Math.abs(x-X)<8&&z>Z-6&&z<Z+19);
 scene.userData.graveyardPath=(x,z)=>path(x,z)||hypot(x-X,z-Z)<3.8||(x>X-2&&x<X+13&&Math.abs(z-Z-5.5)<1.62);
 return {update(s,eye,focus,pose){
  root.visible=hypot(eye.position.x-X,eye.position.z-Z)<86;
  if(!root.visible)return;
  const lift=Math.max(0,1-hypot(focus.x-X,focus.z-Z)/19)*Math.min(6.7,pose.r*.18);
  if(lift){eye.position.y+=lift;focus.y+=lift;eye.lookAt(focus);eye.updateMatrixWorld()}
  const t=s.time;
  gem.rotation.y=t;gem.position.y=.12*sin(2*t);
  rings.forEach((m,i)=>{m.rotation.set(.5+i*1.1,t*(.32+.14*i)+i,.7*i)});
  motes.count=active?72:15;
  for(let i=0;i<motes.count;i++){
   const u=(i*.618+t*.072)%1,a=u*turn*1.5+i%2*PI+t*.46,w=active?4.6-.84*u:3.58;
   o.position.set(w*sin(a),active?1+14*u:7.32+.45*sin(i+t),w*cos(a));
   o.scale.setScalar((active?1.44:.67)*(.76+.26*cos(i+t*2)));o.scale.y*=1.8;
   o.updateMatrix();motes.setMatrixAt(i,o.matrix);
  }
  motes.instanceMatrix.needsUpdate=true;
 },dispose(){
  scene.userData.graveyardClearing=clear;scene.userData.graveyardPath=path;
  root.removeFromParent();motes.dispose();
  const items=new Set();root.traverse(m=>{if(m.isMesh){items.add(m.geometry);items.add(m.material);if(m.material.map)items.add(m.material.map)}});
  for(const item of items)item.dispose();
 }};
}
