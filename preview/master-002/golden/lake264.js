import * as T from '../foundation/vendor/three.module.min.js';
import {world} from './world255.js';
const {sin,cos,PI,hypot}=Math;
const [X,Z]=world(-36,-60.5-19*.409);
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const dark=0x251e37,jade=0x28636b,fin=0x299894,belly=0xd7b586,gold=0xfac659,teal=0x286675,wood=0x804025,foam=0xa7fbef;
export function lakeEncounter(scene,root,picker,read,pause){
 const group=new T.Group();scene.add(group);group.name='MoonLake264';group.position.set(X,0,Z);
 const ctl=document.createElement('button');
 ctl.style.cssText='position:absolute;bottom:calc(80px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);padding:0 16px;white-space:nowrap;pointer-events:auto;z-index:4';
 ctl.hidden=true;root.append(ctl);
 const meshes=[],o=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0),v=new T.Vector3();
 function pool(g,n,glow=false){
  const m=new T.InstancedMesh(g,glow?new T.MeshBasicMaterial():new T.MeshLambertMaterial({flatShading:true}),n);
  m.frustumCulled=false;m.count=0;group.add(m);meshes.push(m);return m
 }
 const ball=pool(new T.IcosahedronGeometry(1,1),140),spark=pool(new T.IcosahedronGeometry(1,1),90,true),tube=pool(new T.CylinderGeometry(1,1,1,9),150),tip=pool(new T.CylinderGeometry(.02,1,1,8),36),ring=pool(new T.TorusGeometry(1,.018,5,44),9,true);
 function draw(m,c,x,y,z,w,h=w,d=w,angle=0){
  o.position.set(x,y,z);o.scale.set(w,h,d);
  if(angle===null)o.quaternion.setFromUnitVectors(up,v.normalize());else if(angle?.isQuaternion)o.quaternion.copy(angle);else o.rotation.set(m===ring?PI/2:0,0,angle);
  o.updateMatrix();m.setMatrixAt(m.count,o.matrix);m.setColorAt(m.count++,color.set(c));
 }
 function line(a,b,w,c,point=false){
  v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const h=v.length();
  if(h>.0001)draw(point?tip:tube,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,w,null);
 }
 // Swept, tapered bodies. Transport the normal between sections to avoid twisting.
 function sweep(count,sides,underside){
  const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array((count+1)*sides*3),3),idx=[],rgb=[];
  for(let i=0;i<=count;i++)for(let j=0;j<sides;j++){
   const k=i*sides+j,u=i/count;
   if(i){const a=k-sides,b=a+(j+1)%sides-j;idx.push(a,b,k,k,b,b+sides)}
   color.set(cos(j*2*PI/sides)<-.34?underside:j===0?0x20485a:j===1||j===sides-1?0x246072:0x328586);
   color.multiplyScalar(.91+.09*cos(u*PI*32));rgb.push(color.r,color.g,color.b);
  }
  g.setAttribute('position',p);g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  m.frustumCulled=false;group.add(m);
  const n=new T.Vector3(),a=new T.Vector3(),d=new T.Vector3(),q=new T.Vector3(),points=Array.from({length:count+1},()=>new T.Vector3());
  return {m,pose(coords,widths){
   const curve=new T.CatmullRomCurve3(coords.map(c=>new T.Vector3(...c)));
   points.forEach((v,i)=>curve.getPoint(i/count,v));n.set(0,1,0);
   for(let i=0;i<=count;i++){
    const u=i/count*(widths.length-1),k=Math.min(widths.length-2,Math.floor(u)),r=widths[k]+(widths[k+1]-widths[k])*(u-k);
    d.subVectors(points[Math.min(count,i+1)],points[Math.max(0,i-1)]).normalize();
    a.crossVectors(d,n);if(a.lengthSq()<.00001)a.set(1,0,0);a.normalize();n.crossVectors(a,d).normalize();
    for(let j=0;j<sides;j++){
     const w=2*PI*j/sides;
     q.copy(points[i]).addScaledVector(n,cos(w)*r).addScaledVector(a,sin(w)*r*.9);
     p.setXYZ(i*sides+j,q.x,q.y,q.z);
    }
   }
   p.needsUpdate=true;g.computeVertexNormals();
  }};
 }
 const serpent=sweep(52,14,belly),tail=sweep(48,10,0x93d3b2);
 const bell=new T.Vector3(X-.53,2.38,Z+2.24);
 let start=null,alarm=null,now=0,mode='',previous=null,struck=-99;
 function strike(){
  struck=now;
  if(mode==='warn')alarm=now;
  if(read().paused)pause.click();
  root.dispatchEvent(new Event('lake-bell'));
 }
 scene.userData.tapBell=(e,eye,box)=>{
  if(!group.visible||eye.position.distanceTo(bell)>48)return false;
  const p=bell.clone().project(eye);
  if(p.z< -1||p.z>1)return false;
  const dx=e.clientX-box.left-(p.x+1)*box.width/2,dy=e.clientY-box.top-(1-p.y)*box.height/2;
  if(hypot(dx,dy)>Math.max(28,box.height*.45/eye.position.distanceTo(bell)))return false;
  strike();return true;
 };
 group.userData.bell=bell;
 ctl.onclick=()=>{
  if(mode==='watch'){start=now;alarm=null;if(read().paused)pause.click()}
  else if(mode==='warn')strike();
 };
 function update(s,focus){
  const t=s.time;
  if(previous!==null&&t<previous){start=null;alarm=null}
  previous=now=t;
  group.visible=hypot(focus.x-X,focus.z-Z)<58;
  ctl.hidden=picker.value!=='world-lake'||!group.visible||hypot(focus.x-X,focus.z-Z)>12;
  if(!group.visible)return;
  if(start===null)start=t-(s.paused?5:0);
  if(t-start>=60){start+=60*Math.floor((t-start)/60);alarm=null}
  const age=t-start,scared=alarm!==null;
  const phase=scared?'saved':age<2?'fishing':age<9?'warning':age<13?'taken':age<19?'swimming':'quiet';
  group.userData.phase=phase;
  mode=(phase==='warning'||phase==='fishing')?'warn':(phase==='quiet'||(scared&&t-alarm>3))?'watch':'wait';
  const label=mode==='watch'?'Повторить рыбалку':mode==='warn'?'Ударить в колокол':scared?'Рыбак спасён':phase==='fishing'?'Клюёт…':phase==='taken'?'Змей схватил рыбака!':'Рыбак плывёт к причалу';
  if(ctl.textContent!==label)ctl.textContent=label;
  ctl.disabled=mode==='wait';
  for(const m of meshes)m.count=0;
  const e=scared?alarm-start:age,away=scared?ease((t-alarm)/1.9):ease((age-10.22)/2.12);
  const emerge=ease((e-1.6)/2.24)*(1-away),stalk=ease((e-4.1)/3.96),snap=ease((e-8.2)/.88),drag=ease((e-9)/1.62);
  const grab=scared?0:drag,dive=ease((age-10.45)/1.34),swim=ease((age-13)/4.3),climb=ease((age-17.3)/1.7);
  const caught=grab-climb,stroke=sin(t*6.2),paddle=ease((age-12.65)/.63)*(1-climb);
  const fx=grab*(1-swim)*2.85+.11*paddle*stroke,fy=.73+grab*1.12-3.68*dive+1.72*ease((age-12.36)/.72)+.84*climb+.061*paddle*sin(12*t);
  const fz=.01-grab*1.72-dive*2.15+swim*3.13+climb*.74;
  // A flared bell and separate clapper pivot on the beam.
  const swing=1.02*sin((t-struck)*13)*Math.exp(-(t-struck)*1.95);
  const cup=(h,a=swing)=>[-.53+h*sin(a),2.88-h*cos(a),2.24];
  line([-.94,.68,2.24],[-.94,2.95,2.24],.075,wood);
  line([-1.07,2.91,2.24],[-.08,2.91,2.24],.084,wood);
  line(cup(.1),cup(.77,-swing*.61),.032,dark);
  draw(ball,dark,...cup(.77,-swing*.61),.095);
  draw(ball,gold,...cup(.36),.235,.31,.235,swing);
  line(cup(.64),cup(.03),.321,0xca7d28,true);
  line(cup(.65),cup(.56),.338,gold);
  if(t-struck<1.6){
   for(let j=0;j<3;j++)draw(ring,foam,-.53,.168,2.24,.19+j*.31+(t-struck)*1.6);
  }
  // Hips, shoulders, forearms, bent knees and alternate swim strokes.
  const flail=ease((e-8.57)/.5)*(1-paddle)*(scared?1-away:1);
  const turn=PI*ease((age-11.4)/1.65)*(1-climb)*(scared?0:1);
  const lean=.15+.06*sin(t*2)-.38*flail+.49*paddle+.29*sin(PI*climb);
  const yaw=turn+.12*sin(2*t)+.23*paddle*stroke;
  const local=(x,y,z)=>[fx+x*cos(yaw)+z*sin(yaw),fy+y,fz-x*sin(yaw)+z*cos(yaw)];
  const torso=(x,y,z)=>local(x,.54+y*cos(lean)+z*sin(lean),z*cos(lean)-y*sin(lean));
  const posture=new T.Quaternion().setFromEuler(new T.Euler(-lean,yaw,paddle*stroke*.2,'YXZ'));
  if(fy> -1.6){
   draw(ball,teal,...torso(0,.23,0),.31,.43,.245,posture);
   draw(ball,wood,...torso(0,.03,0),.303,.082,.258,posture);
   draw(ball,0xb64c2b,...torso(0,.53,0),.295,.115,.284,posture);
   draw(ball,0xf2b27b,...torso(0,.74,0),.331,.354,.322,posture);
   draw(ball,0x482e2b,...torso(0,.8,.116),.341,.315,.295,posture);
   draw(ball,0xe9b057,...torso(0,.96,0),.566,.074,.54,posture);
   draw(ball,0xc58a44,...torso(0,1.04,0),.35,.21,.33,posture);
   draw(ball,0x99422d,...torso(0,1.01,0),.36,.063,.355,posture);
   for(const side of [-1,1]){
    draw(ball,dark,...torso(side*.128,.74,-.294),.032,.046,.026);
    const kick=caught*.32*sin(10*t+side*PI/2);
    const foot=local(side*.144,.092+Math.abs(kick)*.5,kick+paddle*.6),knee=local(side*.145,.315,-.07+kick*.61+paddle*.31);
    line(local(side*.135,.52,0),knee,.112,dark);line(knee,foot,.094,dark);draw(ball,wood,...foot,.127,.106,.195,posture);
    const shoulder=torso(side*.238,.396,0),a=t*6.2+side*PI/2;
    const hand=torso(side*(.21+flail*.34+paddle*.28),.24+flail*(.5+.2*sin(a))+paddle*(.1+.45*cos(a))+.09*sin(t*2),-.46+.5*flail+paddle*(.46+.345*sin(a)));
    const elbow=torso(side*(.38+.17*paddle),.108+.37*flail+paddle*(.28+.32*cos(a)), -.165+.23*flail+.27*paddle);
    line(shoulder,elbow,.116,teal);draw(ball,teal,...elbow,.116);line(elbow,hand,.086,0xd18c60);draw(ball,0xf3b282,...hand,.111);
    if(side===1&&(!grab||climb===1)){
     const end=torso(.39,1.34+.32*stalk+.12*sin(2*t),-2.03);
     line(hand,end,.032,wood);line(end,[.36,.16,-2.36],.01,ivory);
     draw(ball,0xff4539,.36,.19+.035*sin(t*4),-2.36,.088,.128,.088);
     draw(ring,foam,.36,.157,-2.36,.25+.09*sin(t*4));
    }
   }
  }
  // The head leads the turn. The travelling wave lags toward the submerged back.
  const alive=age>1&&age<13&&(!scared||t-alarm<2.1);
  serpent.m.visible=alive;tail.m.visible=alive;
  if(alive){
   const mx=1.28+.58*sin(t*.94)-.64*snap-1.42*drag-1.8*away;
   const my=-1.52+emerge*(3.92+.19*sin(2.42*t)-.87*snap+.96*drag);
   const mz=-5.7+1.6*stalk+1.93*snap-1.74*drag-1.83*away;
   const bend=.34*sin(t*2.35);
   serpent.pose([[-3.13,-1.03,-6.14],[-2.2,.53*emerge-.31,-5.7],[-.86,-.41,-5.36],[mx+.92+bend,-.53,mz-.66],[mx+.63+bend,my*.46,mz-.78],[mx+.23,my-.25,mz-.48],[mx,my,mz]],[.16,.52,.67,.67,.51,.46,.54]);
   const angle=-.49+.15*sin(t*1.52)-away*1.47,pitch=.15+.22*snap-.4*drag+.32*away;
   const rot=new T.Quaternion().setFromEuler(new T.Euler(pitch,angle,bend*.29,'YXZ'));
   const H=(x,y,z)=>{const a=new T.Vector3(x,y,z).applyQuaternion(rot);return [mx+a.x,my+a.y,mz+a.z]};
   const jaw=.09+.48*snap-.33*drag+.045*sin(t*4);
   const J=(x,y,z)=>H(x,y-z*sin(jaw),z*cos(jaw));
   const jawRot=rot.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),jaw));
   draw(ball,jade,...H(0,.1,.06),.83,.668,.943,rot);
   draw(ball,0x317978,...H(0,.005,.77),.572,.347,.864,rot);
   draw(ball,0x142a36,...J(0,-.218,.858),.487,.105,.689,jawRot);
   draw(ball,belly,...J(0,-.336,.831),.495,.154,.715,jawRot);
   draw(ball,0x205361,...H(0,.09,1.4),.487,.247,.346,rot);
   for(const d of [-1,1]){
    const blink=.04+.96*ease(Math.abs(sin(t*1.23))*10);
    draw(ball,dark,...H(.61*d,.206,.548),.191,.184*blink,.211,rot);
    draw(spark,0xffb232,...H(.659*d,.205,.604),.151,.119*blink,.179,rot);
    draw(ball,dark,...H(.703*d,.197,.734),.036,.112*blink,.046,rot);
    line(H(.385*d,.248,.924),H(.851*d,.511,.24),.146,0x194351,true);
    draw(ball,dark,...H(.234*d,.222,1.61),.077,.043,.09,rot);
    line(H(.47*d,.444,-.21),H(.866*d,.807,-.71),.182,0x97683f);
    line(H(.866*d,.807,-.71),H(1.02*d,1.39,-1.23),.19,ivory,true);
    for(let i=0;i<4;i++){
     line(H(.42*d,-.16,.58+i*.24),H(.4*d,-.347-(i===2?.18:0),.61+i*.24),.071,ivory,true);
     line(H(.612*d,.21-i*.14,-.146),H((1.42-i*.093)*d,.58-i*.32,-.98+.11*sin(t*3+i)),.171,i%2?fin:0x5abfa4,true);
     draw(spark,0x68e4c6,...H(.764*d,-.041,-.26+i*.145),.043);
    }
    const a=mx+1.32*d;
    line([mx,.04,mz-.7],[a,.44*emerge-.26,mz-1.6],.33,fin,true);
   }
   for(let j=0;j<5;j++){
    const z=-5.7+j*.19;
    line([-2.36+.19*j,.41*emerge-.32,z],[-2.64+.19*j,.96*emerge-.32-j*.075,z],.164,fin,true);
   }
   const reach=ease((e-6.63)/2.37)*(1-away);
   const ax=3.12+(fx-3.12)*reach,ay=-.97+emerge*1.18+(fy+.57-.21)*reach,az=-3.48+(fz+3.48)*reach;
   const wrap=ease((e-8.1)/.92)*(1-away);
   const coil=[[-2.2,-1.25,-5.36],[1.69,-1.41,-5.12],[3.32,-.48+.38*emerge,-3.56],[ax+.69,ay-.33,az-.49]];
   for(let j=0;j<=9;j++){
    const a=j*.667*wrap;
    coil.push([ax+.39*cos(a)+(1-wrap)*(.63*cos(j*.46+t)-.6),ay+j*.038+(1-wrap)*j*.122,az+.39*sin(a)+(1-wrap)*j*.124]);
   }
   tail.pose(coil,[.61,.48,.389,.24,.21,.198,.18,.17,.157,.15,.13,.105,.079,.005]);
   for(let j=0;j<3;j++){
    const radius=.5+((t*.84+j*.72)%2.16);
    draw(ring,foam,mx,.159+j*.003,mz-.56,radius,radius*.76,.54);
   }
   for(let j=0;j<34;j++){
    const a=j*2.4+t*.25,q=(j*.357+t*1.79)%1;
    draw(spark,foam,mx+.55+(.6+q)*cos(a),.16+q*(1-q)*(1.6+3*snap+3*away),mz-.72+(.68+q)*sin(a),.069*(1-q),.125*(1-q),.07*(1-q));
   }
  }
  if(grab>0&&climb<1){
   draw(ring,foam,fx,.164,fz,.55+.12*sin(5*t));
   for(let j=0;j<18;j++){
    const k=(j*.328+t*1.54)%1;
    draw(spark,foam,fx+(j%2?1:-1)*(.36+k*.44),.17+k*(1-k)*1.32,fz-.21-k*.64,.049,.079,.053);
   }
  }
  for(const m of meshes){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
 const ivory=0xfff4d0;
 return {update,dispose(){delete scene.userData.tapBell;ctl.remove();group.removeFromParent();for(const m of meshes){m.geometry.dispose();m.material.dispose();m.dispose()}for(const {m} of [serpent,tail]){m.geometry.dispose();m.material.dispose()}}};
}
