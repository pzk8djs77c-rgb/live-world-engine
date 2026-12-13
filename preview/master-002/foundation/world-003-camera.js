// WORLD-001A.2: map-style touch controls, independent of renderer.
export function createCamera(){
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const state={x:0,z:0,angle:0,pitch:0,radius:1,mode:"touch",manual:false};
 const points=new Map();let reference=null,base=null;
 function clear(){points.clear();reference=null}
 function reset(){Object.assign(state,{x:0,z:0,angle:0,pitch:0,radius:1,manual:false});base=null;clear()}
 function snap(){const p=[...points.values()];if(!p.length)return null;if(p.length===1)return {...p[0],n:1};const dx=p[1].x-p[0].x,dy=p[1].y-p[0].y;return {x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,d:Math.max(8,Math.hypot(dx,dy)),a:Math.atan2(dy,dx),n:2}}
 function down(id,x,y){if(points.size>=2||points.has(id))return false;points.set(id,{x,y});reference=snap();return true}
 function up(id){if(points.delete(id))reference=snap()}
 function scale(f){if(Number.isFinite(f)&&f>0){const r=base?.r??30;state.radius=clamp(state.radius*f,7/r,72/r);state.manual=true}}
 function rotate(a){state.angle=Math.atan2(Math.sin(state.angle+a),Math.cos(state.angle+a));state.manual=true}
 function tilt(){const current=clamp((base?.pitch??.21)+state.pitch,.16,1.24);const next=current<.45?.72:current<.95?1.18:.25;state.pitch=next-(base?.pitch??.21);state.manual=true}
 function pan(dx,dy,ctx){
  const k=2*ctx.radius*Math.tan(ctx.fov*Math.PI/360)/Math.max(1,ctx.height);
  const a=ctx.angle,vertical=dy/Math.max(.4,Math.sin(ctx.pitch??.5));
  state.x+=(-dx*Math.cos(a)-vertical*Math.sin(a))*k;
  state.z+=(dx*Math.sin(a)-vertical*Math.cos(a))*k;
  if(base){state.x=clamp(state.x,-95-base.x,99-base.x);state.z=clamp(state.z,-88-base.z,65-base.z)}
  else{state.x=clamp(state.x,-110,110);state.z=clamp(state.z,-110,110)}
 }
 function move(id,x,y,ctx){
  if(!points.has(id))return;
  points.set(id,{x,y});const next=snap(),old=reference;reference=next;
  if(!old||!next||old.n!==next.n)return;
  pan(next.x-old.x,next.y-old.y,ctx);
  if(next.n===2&&old.d>12&&next.d>12){scale(old.d/next.d);rotate(Math.atan2(Math.sin(next.a-old.a),Math.cos(next.a-old.a)))}
  state.manual=true;
 }
 function pose(config,portrait){
  base={x:config.aim[0]+(portrait?.68:0),z:config.aim[2],r:config.r*(portrait?1.12:1),pitch:config.pitch};
  state.x=clamp(state.x,-95-base.x,99-base.x);state.z=clamp(state.z,-88-base.z,65-base.z);
  state.radius=clamp(state.radius,7/base.r,72/base.r);
  state.pitch=clamp(state.pitch,.16-base.pitch,1.24-base.pitch);
  return {x:base.x+state.x,y:config.aim[1],z:base.z+state.z,angle:config.angle+state.angle,pitch:base.pitch+state.pitch,radius:base.r*state.radius};
 }
 return {state,down,up,move,scale,rotate,tilt,reset,clear,pose,get active(){return points.size>0}};
}
