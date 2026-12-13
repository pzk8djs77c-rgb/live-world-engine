// WORLD-001A: bounded camera controller, independent of simulation and rendering.
export function createCamera(){
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const state={x:0,z:0,angle:0,pitch:0,radius:1,mode:"orbit",manual:false};
 const points=new Map();let reference=null;
 function clear(){points.clear();reference=null}
 function reset(){Object.assign(state,{x:0,z:0,angle:0,pitch:0,radius:1,manual:false});clear()}
 function snap(){const p=[...points.values()].slice(0,2);if(!p.length)return null;if(p.length===1)return {x:p[0].x,y:p[0].y,n:1};return {x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,d:Math.max(8,Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)),n:2}}
 function down(id,x,y){if(points.size>=2||points.has(id))return false;points.set(id,{x,y});reference=snap();return true}
 function up(id){if(points.delete(id))reference=snap()}
 function scale(f){if(Number.isFinite(f)&&f>0){state.radius=clamp(state.radius*f,.42,2.4);state.manual=true}}
 function pan(dx,dy,ctx){
  const k=2*ctx.radius*Math.tan(ctx.fov*Math.PI/360)/Math.max(1,ctx.height);
  const a=ctx.angle;
  state.x=clamp(state.x+(-dx*Math.cos(a)+dy*Math.sin(a))*k,-42,42);
  state.z=clamp(state.z+(dx*Math.sin(a)+dy*Math.cos(a))*k,-42,42);
 }
 function move(id,x,y,ctx){
  if(!points.has(id))return;
  points.set(id,{x,y});const next=snap(),old=reference;reference=next;
  if(!old||!next||old.n!==next.n)return;
  const dx=next.x-old.x,dy=next.y-old.y;
  if(next.n===2){pan(dx,dy,ctx);scale(old.d/next.d)}
  else if(state.mode==="pan"){pan(dx,dy,ctx)}
  else{state.angle=(state.angle-dx*.006)%(2*Math.PI);state.pitch=clamp(state.pitch+dy*.004,-1.2,1.2)}
  state.manual=true;
 }
 function pose(config,portrait){
  const x=clamp(config.aim[0]+(portrait?.68:0)+state.x,-30,24);
  const z=clamp(config.aim[2]+state.z,-29,13);
  return {x,y:config.aim[1],z,angle:config.angle+state.angle,pitch:clamp(config.pitch+state.pitch,.16,1.24),radius:clamp(config.r*(portrait?1.12:1)*state.radius,7,48)};
 }
 return {state,down,up,move,scale,reset,clear,pose};
}
