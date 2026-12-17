import {bounds} from '../geography243.js';
export function groundAnchor(p,ctx,angle,radius,pitch){
 const k=2*Math.tan(ctx.fov*Math.PI/360)/Math.max(1,ctx.height);
 const sx=(p.x-ctx.width*.5)*k,sy=(p.y-ctx.height*.5)*k,s=Math.sin(pitch),c=Math.cos(pitch);
 const d=Math.max(.31,s+sy*c);
 const lateral=sx*s*radius/d,radial=sy*radius/d;
 return [lateral*Math.cos(angle)+radial*Math.sin(angle),-lateral*Math.sin(angle)+radial*Math.cos(angle)];
}
// Free orbit. Touch deltas stay in CSS pixels. Velocity is in metres/second.
export function createCamera(){
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const state={x:0,z:0,angle:0,pitch:0,radius:1,mode:'touch',manual:false};
 const points=new Map();
 let reference=null,base=null,vx=0,vz=0,stamp=0;
 function clear(){points.clear();reference=null;vx=vz=0}
 function reset(){Object.assign(state,{x:0,z:0,angle:0,pitch:0,radius:1,manual:false});base=null;clear()}
 function snap(){
  const [a,b]=points.values();
  if(!a)return null;
  if(!b)return {...a,n:1};
  const dx=b.x-a.x,dy=b.y-a.y;
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(8,Math.hypot(dx,dy)),a:Math.atan2(dy,dx),n:2}
 }
 function down(id,x,y){
  if(points.size>=2||points.has(id))return false;
  points.set(id,{x,y});reference=snap();vx=vz=0;stamp=performance.now();return true
 }
 function up(id,cancel=false){
  if(!points.delete(id))return;
  reference=snap();
  if(cancel||reference||performance.now()-stamp>90)vx=vz=0
 }
 function scale(f){if(Number.isFinite(f)&&f>0){const r=base?.r??30;state.radius=clamp(state.radius*f,6.1/r,72/r);state.manual=true}}
 function rotate(a){state.angle=Math.atan2(Math.sin(state.angle+a),Math.cos(state.angle+a));state.manual=true}
 function tilt(){const current=clamp((base?.pitch??.21)+state.pitch,.16,1.24);state.pitch=(current<.45?.72:current<.95?1.18:.25)-(base?.pitch??.21);state.manual=true}
 function ground(p,ctx){
  return groundAnchor(p,ctx,base.angle+state.angle,base.r*state.radius,clamp(base.pitch+state.pitch,.16,1.24));
 }
 function move(id,x,y,ctx){
  if(!points.has(id)||!base||!ctx.width)return;
  points.set(id,{x,y});const next=snap(),old=reference;reference=next;
  if(!old||!next||old.n!==next.n)return;
  const start=ground(old,ctx);
  if(next.n===2&&old.d>12&&next.d>12){
   scale(old.d/next.d);
   rotate(Math.atan2(Math.sin(next.a-old.a),Math.cos(next.a-old.a)))
  }
  const end=ground(next,ctx),now=performance.now(),dt=clamp((now-stamp)/1000,.009,.08);
  const dx=start[0]-end[0],dz=start[1]-end[1],gain=1-Math.exp(-dt*26);
  const cap=ctx.radius*1.22;stamp=now;
  vx=next.n===2?0:vx+gain*(clamp(dx/dt,-cap,cap)-vx);
  vz=next.n===2?0:vz+gain*(clamp(dz/dt,-cap,cap)-vz);
  state.x+=dx;state.z+=dz;state.manual=true
 }
 function pose(config,portrait,dt=0,reduce=false){
  base={angle:config.angle,x:config.aim[0]+(portrait?.68:0),z:config.aim[2],r:config.r*(portrait?1.12:1),pitch:config.pitch};
  if(!points.size&&!reduce&&Math.abs(vx)+Math.abs(vz)>.01){
   const f=Math.exp(-8.5*dt);state.x+=vx*(1-f)/8.5;state.z+=vz*(1-f)/8.5;vx*=f;vz*=f
  }
  state.x=clamp(state.x,bounds.minX-base.x,bounds.maxX-base.x);state.z=clamp(state.z,bounds.minZ-base.z,bounds.maxZ-base.z);
  state.radius=clamp(state.radius,6.1/base.r,72/base.r);
  state.pitch=clamp(state.pitch,.16-base.pitch,1.24-base.pitch);
  return {x:base.x+state.x,y:config.aim[1],z:base.z+state.z,angle:config.angle+state.angle,pitch:base.pitch+state.pitch,radius:base.r*state.radius}
 }
 return {state,down,up,move,scale,rotate,tilt,reset,clear,pose,get active(){return points.size>0}}
}
// Continuous height envelope around the curved cabin avoids lateral orbit snaps.
export function avoidRoof(eye){
 const d=Math.hypot(eye.x-15.73,(eye.z+87)*1.17);
 if(d<3.6)eye.y=Math.max(eye.y,Math.min(8.67,4.35+5.25*Math.pow(1-d/3.6,1.52)))
}
