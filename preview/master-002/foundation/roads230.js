import {spurs} from './routes230.js';
import * as T from './vendor/three.module.min.js';
import {ground,river,halfWidth} from './land.js';
import {surface,shore} from './wilds230.js';

export const regionNames=['Ивовый Брод','Северный лес','Речная долина','Каменный край'];
const z=6.25,span=halfWidth(z)+1.55,center=river(z);
const bridge=Array.from({length:49},(_,i)=>{
 const u=-(span+1.43)+2*(span+1.43)*i/48,x=center+u*Math.cos(-.11),v=z-u*Math.sin(-.11);
 const edge=span+1.43,sign=Math.sign(u)||1;
 const endX=center+sign*edge*Math.cos(-.11),endZ=z-sign*edge*Math.sin(-.11);
 const y=Math.abs(u)<=span?1.14+Math.cos(u/span*Math.PI*.5):1.14+(ground(endX,endZ)+.075-1.14)*(Math.abs(u)-span)/1.43;
 return [x,v,y];
});
const hub=[-8,4.7],north=[38,-62],south=[-26,54],stone=[81,-10];
// Sample the same deck height for wheel placement, footfall and planks.
function deck(points){
 const out=[];
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-z)/.38);
  for(let j=0;j<n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n,y=surface(a,b);
   out.push(shore(a,b)<2.5&&y<.88?[a,b,Math.max(.83,y+.04)]:[a,b]);
  }
 }
 return [...out,points.at(-1)];
}
export const edges=[
 [2,3,deck(spurs[6])],
 [0,1,[hub,[-5.5,4.8],[-1.3,4.7],...bridge,[12,7],[14,2],[14,-12],[14,-26],[14,-49],[17,-55],[30,-60],[32,-62],north]],
 [0,2,[hub,[-12,5],[-13,14],[-13,26],[-15,33],[-23,39],[-26,48],south]],
 [1,3,[north,[43,-62],[49,-62],[66,-46],[78,-32],[81,-15],stone]]
];
const graph=Array.from({length:4},()=>[]);
for(const [a,b,p] of edges){graph[a].push({to:b,points:p});graph[b].push({to:a,points:p.slice().reverse()})}
export function buildRoute(a,b,risk=false){
 if(a===b||!graph[a]||!graph[b])return null;
 const queue=[{id:a,points:[],cost:0}],seen=new Set();let pts;
 while(queue.length){
  queue.sort((a,b)=>a.cost-b.cost);
  const q=queue.shift();if(seen.has(q.id))continue;seen.add(q.id);
  if(q.id===b){pts=q.points;break}
  for(const e of graph[q.id]){
   let cost=0;
   for(let i=1;i<e.points.length;i++)cost+=Math.hypot(e.points[i][0]-e.points[i-1][0],e.points[i][1]-e.points[i-1][1]);
   if(risk&&q.id+e.to===4)cost+=420;
   queue.push({id:e.to,cost:q.cost+cost,points:q.points.concat(q.points.length?e.points.slice(1):e.points)});
  }
 }
 if(!pts||pts.length<2)return null;
 const segments=[];let length=0;
 for(let i=1;i<pts.length;i++){
  const p=pts[i-1],q=pts[i],d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<=0)continue;
  segments.push({p,q,start:length,end:length+d});length+=d;
 }
 return {segments,length};
}
const routes=new Map();
export function routeFor(a,b,risk=false){const key=a+':'+b+':'+risk;if(!routes.has(key))routes.set(key,buildRoute(a,b,risk));return routes.get(key)}
export function pointAt(route,distance){
 if(!route||!Number.isFinite(distance))return null;
 const d=Math.max(0,Math.min(route.length,distance));
 let lo=0,hi=route.segments.length-1;
 while(lo<hi){const mid=(lo+hi)>>1;if(route.segments[mid].end<d)lo=mid+1;else hi=mid}
 const {p,q,start,end}=route.segments[lo],t=(d-start)/(end-start),x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;
 const onBridge=p.length===3&&q.length===3;
 const y=onBridge?p[2]+(q[2]-p[2])*t:surface(x,z);
 return {x,z,y,yaw:Math.atan2(q[0]-p[0],q[1]-p[1]),onBridge};
}
export function replay(events,day,fraction,conditions={}){
 const out=[];
 for(const e of Array.isArray(events)?events:[]){
  const progress=day-e.day+Math.max(0,Math.min(.999999,fraction));
  if(!Number.isFinite(progress)||progress<0||progress>=2)continue;
  const returning=progress>=1,from=returning?e.woodId:e.foodId,to=returning?e.foodId:e.woodId;
  const key=e.id+':'+day;
  if(conditions.decisions&&!conditions.decisions.has(key))conditions.decisions.set(key,!!conditions.danger);
  const route=routeFor(from,to,conditions.decisions?.get(key)??conditions.danger);if(!route)continue;
  const f=progress%1,hold=conditions.storm?.17:.065;
  const u=f<.42?f:f<.42+hold?.42:.42+.58*(f-.42-hold)/(.58-hold),d=u*route.length,p=pointAt(route,d);
  if(!p)continue;
  out.push({...p,id:e.id,from,to,returning,cargo:returning?'wood':'food',amount:returning?e.wood:e.food,progress:u,route,distance:d});
 }
 return out.sort((a,b)=>a.id-b.id).slice(0,12);
}
export function validateRoutes(){
 let samples=0,minDry=Infinity,maxGrade=0;
 for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(a!==b){
  const route=routeFor(a,b);if(!route)throw Error('Missing route');
  let prior=null;const n=Math.ceil(route.length/.2);
  for(let i=0;i<=n;i++){
   const p=pointAt(route,route.length*i/n);samples++;
   if(!Number.isFinite(p.x+p.y+p.z))throw Error('Nonfinite route');
   if(!p.onBridge){const s=shore(p.x,p.z);minDry=Math.min(minDry,s);if(s<.55)throw Error('Wet land route '+a+':'+b)}
   if(prior&&!p.onBridge&&!prior.onBridge)maxGrade=Math.max(maxGrade,Math.abs(p.y-prior.y)/Math.max(.001,Math.hypot(p.x-prior.x,p.z-prior.z)));
   prior=p;
  }
 }
 return {samples,minDry,maxGrade};
}
export function createCaravans(scene){
 const LIMIT=3,root=new T.Group();scene.add(root);
 const obj=new T.Object3D(),color=new T.Color(),box=new T.BoxGeometry(1,1,1),wheel=new T.CylinderGeometry(.15,.15,.07,10),head=new T.IcosahedronGeometry(.11,1),body=new T.CylinderGeometry(.11,.15,.38,6);
 wheel.rotateZ(Math.PI/2);
 const mat=(c)=>new T.MeshLambertMaterial({color:c});
 function mesh(geo,material,count){const m=new T.InstancedMesh(geo,material,count);m.count=0;m.frustumCulled=false;root.add(m);return m}
 const deck=mesh(box,mat(0x98633f),LIMIT),wheels=mesh(wheel,mat(0x533b2a),LIMIT*4),load=mesh(box,mat(0xffffff),LIMIT*2),people=mesh(body,mat(0x426e75),LIMIT),heads=mesh(head,mat(0xe4b98e),LIMIT);
 function put(m,n,p,dx,dy,dz,sx=1,sy=1,sz=1){const a=p.yaw,c=Math.cos(a),s=Math.sin(a);obj.position.set(p.x+dx*c+dz*s,p.y+dy,p.z-dx*s+dz*c);obj.rotation.set(0,a,0);obj.scale.set(sx,sy,sz);obj.updateMatrix();m.setMatrixAt(n,obj.matrix)}
 const decisions=new Map();let cached=null,lastDay=-1,lastFraction=-1,all=[];
 function finish(m,n){m.count=n;m.instanceMatrix.needsUpdate=true}
 return (events,day,fraction,camera,snow=0,conditions)=>{
  if(cached!==events||lastDay!==day||lastFraction!==fraction){cached=events;lastDay=day;lastFraction=fraction;if(decisions.size>64)decisions.clear();all=replay(events,day,fraction,{...conditions,decisions})}
  const near=all.map(p=>({p,d:Math.hypot(camera.position.x-p.x,camera.position.z-p.z)})).filter(q=>q.d<52).sort((a,b)=>a.d-b.d||a.p.id-b.p.id).slice(0,LIMIT);
  let i=0;
  for(const {p:raw} of near){
   const p={...raw,y:raw.y+(raw.onBridge?.025:.035+snow*.12)};
   put(deck,i,p,0,.24,0,.48,.12,.74);
   for(let j=0;j<4;j++)put(wheels,i*4+j,p,j%2?.265:-.265,.15,j<2?.25:-.25);
   for(let k=0;k<2;k++){put(load,i*2+k,p,0,.39,k?.18:-.18,.38,.22,.29);load.setColorAt(i*2+k,color.set(raw.returning?0x80552f:0xd9b66f))}
   const guide=pointAt(raw.route,raw.distance+.75),g={...guide,y:guide.y+(guide.onBridge?.02:snow*.12)};
   put(people,i,g,0,.23,0);put(heads,i,g,0,.48,0);i++;
  }
  finish(deck,i);finish(wheels,i*4);finish(load,i*2);finish(people,i);finish(heads,i);
  if(load.instanceColor)load.instanceColor.needsUpdate=true;
  return {active:all,visible:i};
 };
}
