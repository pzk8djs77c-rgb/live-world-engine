// B2: shared layout for the two restored regional villages. Presentation only.
// Coordinates are derived from the exact house dimensions and placements in A3a.
import {sites,lots} from '../foundation/world-art-001a-villages.js';
import {world} from './world255.js';
import {liveHomes} from '../foundation/buildings.js';
import {farmLots,yard} from '../foundation/live-layout.js';
const {sin,cos,hypot,abs,min,max}=Math;

export function regionalLayout(region,count=4){
 const site=sites.find(s=>s.region===region);if(!site||region===1)throw Error('Regional layout');
 const houses=lots.slice(0,count).map(([dx,dz],i)=>{
  const w=region===2?3.92:3.58,h=4+(i%3)*.35,d=region===2?3.84:3.67;
  const yaw=region===2?[.06,-.063,.196,-.19][i]:[.24,-.26,.46,-.35][i];
  if(region===3){dx+=i<2?(i?.37:-.62):i===2?-.69:.55;dz+=i===2?.472:i===0?-.44:0}
  if(region===2){dx+=i===2?-.29:i===3?.29:0;dz+=i===1?-.426:i===2?.23:0}
  const canonical=[site.x+dx,site.z+dz],p=world(...canonical);
  const a=abs(cos(yaw))*w/2+abs(sin(yaw))*d/2+.18;
  const b=abs(sin(yaw))*w/2+abs(cos(yaw))*d/2+.18;
  return {i,canonical,p,w,h,d,yaw,box:[p[0]-a,p[1]-b,p[0]+a,p[1]+b],
   door:[p[0]+sin(yaw)*((b+.18)/cos(yaw)),p[1]+cos(yaw)*((b+.18)/cos(yaw))]};
 });
 const station=(key,dx,dz,name,w,h,d,stage,tool,item,offset=[0,1.1])=>{
  const canonical=[site.x+dx,site.z+dz],p=world(...canonical);
  return {key,canonical,p,name,w,h,d,stage,tool,item,work:[p[0]+offset[0],p[1]+offset[1]],box:[p[0]-w/2-.16,p[1]-d/2-.16,p[0]+w/2+.16,p[1]+d/2+.16]};
 };
 const stations=[
  station('wood',-6.1,-.4,'TreeStump',.9,.55,.9,'chop','axe','logs',[.85,0]),
  station('craft',6.1,-1.37,'Crate',1,.85,1,'repair','mallet','boards',[-.88,0]),
  station('field',-4.9,-4.7,'Plant_1',1.25,.6,1.1,'garden','hoe','harvest',[0,.95]),
  station('market',-1.42,5.38,'MarketStand_1',2.27,2.72,1.66,'sort',null,'basket',[0,1.2]),
  station('water',5.36,2.45,'Well',1.36,2.13,1.36,'draw',null,'bucket',[1,0]),
  station('rest',3.04,-5.24,'Bench_1',1.35,.95,.8,'sit',null,null,[0,-.8]),
  station('haul',6.2,3.8,'WoodLog',1.25,.55,.9,'unload',null,'logs',[0,.85])
 ];
 const [x,z]=world(site.x,site.z);
 const blockers=[...houses.map(h=>h.box),...stations.map(s=>s.box)];
 // Central landmark at the original highstreet anchor.
 const [lx,lz]=world(site.x,site.z-6.93),lw=region===2?3.7:5.8;
 for(const s of [-1,1]){const cx=lx+s*(region===2?1.31:2.6),a=region===2?.41:1.284;blockers.push([cx-a,lz-1.92,cx+a,lz+1.92])}
 // Market meeting takes place off the route and away from the vendor mesh.
 const meetings=[[x-.72,z+.05],[x+.72,z+.05]];
 const storage=[x+.72,z+5.1];
 return {region,site,houses,stations,blockers,meetings,storage};
}

