import * as T from '../foundation/vendor/three.module.min.js';
import {groundAnchor} from '../foundation/grove242/camera246.js';
import {sin,cos,atan2,clamp,hypot} from './land251.js';
import {floor as legacyFloor} from './terrain255.js';
import {limits as legacyLimits} from './world255.js';
import {lots} from './layout251.js';
export function control(canvas,eye,focus,{floor=legacyFloor,limits=legacyLimits,raise,maxRange=40,barrierAt}={}){
 const touches=new Map(),to={x:0,z:1.55,r:17,a:.29,p:.56},pose={...to},at=new T.Vector3(),ctx={};
 const assist={};let pinch,ceiling=-Infinity;
 let last=null,stamp=0,vx=0,vz=0,manual=false,lag=0;
 const pitch=(p,r)=>p+(Math.max(p,1.04)-p)*clamp((r-35)/77)
 function snap(){
  const [a,b]=touches.values();
  return b?{x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:hypot(b.x-a.x,b.y-a.y),a:atan2(b.y-a.y,b.x-a.x)}:a
 }
 function anchor(q){
  ctx.width=canvas.clientWidth;ctx.height=canvas.clientHeight;ctx.fov=eye.fov;
  return groundAnchor(q,ctx,to.a,to.r,pitch(to.p,to.r))
 }
 function move(p,q){
  if(pinch&&q.d>8){
   const {base,origin,grab}=pinch;
   to.r=clamp(base.r*origin.d/q.d,6.1,maxRange);
   to.a+=atan2(sin(q.a-p.a),cos(q.a-p.a));
   if(assist.tracking)return;
   const a=anchor(q);
   to.x=base.x+grab[0]-a[0];to.z=base.z+grab[1]-a[1];
   manual=true;stamp=performance.now();return
  }
  if(assist.tracking&&!p.d)assist.stop?.();
  const prev=anchor(p);
  if(p.d>10&&q.d>10){
   const turn=atan2(sin(q.a-p.a),cos(q.a-p.a))
   // A twist with a small finger separation must not collapse the radius.
   const change=clamp(Math.log(p.d/q.d),-.16,.16)
   if(Math.abs(change)>.27*Math.abs(turn))to.r=clamp(to.r*Math.exp(change),6.1,maxRange)
   to.a+=turn
  }
  const next=anchor(q),now=performance.now(),dt=clamp((now-stamp)*.001,.01,.095);
  const x=prev[0]-next[0],z=prev[1]-next[1];
  to.x+=x;to.z+=z;stamp=now;manual=true;
  if(!p.d){vx=.61*vx+.39*clamp(x/dt,-to.r,to.r);vz=.61*vz+.39*clamp(z/dt,-to.r,to.r)}
 }
 canvas.onpointerdown=e=>{
  if(touches.size>=2)return;
  if(!assist.tracking||assist.flying)assist.stop?.();canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});last=snap();vx=vz=0;stamp=performance.now()
  if(assist.enabled&&last.d>8)pinch={base:{...to},origin:last,grab:anchor(last)}
 };
 canvas.onpointermove=e=>{
  if(!touches.has(e.pointerId))return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});const q=snap();move(last,q);last=q
 };
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{
  if(!touches.delete(e.pointerId))return;
  pinch=null;last=snap();if(last||performance.now()-stamp>74||e.type==='pointercancel')vx=vz=0
 };
 canvas.onwheel=e=>{assist.stop?.();e.preventDefault();const p={x:e.clientX,y:e.clientY};move({...p,a:0,d:100},{...p,a:0,d:100*Math.exp(-clamp(e.deltaY,-150,150)*.002)})};
 function aim(x,z,r,a=.29,p=.56,snap=false){
  vx=vz=0;manual=false;to.x=x;to.z=z;to.r=r;to.a=pose.a+atan2(sin(a-pose.a),cos(a-pose.a));to.p=p;
  if(snap){Object.assign(pose,to);ceiling=-Infinity}
 }
 function tick(dt){
  const decay=Math.exp(-9*dt);
  if(!touches.size){to.x+=vx*(1-decay)/9;to.z+=vz*(1-decay)/9;vx*=decay;vz*=decay}
  to.x=clamp(to.x,limits[0]+5,limits[2]-5);to.z=clamp(to.z,limits[1]+5,limits[3]-5);
  const f=1-Math.exp(-dt*(touches.size?28:manual?14:6));
  if(!assist.fly?.(dt))for(const key of ['x','z','r','p','a'])pose[key]+=(to[key]-pose[key])*f;
  const {x,z,r,a}=pose,p=pitch(pose.p,r);
  const h=floor(x,z)+(barrierAt?.(x,z)??0)+(manual?0:raise?.(x,z)??0)+1.16+.42*clamp((r-8)/9);
  focus.set(x,h,z);
  at.set(x+sin(a)*cos(p)*r,h+sin(p)*r,z+cos(a)*cos(p)*r);
  // Lift the actual eye to keep every point along the sightline above the same grid.
  let height=at.y;
  for(let j=1;j<=48;j++){
   const u=j/48,X=x+u*(at.x-x),Z=z+u*(at.z-z);
   const land=floor(X,Z)+(barrierAt?.(X,Z)??0)+.28+u*.58;
   const cottage=2.48+6.78*clamp((4.25-hypot(X,Z*.95))/1.85);
   let hamlet=0;for(const l of lots)hamlet=Math.max(hamlet,3.3+5.7*clamp((3.0-hypot(X-l.x,Z-l.z))/1.65));
   const roof=hypot(X,Z)<65?Math.max(cottage,hamlet):0;
   const barrier=Math.max(land,Math.max(roof,assist.roof?.(X,Z)??0)*clamp((u-.35)/.48));
   height=Math.max(height,h+(barrier-h)/u)
  }
  if(assist.enabled){
   ceiling=Math.max(height-at.y,ceiling*Math.exp(-dt*5.2));
   height=at.y+ceiling
  }
  eye.position.copy(at);eye.position.y=height;eye.lookAt(focus);eye.updateMatrixWorld();return pose
 }
 return {assist,aim,tick,to,pose,maxRange,get manual(){return manual},get input(){return stamp}}
}
