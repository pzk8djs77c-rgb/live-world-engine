import * as T from '../foundation/vendor/three.module.min.js';
import {world} from './world255.js';
import {floor} from './terrain255.js';
import {masonry} from './dracula260.js';
const {sin,cos,hypot,PI}=Math,turn=PI*2;
const [X,Z]=world(23,-34),Y=floor(X,Z);
const ground=(x,z)=>floor(X+x,Z+z)-Y;
export function spring(scene,root,read,pause,picker){
 const site=new T.Group();site.position.set(X,Y,Z);site.name='AshAltar';scene.add(site);
 const previous=scene.userData.graveyardClearing;
 scene.userData.graveyardClearing=(x,z)=>previous?.(x,z)||hypot(x-X,z-Z)<5.3;
 let seed=266;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {shape,rock,strut:l,round:r,finish}=masonry(site,random);
 const globe=new T.IcosahedronGeometry(1,1);
 const bone=0xd4bd94,shadow=0x17121c,ash=0x554751,basalt=0x332d39;
 const lump=(x,y,z,w,h,d,c,k=0)=>shape(globe,x,y,z,w,h,d,c,k);
 // Fractured basalt. The top plane is reserved for the seal and offerings.
 for(const [h,w,d,t,c] of [[-1,2.77,1.15,2.72,basalt],[.15,2.68,.22,2.49,ash],[.37,2.31,.45,2.23,basalt],[.82,2.39,.09,2.56,shadow],[.91,2.56,.23,2.56,ash],[1.14,2.56,.08,2.47,0x423742]])r(0,h,0,w,d,t,c,0,20);
 for(let i=0;i<20;i++){
  const a=turn*(i+.5)/20;
  l([2.31*sin(a),.37,2.31*cos(a)],[2.24*sin(a),.83,2.24*cos(a)],.05,ash);
 }
 function skull(x,y,z,s,horns=false){
  const piece=(a,b,c,u,v,w,col=bone,k=0)=>lump(x+a*s,y+b*s,z+c*s,u*s,v*s,w*s,col,k);
  piece(0,.35,0,.37,.35,.32);piece(0,.21,.15,.29,.2,.24);
  for(const side of [-1,1]){
   piece(.157*side,.34,.267,.129,.143,.098,shadow);
   piece(.275*side,.195,.19,.096,.073,.12);
   if(horns){
    piece(.157*side,.35,.36,.045,.032,.018,0xff5726,3);
    const p=i=>[x+side*s*(.26+.73*sin(i*.225)),y+s*(.5+.09*i-.26*sin(i*.53)),z-s*.15*sin(i*.6)];
    for(let i=0;i<12;i++)l(p(i),p(i+1),s*(12-i)*.016,i%2?0x877059:0xa88964,s*(11.2-i)*.015);
   }
  }
  piece(0,.18,.38,.058,.081,.034,shadow);
  for(let i=-2;i<=2;i++)piece(i*.065,.066,.309,.031,.065,.044);
 }
 function femur(x,y,z,a,len){
  const p=t=>[x+cos(a)*t,y,z+sin(a)*t];
  l(p(-len/2),p(len/2),.049,bone,.057);
  for(const s of [-1,1])for(const q of [-1,1]){
   const [u,h,v]=p(s*len/2);
   lump(u-.048*q*sin(a),h,v+.048*q*cos(a),.079,.077,.08,bone);
  }
 }
 const flames=[];
 function candle(x,y,z,h){
  r(x,y,z,.082,h,.072,0xe5ca9d,0,8);
  for(let j=0;j<3;j++)lump(x+.074*sin(j*2),y+.86*h,z+.074*cos(j*2),.025,.11*h+random()*.09,.026,bone);
  l([x,y+h,z],[x,y+h+.09,z],.013,shadow);
  flames.push([x,y+h+.15,z]);
 }
 for(const [x,z,s] of [[-1.42,-1.47,.98],[1.87,.74,.78],[-.83,1.92,.68]])skull(x,1.22,z,s);
 for(const [x,z,a,n] of [[-2,-.57,1.31,.79],[1.54,-1.4,.74,.89],[.72,1.98,-.38,.83],[-1.65,1.28,.93,.8],[2.08,-.32,1.69,.67]])femur(x,1.3,z,a,n);
 for(const a of [-1.6,-.53,.03,.48,2.2,3.2,4.27]){
  for(let j=0;j<3;j++)candle(2.16*sin(a+j*.092),1.22,-2.16*cos(a+j*.092),.14+random()*.42);
 }
 // Broken standing stones and the horned guardian above the rear of the slab.
 for(const [x,z,h,w] of [[0,-3.45,4.06,1.06],[-2.65,-2.72,3.3,.57],[2.7,-2.62,2.66,.68],[-3.4,.25,1.37,.39],[3.3,.57,1.85,.45]]){
  r(x,-1,z,w*1.35,h+1,w*.75,basalt,0,6);
  shape(rock,x,h-.05,z,w*.85,.52,w*.78,ash);
  for(let j=0;j<3;j++){
   const u=h-.57-j*.59,v=z+w*(.84+j*.09);
   for(const s of [-1,1])l([x,u-.22,v],[x+.15*s,u+.06,v],.024,0x994431);
  }
 }
 skull(0,2.63,-2.52,1.67,true);
 for(const s of [-1,1]){
  const branch=(a,b,w,v)=>l([a[0]*s,a[1],a[2]],[b[0]*s,b[1],b[2]],w,0x312426,v);
  let p=[4.12,-.9,-2.5];
  for(let i=0;i<5;i++){
   const q=[4.05+.31*sin(i*2+s),.7+i*.93,-2.65+.24*cos(i)];
   branch(p,q,.38-i*.069,.304-i*.067);
   if(i>0){
    const d=i%2?1:-1,b=[q[0]+d*.82,q[1]+.28,-2.55];
    branch(q,b,.14,.08);branch(b,[b[0]+d*.34,b[1]+.88,-2.48],.08,.009);
    branch(b,[b[0]+d*.86,b[1]+.4,-2.7],.07,.008);
   }
   p=q;
  }
  for(let j=0;j<32;j++){
   const x=s*(2.85+random()*1.24),z=random()*5-3,y=ground(x,z);
   shape(rock,x,y+.05,z,.18+random()*.31,.11+random()*.29,.36,j%3?basalt:ash);
  }
  const x=s*2.52,z=1.96,y=ground(x,z);
  skull(x,y,z,.94);femur(x,y+.075,z+.53,s*.45,.87);
  for(let j=0;j<4;j++)candle(x+s*.36+j*.14,y-.07,z-j*.19,.39+random()*.51);
 }
 finish();globe.dispose();
 const aqua=new T.MeshBasicMaterial({color:shadow}),shine=new T.MeshBasicMaterial({color:0xffac55});
 function mesh(parent,g,m,x=0,y=0,z=0){
  const o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o;
 }
 // Engraved five-point seal. A single textured plane carries the fissures and ember glow.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const c=canvas.getContext('2d');c.translate(256,256);
 for(let j=0;j<45;j++){
  c.rotate(random()*turn);c.beginPath();c.moveTo(0,251);
  for(let k=1;k<7;k++)c.lineTo((random()-.5)*18,251-k*(8+j%4));
  c.strokeStyle='#130e17aa';c.lineWidth=1+random()*3;c.stroke();
 }
 c.beginPath();
 for(const radius of [160,186]){c.moveTo(radius,0);c.arc(0,0,radius,0,turn)}
 for(let j=0;j<=5;j++){const a=j*turn*2/5;c[j?'lineTo':'moveTo'](156*sin(a),-156*cos(a))}
 for(let i=0;i<30;i++){
  c.rotate(turn/30);c.moveTo(-5,178);c.lineTo(0,166);c.lineTo(5,178);
  if(i%2){c.moveTo(-6,171);c.lineTo(6,171)}
 }
 for(const [width,color,blur] of [[12,'#150d13',0],[7,'#be1c12',15],[3,'#ff5531',5]]){
  c.shadowBlur=blur;c.shadowColor='#ff1800';c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 const seal=mesh(site,new T.PlaneGeometry(4.86,4.86),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}),0,1.228,0);
 seal.material.map.colorSpace=T.SRGBColorSpace;seal.rotation.x=-PI/2;
 const fire=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),shine,flames.length);
 site.add(fire);fire.frustumCulled=false;
 const obj=new T.Object3D();
 // A woodland spirit with individually jointed legs and a branching crown.
 const deer=new T.Group();deer.name='ForestSpirit';site.add(deer);
 const pearl=new T.MeshBasicMaterial({color:0xb6a4ad}),jade=new T.MeshBasicMaterial({color:0x453440});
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
 panel.style.cssText='position:absolute;bottom:calc(135px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(295px,78vw);pointer-events:auto;color:#fff4d8;background:#261920ef;border:1px solid #e8d2a44a;padding:10px;border-radius:20px;text-align:center;z-index:5;font:600 13px system-ui';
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
  if(!site.visible||!site.children.slice(0,4).some(o=>ray.intersectObject(o,false).length)&&!ray.ray.intersectsSphere(new T.Sphere(new T.Vector3(X,Y+1.4,Z),1.58)))return false;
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
   const msg=[weather?(weather==='rain'?wet:'Ясно')+' · '+Math.ceil(end-t)+' с':'',life>0?'Дух леса · '+Math.ceil(life)+' с':''].filter(Boolean).join('   /   ')||'Выбери обряд';
   if(status.textContent!==msg)status.textContent=msg;
   for(const [b,on] of [[rain,weather==='rain'],[clear,weather==='clear'],[summon,life>0]])if(b.getAttribute('aria-pressed')!==String(on)){b.setAttribute('aria-pressed',on);b.style.background=on?'#82382d':'#30212a'}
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
   seal.material.opacity=((weather||life>0) ? .94 : .72)+.06*sin(t*2.7);
   flames.forEach(([x,y,z],i)=>{
    const a=sin(t*8+i*12)+.4*sin(t*14+i);
    obj.position.set(x+.019*a,y+.012*a,z);obj.rotation.z=.19*a;
    obj.scale.set(.061,.144+.029*a,.061);obj.updateMatrix();fire.setMatrixAt(i,obj.matrix);
   });
   fire.instanceMatrix.needsUpdate=true;
   if(deer.visible){
    const a=.48*sin(age*.46),x=3.51*sin(a),z=4.08*cos(a),speed=Math.abs(cos(age*.46));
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
