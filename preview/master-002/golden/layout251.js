// Visual coordinates only. The canonical world, roster and clock remain unchanged.
export const clamp01=x=>Math.max(0,Math.min(1,x));
export function project(x,z){
 const t=clamp01((z-15)/7),f=t*t*(3-2*t);
 return [x+f*Math.max(-5,Math.min(5,(x-22)*.60)),z<=9?z:z<=22?9+(z-9)*23/13:32+(z-22)*1.6];
}
export function unproject(x,z){
 const Z=z<=9?z:z<=32?9+(z-9)*13/23:22+(z-32)/1.6;
 const t=clamp01((Z-15)/7),f=t*t*(3-2*t);
 // x mapping is monotone, piecewise linear.
 const d=x-22,L=5/.6+5*f;
 return [22+(Math.abs(d)>L?d-Math.sign(d)*5*f:d/(1+.6*f)),Z];
}
export const village=project(22,25);
export const lots=[-1,1].flatMap(sign=>[19.85,24.15].map(x=>{
 const [X,Z]=project(x,25+sign*2.15);
 return {x:X,z:Z,sign,sx:1.75,sy:1.65,sz:1.45,yaw:sign<0?0:Math.PI};
}));
export const roadLocal=[[-2,38],[1,32],[14,27],[18.19,25],[22,25],[28,25]];
export const lanesLocal=[[[22,19],[22,25],[22,33]]];
export const projectPath=p=>p.map(([x,z])=>project(x,z));
export function distance(x,z,path){
 let d=Infinity;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],u=b[0]-a[0],v=b[1]-a[1],t=clamp01(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v));
  d=Math.min(d,Math.hypot(x-a[0]-t*u,z-a[1]-t*v));
 }
 return d;
}
