import * as T from '../foundation/vendor/three.module.min.js';
import {world} from './world255.js';
import {floor} from './terrain255.js';
import {masonry} from './dracula260.js';
const {sin,cos,hypot,PI}=Math,turn=PI*2;
const [X,Z]=world(23,-34),Y=floor(X,Z);
const ground=(x,z)=>floor(X+x,Z+z)-Y;
const slate=0x456169,deep=0x254652,stone=0x8eaaa0,ivory=0xdfcca1,gold=0xdba557,glint=0xffe6a1,cyan=0x73ffe6;
export function spring(scene,root,read,pause,picker){
 const site=new T.Group();site.position.set(X,Y,Z);site.name='MoonSpring';scene.add(site);
 const previous=scene.userData.graveyardClearing;
 scene.userData.graveyardClearing=(x,z)=>previous?.(x,z)||hypot(x-X,z-Z)<5.3;
 let seed=266;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {shape,rock,strut:l,round:r,finish}=masonry(site,random);
 const stoneTip=new T.OctahedronGeometry(1),globe=new T.IcosahedronGeometry(1,1);
 function jewel(x,y,z,w,h,c=cyan){shape(stoneTip,x,y,z,w,h,w*.66,c,3)}
 function boulder(x,y,z,w,h,d,c){shape(rock,x,y,z,w,h,d,c)}
 function circle(x,y,z,w,f,c,flat=false,k=0){
  const g=new T.TorusGeometry(w,f,7,52);
  shape(g,x,y,z,1,1,1,c,k,flat?new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),PI/2):null);g.dispose();
 }
 function ivy(x,y,z,count){
  for(let j=0;j<count;j++){
   const a=x+.11*sin(j*.7),h=y-.147*j;
   if(j)l([x+.11*sin((j-1)*.7),h+.15,z],[a,h,z],.026,0x405636);
   boulder(a+.082*(j%2?1:-1),h,z,.135,.194,.095,[0x417451,0x568040,0x8aa549][j%3]);
   if(j%5===1)jewel(a,h-.09,z+.12,.049,.091,glint)
  }
 }
 // Split stone halo, centred on the water. Each block has its own bevel.
 const origin=3.12;
 for(let j=-9;j<=9;j++){
  const a=j*.239,x=2.44*sin(a),h=origin+2.44*cos(a);
  const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-a);
  const g=new T.BoxGeometry(.535,j===0?1.03:.78,.78);
  shape(g,x,h,-.97,1,1,1,[stone,slate,0x72918a][Math.abs(j)%3],1,q);g.dispose();
  const point=(u,v)=>[x+u*cos(a)+v*sin(a),h-u*sin(a)+v*cos(a),-.56];
  l(point(0,-.214),point(0,.204),.032,gold);
  for(const s of [-1,1])l(point(0,j%2?.13:-.11),point(.137*s,j%2?-.01:.042),.028,ivory);
  if(j%3===0)jewel(x,h,-.53,.094,.152);
 }
 circle(0,origin,-.97,2.045,.056,gold);
 circle(0,origin,-.98,2.839,.063,deep);
 circle(0,origin,-.975,1.96,.018,cyan,false,3);
 for(const s of [-1,1]){
  const x=s*2.08;
  r(x,-1,-.97,.77,2.88,.56,slate,1,8);
  r(x,1.76,-.97,.72,.16,.71,ivory,0,8);
  for(let i=0;i<5;i++)ivy(s*(1.59+i*.197),4.97-i*.23,-.49,4+Math.floor(random()*10));
  for(let i=0;i<13;i++){
   const u=s*(2.14+random()*1.25),z=random()*3-1.94,y=ground(u,z);
   boulder(u,y+.08,z,.4,.32,.5,i%2?slate:stone);boulder(u,y+.31,z,.29,.145,.32,i%3?0x64834d:0x315e51);
  }
  for(const [u,z] of [[3.09,1.46],[2.28,2.33]]){
   const h=ground(s*u,z);
   r(s*u,h-.24,z,.326,.99,.213,deep,1,6);r(s*u,h+.74,z,.354,.17,.312,gold,0,6);
   jewel(s*u,h+1.23,z,.205,.44,glint);
   for(let j=0;j<4;j++)l([s*u,h+.81,z],[s*u+.29*sin(j*PI/2),h+1.32,z+.29*cos(j*PI/2)],.062,slate,.027);
  }
 }
 // Basin, fluted lip, spring water and lily leaves.
 for(const [h,w,d,c] of [[-1.05,2.14,1.16,slate],[.11,2,.19,stone],[.3,1.81,.26,deep],[.56,1.93,.11,gold],[.67,1.99,.18,stone]])r(0,h,0,w,d,w,c,1,32);
 r(0,.85,0,1.77,.035,1.77,0x22b4b1,3,44);circle(0,.866,0,1.8,.044,ivory,true);
 for(let i=0;i<18;i++){
  const a=i*turn/18;
  jewel(sin(a)*1.84,.414,cos(a)*1.84,.075,.132);
  if(i%3===1){
   const x=1.38*sin(a),z=1.38*cos(a);
   boulder(x,.89,z,.31,.043,.24,0x44875c);
   for(let j=0;j<6;j++)shape(globe,x+.104*sin(j),.959,z+.104*cos(j),.09,.093,.092,0xffcfda);
   jewel(x,1.039,z,.065,.09,glint);
  }
 }
 // A crescent cradles the suspended source.
 for(let i=0;i<30;i++){
  const p=j=>{const a=-.8+j*(PI+1.6)/30;return [-.83*cos(a-PI/2),3.37-.83*sin(a-PI/2),-.45]};
  const w=j=>.014+.153*sin(j*PI/30);
  l(p(i),p(i+1),w(i),gold,w(i+1));
 }
 finish();stoneTip.dispose();globe.dispose();
 const aqua=new T.MeshBasicMaterial({color:cyan}),shine=new T.MeshBasicMaterial({color:glint});
 function mesh(parent,g,m,x=0,y=0,z=0){
  const o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o;
 }
 const source=mesh(site,new T.OctahedronGeometry(.42),aqua,0,3,-.03);
 source.scale.y=1.7;
 const ripples=[0,1,2].map(()=>{const o=mesh(site,new T.TorusGeometry(1,.018,5,50),aqua,0,.9,0);o.rotation.x=PI/2;return o});
 const rocks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:slate,flatShading:true}),8);
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),shine,100);
 const obj=new T.Object3D();
 for(const m of [rocks,sparks]){site.add(m);m.frustumCulled=false}
 // A woodland spirit with individually jointed legs and a branching crown.
 const deer=new T.Group();deer.name='ForestSpirit';site.add(deer);
 const pearl=new T.MeshBasicMaterial({color:0xb6fff1}),jade=new T.MeshBasicMaterial({color:0x47cbbd});
 const sphere=new T.IcosahedronGeometry(1,1),stick=new T.CylinderGeometry(.61,1,1,6);
 function ell(parent,m,x,y,z,w,h,d){const o=mesh(parent,sphere,m,x,y,z);o.scale.set(w,h,d);return o}
 function limb(parent,m,a,b,w){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);
  const o=mesh(parent,stick,m);o.position.lerpVectors(A,B,.5);o.scale.set(w,v.length(),w);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
 }
 const body=new T.Group();deer.add(body);
 ell(body,pearl,0,.88,0,.28,.34,.62);
 ell(body,jade,0,.85,-.16,.286,.22,.46);
 ell(body,pearl,0,1,-.61,.086,.173,.1).rotation.x=-.58;
 const neck=new T.Group();neck.position.set(0,.91,.36);body.add(neck);
 limb(neck,pearl,[0,0,0],[0,.58,.21],.238);
 ell(neck,pearl,0,.64,.27,.198,.22,.248);ell(neck,pearl,0,.56,.47,.128,.112,.164);
 ell(neck,aqua,0,.55,.61,.077,.055,.05);
 const legs=[];
 for(const s of [-1,1]){
  ell(neck,jade,s*.153,.662,.397,.042,.049,.041);
  ell(neck,pearl,s*.24,.79,.19,.085,.198,.057).rotation.z=-s*.98;
  const A=[s*.12,.77,.24],B=[s*.31,1.03,.22],C=[s*.46,1.27,.1];
  limb(neck,shine,A,B,.048);limb(neck,shine,B,C,.038);limb(neck,shine,B,[s*.25,1.33,.27],.033);
  limb(neck,shine,C,[s*.61,1.45,.19],.029);limb(neck,shine,C,[s*.42,1.57,.08],.029);
  for(const f of [-1,1]){
   const hip=new T.Group(),knee=new T.Group();deer.add(hip);hip.add(knee);
   hip.position.set(.142*s,.86,.37*f);knee.position.set(0,-.405,0);
   limb(hip,pearl,[0,0,0],[0,-.426,0],.092);
   limb(knee,jade,[0,0,0],[0,-.401,0],.06);
   ell(knee,shine,0,-.417,.025,.071,.061,.092);legs.push({hip,knee,f,s});
  }
 }
 // Short wind-driven streaks follow the current camera target, including other locations.
 const drops=new T.BufferGeometry(),lines=new T.BufferAttribute(new Float32Array(360*6),3);
 drops.setAttribute('position',lines);
 const rainFX=new T.LineSegments(drops,new T.LineBasicMaterial({transparent:true,opacity:.43,color:0xceefff,depthWrite:false}));
 rainFX.frustumCulled=false;rainFX.name='SpringRain';scene.add(rainFX);
 const panel=document.createElement('section');panel.hidden=true;
 panel.style.cssText='position:absolute;bottom:calc(135px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(295px,78vw);pointer-events:auto;color:#fff4d8;background:#102e2aef;border:1px solid #e8d2a44a;padding:10px;border-radius:20px;text-align:center;z-index:5;font:600 13px system-ui';
 panel.innerHTML='<div style="padding:0 0 8px" aria-live="polite"></div><div style="display:flex;gap:5px"><button>Дождь</button><button>Ясно</button><button>Дух леса</button></div>';
 root.append(panel);
 const [rain,clear,summon]=panel.querySelectorAll('button'),status=panel.firstChild;
 let weather='',end=0,spiritEnd=0,open=true;
 for(const btn of [rain,clear,summon]){
  btn.style.cssText='flex:1;padding:0 3px;white-space:nowrap';
  btn.onclick=()=>{
   const s=read();
   if(btn===summon)spiritEnd=s.time+30;
   else {weather=btn===rain?'rain':'clear';end=s.time+30}
   if(s.paused)pause.click();
  };
 }
 function reset(){open=true}
 picker.addEventListener('change',reset);
 scene.userData.tapSpring=(ray)=>{
  if(!site.visible||!site.children.slice(0,4).some(o=>ray.intersectObject(o,false).length)&&!ray.ray.intersectsSphere(new T.Sphere(new T.Vector3(X,Y+2.7,Z),1.58)))return false;
  open=!open||panel.hidden;return true;
 };
 function update(s,focus,season){
  const t=s.time,dist=hypot(focus.x-X,focus.z-Z);
  site.visible=dist<62;
  if(t>=end)weather='';
  const life=spiritEnd-t,age=30-life;
  deer.visible=life>0;site.userData.spell=weather;
  panel.hidden=!open||dist>9;
  if(!panel.hidden){
   const wet=season.snow>.5?'Снег':'Дождь';
   if(rain.textContent!==wet)rain.textContent=wet;
   const msg=[weather?(weather==='rain'?wet:'Ясно')+' · '+Math.ceil(end-t)+' с':'',life>0?'Дух леса · '+Math.ceil(life)+' с':''].filter(Boolean).join('   /   ')||'Выбери дар источника';
   if(status.textContent!==msg)status.textContent=msg;
   for(const [b,on] of [[rain,weather==='rain'],[clear,weather==='clear'],[summon,life>0]])if(b.getAttribute('aria-pressed')!==String(on)){b.setAttribute('aria-pressed',on);b.style.background=on?'#347568':'#122c28'}
  }
  rainFX.visible=weather==='rain'&&season.snow<.5;
  if(rainFX.visible){
   rainFX.position.copy(focus);
   for(let j=0;j<360;j++){
    const x=22*((j*.6180339)%1)-11,z=21*((j*.41421356)%1)-10.5,y=17*((j*.7523+t*(.63+.04*(j%5)))%1);
    lines.setXYZ(j*2,x+.12*y,14-y,z);lines.setXYZ(j*2+1,x+.12*y+.061,13.55-y,z);
   }
   lines.needsUpdate=true;
  }
  if(site.visible){
   source.position.y=3+.145*sin(t*1.93);source.rotation.y=t;
   aqua.color.set(weather==='rain'?0x71cbff:weather==='clear'?0xffdf84:cyan);
   ripples.forEach((m,i)=>m.scale.setScalar(.08+((t*.91+i*.49)%1.47)));
   for(let i=0;i<8;i++){
    const a=turn*i/8+t*.23;
    obj.position.set(1.38*sin(a),1.85+.22*sin(t*1.6+i*2),1.38*cos(a));obj.rotation.set(i,t*.52,i*.42);obj.scale.set(.153,.239,.167);obj.updateMatrix();rocks.setMatrixAt(i,obj.matrix);
   }
   for(let j=0;j<100;j++){
    const a=j*2.4+t*.6,k=(j*.147+t*.92)%1;
    if(j<40)obj.position.set(.05*sin(a),2.51-k*1.56,.05*cos(a));
    else obj.position.set((2.35+.7*cos(j))*sin(a),.59+2.81*((j*.618+t*.13)%1),(2.35+.7*cos(j))*cos(a));
    obj.rotation.set(0,a,0);obj.scale.setScalar(j<40?.052:.018+.036*(.5+.5*sin(a*3)));obj.scale.y*=1.77;obj.updateMatrix();sparks.setMatrixAt(j,obj.matrix);
   }
   rocks.instanceMatrix.needsUpdate=sparks.instanceMatrix.needsUpdate=true;
   if(deer.visible){
    const a=.48*sin(age*.46),x=3.51*sin(a),z=3.63*cos(a),speed=Math.abs(cos(age*.46));
    deer.position.set(x,ground(x,z)+.065+.037*sin(age*7),z);deer.rotation.y=1.53*Math.tanh(5*cos(age*.46))-a;
    deer.scale.setScalar(Math.min(1,age*1.65,life*1.65));
    neck.rotation.x=.09+.17*sin(age*1.36)+.49*(1-speed);body.position.y=.024*sin(age*5);
    for(const {hip,knee,s,f} of legs){
     const u=age*5+(s*f<0?PI:0);
     hip.rotation.x=.39*speed*sin(u);knee.rotation.x=-.58*speed*Math.max(0,cos(u));
    }
   }
  }
  return weather;
 }
 return {update,dispose(){
  rainFX.removeFromParent();drops.dispose();rainFX.material.dispose();
  panel.remove();picker.removeEventListener('change',reset);delete scene.userData.tapSpring;scene.userData.graveyardClearing=previous;
  site.removeFromParent();const resources=new Set();
  site.traverse(o=>{if(o.isMesh){resources.add(o.geometry);resources.add(o.material);if(o.material.map)resources.add(o.material.map);if(o.isInstancedMesh)o.dispose()}});
  resources.forEach(o=>o.dispose());
 }};
}
