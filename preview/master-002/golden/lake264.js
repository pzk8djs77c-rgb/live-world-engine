import * as T from '../foundation/vendor/three.module.min.js';
import {world} from './world255.js';
const {sin,cos,PI,hypot}=Math;
const [X,Z]=world(-36,-60.5-19*.409);
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const dark=0x251e37,berry=0x943858,rose=0xcd5365,light=0xffac76,gold=0xfac659,teal=0x286675,wood=0x804025,foam=0xa7fbef;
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
  if(angle===null)o.quaternion.setFromUnitVectors(up,v.normalize());else o.rotation.set(m===ring?PI/2:0,0,angle);
  o.updateMatrix();m.setMatrixAt(m.count,o.matrix);m.setColorAt(m.count++,color.set(c));
 }
 function line(a,b,w,c,point=false){
  v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const h=v.length();
  if(h>.0001)draw(point?tip:tube,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,w,null);
 }
 function arm(t,fn,w){
  let a=fn(0);
  for(let j=1;j<=16;j++){
   const u=j/16,b=fn(u),r=w*(1-.83*u);
   line(a,b,r,berry);draw(ball,berry,...b,r);
   if(j%2===0)draw(spark,light,b[0],b[1],b[2]+r*.92,r*.44,r*.45,r*.22);
   a=b;
  }
 }
 // The encounter clock advances only with world time. Ringing only works before contact.
 let start=null,alarm=null,now=0,mode='',previous=null;
 ctl.onclick=()=>{
  if(mode==='watch'){start=now;alarm=null}
  else if(mode==='warn')alarm=now;
  else return;
  if(read().paused)pause.click();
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
  const phase=scared?'saved':age<2?'fishing':age<9?'warning':age<13?'taken':age<17?'swimming':'quiet';
  group.userData.phase=phase;
  mode=phase==='warning'?'warn':(phase==='quiet'||(scared&&t-alarm>3))?'watch':'wait';
  const label=mode==='watch'?'Повторить рыбалку':mode==='warn'?'Ударить в колокол':scared?'Рыбак спасён':phase==='fishing'?'Клюёт…':phase==='taken'?'Чудище схватило рыбака!':'Рыбак плывёт к причалу';
  if(ctl.textContent!==label)ctl.textContent=label;
  ctl.disabled=mode==='wait';
  for(const m of meshes)m.count=0;
  const e=scared?alarm-start:age,retreat=scared?ease((t-alarm)/1.62):ease((age-10.4)/2.1);
  const rise=ease((e-2.1)/2.2)*(1-retreat);
  const approach=ease((e-4.1)/4.5)*(1-retreat);
  const mx=1.16+.42*sin(t*.71)-.47*approach,mz=-5.4+2.35*approach-1.6*ease((e-9)/1.24)-1.6*retreat;
  const my=-1.85+rise*(3.25+.13*sin(t*2.7));
  const take=scared?0:ease((age-9)/1.6),dive=ease((age-10.6)/1.6),swim=ease((age-13)/3.3),climb=ease((age-16)/1);
  const fx=take*(1-swim)*2.95,fy=.73+take*1.52-3.68*dive+.72*ease((age-12.65)/.55)+1.44*climb;
  const fz=.01-take*1.63-dive*2.15+swim*3.06+climb*.72;
  // Bell post with a swinging brass cup.
  line([-.93,.68,2.38],[-.93,2.78,2.38],.068,wood);
  line([-1.06,2.72,2.38],[-.21,2.72,2.38],.065,wood);
  const bx=-.44+(scared?.18*sin((t-alarm)*17)*Math.exp(-(t-alarm)*1.5):0);
  line([bx,2.17,2.38],[-.44,2.74,2.38],.22,gold,true);draw(ball,wood,bx,2.12,2.38,.074);
  // Fisher in a straw hat, with articulated legs, sleeves, pole and bobber.
  const panic=take-climb,lift=approach*.55+panic;
  if(fy> -1.65){
   draw(ball,teal,fx,fy+.74,fz,.296,.43,.237);
   draw(ball,wood,fx,fy+.52,fz,.298,.092,.247);
   draw(ball,0xf2b27b,fx,fy+1.23,fz,.33,.338,.319);
   draw(ball,0x56372e,fx,fy+1.27,fz+.102,.34,.31,.294);
   draw(ball,0xe9b057,fx,fy+1.452,fz,.572,.087,.55,.09);
   draw(ball,0xc58a44,fx,fy+1.51,fz,.35,.21,.33);
   draw(ball,0xae4334,fx,fy+1.5,fz,.36,.076,.35);
   for(const side of [-1,1]){
    const kick=panic*.32*sin(11*t+side*PI/2);
    const foot=[fx+side*.145,fy+.092+Math.abs(kick)*.44,fz+kick];
    line([fx+side*.124,fy+.51,fz],foot,.109,dark);draw(ball,wood,...foot,.127,.106,.195);
    const hand=[fx+side*(.21+panic*.29),fy+.82+lift*.48+kick*.27,fz-.43+panic*.43];
    line([fx+side*.21,fy+.95,fz],hand,.107,teal);draw(ball,0xe9a869,...hand,.109);
   }
   if(!take||climb===1){
    const end=[fx+.35,fy+1.58+lift+.08*sin(t*2),fz-2.04];
    line([fx+.22,fy+.8+lift*.48,fz-.39],end,.032,wood);
    line(end,[.36,.16,-2.36],.009,ivory);
    draw(ball,0xff4539,.36,.194+.032*sin(t*4),-2.36,.09,.134,.09);
    draw(ring,foam,.36,.154,-2.36,.25+.09*sin(t*4));
   }
  }
  if(age>1&&age<14&&(!scared||t-alarm<2.1)){
   for(let j=0;j<3;j++){
    const radius=.49+((t*.89+j*.72)%2.16);
    draw(ring,foam,mx,.159+j*.003,mz,radius,radius*.76,.54);
   }
   if(rise>.08){
    // A finned lake kraken, speckled crown and luminous eyes.
    draw(ball,berry,mx,my,mz,1.52,1.49,1.29);
    draw(ball,rose,mx,my-.28,mz+.32,1.38,1.05,1.096);
    for(let j=-2;j<=2;j++){
     const x=mx+.39*j;
     line([x,my+.96,mz-.37],[x+j*.125,my+2.05-.23*Math.abs(j),mz-.64],.28,teal,true);
     draw(spark,gold,x,my+1.13-.08*Math.abs(j),mz+.85,.075);
    }
    const blink=.08+.92*ease(Math.abs(sin(t*1.42))*7);
    for(const d of [-1,1]){
     line([mx+d*1.05,my+.27,mz],[mx+d*2.07,my+.95,mz-.43],.5,teal,true);
     draw(ball,dark,mx+d*.595,my+.172,mz+1.06,.44,.47*blink,.25);
     draw(spark,0xffcb50,mx+d*.595,my+.17,mz+1.19,.347,.36*blink,.19);
     draw(ball,dark,mx+d*.55,my+.15,mz+1.35,.109,.266*blink,.06);
     draw(spark,ivory,mx+d*.57-.053,my+.255,mz+1.4,.052);
     draw(ball,dark,mx+d*.117,my-.137,mz+1.41,.054,.072,.036);
     for(let j=0;j<3;j++)draw(ball,0xf49972,mx+d*(.89+.12*j),my-.21+.12*(j%2),mz+1.1-.12*j,.066);
     arm(t,u=>[mx+d*(.78+1.9*sin(u*2.3)),my-1.68+u*1.83+.47*sin(u*7+t*2+d)*u,mz-.4+1.2*u],.325);
     arm(t,u=>[mx+d*(.56+1.52*sin(u*2.7)),my-1.21+.53*sin(u*7+t)*u,mz+.47+1.5*u],.27);
    }
    draw(ball,dark,mx,my-.61,mz+1.36,.484,.125+.19*approach,.099);
    for(let j=-1;j<=1;j+=2)line([mx+.274*j,my-.47,mz+1.47],[mx+.24*j,my-.715,mz+1.47],.085,ivory,true);
    const grab=ease((e-7.5)/1.51)*(1-retreat);
    if(grab>0)arm(t,u=>{
     const h=ease((u-.64)/.36),a=h*PI*1.6;
     return [mx+(fx-mx)*grab*u+1.21*sin(u*PI)+.37*sin(a),my-1.09+(fy+1.85-my)*grab*u+.21*h,mz+.71+(fz-mz-.71)*grab* Math.min(1,u*1.45)-.32*cos(a)];
    },.29);
    for(let j=0;j<22;j++){
     const a=j*2.4+t*.25,q=(j*.357+t*1.79)%1;
     draw(spark,foam,mx+(1.45+q)*cos(a),.16+q*(1-q)*2.8,mz+(1.2+q)*sin(a),.072*(1-q),.13*(1-q),.072*(1-q));
    }
   }
  }
  if(take>0&&climb<1)draw(ring,foam,fx,.164,fz,.55+.12*sin(5*t));
  for(const m of meshes){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
 const ivory=0xfff4d0;
 return {update,dispose(){ctl.remove();group.removeFromParent();for(const m of meshes){m.geometry.dispose();m.material.dispose();m.dispose()}}};
}