export function coreLayout(count=2,farms=1){
 const site={region:0,name:'Ивовый Брод',x:-6,z:1};
 const houses=liveHomes.slice(0,count).map(([x,z,w,h,d,yaw],i)=>{
  if(i===7)x-=.34;
  if(i===10)x-=.72;
  w=i===0?4.15:max(w,2.94);
  d=i===0?3.58:i%3===2?3.94:max(d,2.86);
  const p=world(x,z),a=abs(cos(yaw))*w/2+abs(sin(yaw))*d/2+.18,b=abs(sin(yaw))*w/2+abs(cos(yaw))*d/2+.18;
  const reach=max(d/2+.92,min(a/Math.max(.001,abs(sin(yaw))),b/Math.max(.001,abs(cos(yaw))))+.12);
  return {i,canonical:[x,z],p,w,h:h*1.35,d,yaw,box:[p[0]-a,p[1]-b,p[0]+a,p[1]+b],
   door:[p[0]+sin(yaw)*reach,p[1]+cos(yaw)*reach]};
 });
 const station=(key,canonical,name,w,h,d,stage,tool,item,offset=[0,1])=>{
  const p=world(...canonical);
  return {key,canonical,p,name,w,h,d,stage,tool,item,work:[p[0]+offset[0],p[1]+offset[1]],box:[p[0]-w/2-.16,p[1]-d/2-.16,p[0]+w/2+.16,p[1]+d/2+.16]};
 };
 const [fx,fz,fw,fd]=farmLots[0];
 const stations=[
  station('wood',[-19.7,-4.6],'TreeStump',.9,.55,.9,'chop','axe','logs',[.9,0]),
  station('craft',[yard[0],yard[1]],'Crate',1,.85,1,'repair','mallet','boards',[0,1]),
  ...(farms>0?[station('field',[fx,fz+fd/2+.25],'Plant_1',.8,.55,.65,'garden','hoe','harvest',[0,.85])]:[]),
  station('market',[-2.65,6.45],'MarketStand_1',2.52,2.76,1.69,'sort',null,'basket',[0,1.2]),
  station('water',[-5.7,6.34],'Well',1.36,2.13,1.36,'draw',null,'bucket',[1,0]),
  station('rest',[-9.96,3.8],'Bench_1',1.35,.95,.8,'sit',null,null,[0,-.8]),
  station('haul',[-17,4.8],'WoodLog',1.25,.55,.9,'unload',null,'logs',[0,.85])
 ];
 const [lx,lz]=world(-9.45,-3.65);
 const blockers=[...houses.map(h=>h.box),...stations.map(s=>s.box),[lx-1.4,lz-1.4,lx+1.4,lz+1.4]];
 if(count===2)blockers.push(coreLayout(3,farms).houses[2].box);
 const meetings=[world(-6.3,7.5),world(-5,7.5)],storage=world(-16.5,5.8);
 return {region:0,site,houses,stations,blockers,meetings,storage};
}

export function clearPoint(p,boxes){
 return !boxes.some(([a,b,c,d])=>p[0]>a&&p[0]<c&&p[1]>b&&p[1]<d);
}
// Exact line-vs-AABB slab intersection. Boundary corners are outside padding.
export function clearSegment(a,b,boxes){
 for(const [x,z,u,v] of boxes){
  let lo=0,hi=1;
  for(const [i,l,h] of [[0,x,u],[1,z,v]]){
   const d=b[i]-a[i];
   if(abs(d)<1e-9){if(a[i]<=l||a[i]>=h){lo=2;break}}
   else{const p=(l-a[i])/d,q=(h-a[i])/d;lo=max(lo,min(p,q));hi=min(hi,max(p,q))}
  }
  if(lo<hi-1e-7&&lo<1&&hi>0)return false;
 }
 return true;
}
export function navigator(layout){
 const boxes=layout.blockers;
 const corners=boxes.flatMap(([a,b,c,d])=>[[a-.06,b-.06],[a-.06,d+.06],[c+.06,b-.06],[c+.06,d+.06]]).filter(p=>clearPoint(p,boxes));
 const graph=corners.map((a,i)=>corners.map((b,j)=>i!==j&&clearSegment(a,b,boxes)?hypot(a[0]-b[0],a[1]-b[1]):Infinity));
 return (from,to)=>{
  if(!clearPoint(from,boxes)||!clearPoint(to,boxes))return null;
  let points=[from,to];
  if(!clearSegment(from,to,boxes)){
   const n=corners.length,dist=Array(n).fill(Infinity),prev=Array(n).fill(-1),done=new Set();
   for(let i=0;i<n;i++)if(clearSegment(from,corners[i],boxes))dist[i]=hypot(from[0]-corners[i][0],from[1]-corners[i][1]);
   let end=-1,best=Infinity;
   for(let step=0;step<n;step++){
    let i=-1;for(let j=0;j<n;j++)if(!done.has(j)&&(i<0||dist[j]<dist[i]))i=j;
    if(i<0||dist[i]>=best||!Number.isFinite(dist[i]))break;done.add(i);
    if(clearSegment(corners[i],to,boxes)){
     const d=dist[i]+hypot(to[0]-corners[i][0],to[1]-corners[i][1]);if(d<best){best=d;end=i}
    }
    for(let j=0;j<n;j++)if(!done.has(j)&&dist[i]+graph[i][j]<dist[j]){dist[j]=dist[i]+graph[i][j];prev[j]=i}
   }
   if(end<0)return null;
   const path=[];for(let i=end;i>=0;i=prev[i])path.push(corners[i]);
   points=[from,...path.reverse(),to];
  }
  const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  const length=lengths.at(-1);
  return {points,length,at(t){
   const d=max(0,min(1,t))*length;let i=1;while(i<points.length-1&&lengths[i]<d)i++;
   const a=points[i-1],b=points[i],f=(d-lengths[i-1])/max(1e-8,lengths[i]-lengths[i-1]);
   return {x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])};
  }};
 }
}
