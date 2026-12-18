import assert from 'node:assert/strict';
import {legacyBounds,expandedBounds,area,outside,newTrails,expansionStops,reservations,extensionHeight} from '../../preview/master-002/golden/expanse255.js';
import {world,local,limits,legacyLimits,stops} from '../../preview/master-002/golden/world255.js';
import {floor,extent,waterLevel} from '../../preview/master-002/golden/terrain255.js';
import {surface as oldSurface} from '../../preview/master-002/foundation/wilds245.js';
import {generateCell} from '../../preview/master-002/golden/forest255.js';
const ratio=area(expandedBounds)/area(legacyBounds);assert(ratio>=2);
let error=0,heightError=0,samples=0,dryArea=0,newDryArea=0,walkableArea=0,newWalkableArea=0;
const step=2;
for(let z=expandedBounds.minZ+1;z<expandedBounds.maxZ;z+=step)for(let x=expandedBounds.minX+1;x<expandedBounds.maxX;x+=step){
 const p=world(x,z),q=local(...p),h=floor(...p);
 error=Math.max(error,Math.hypot(q[0]-x,q[1]-z));assert(Number.isFinite(h));
 const outsideOld=outside(x,z)>0;
 if(!outsideOld)heightError=Math.max(heightError,Math.abs(extensionHeight(x,z)-oldSurface(x,z)));
 if(h>waterLevel+.2){
  dryArea+=step*step;if(outsideOld)newDryArea+=step*step;
  const grade=Math.max(Math.abs(floor(p[0]+1,p[1])-h),Math.abs(floor(p[0],p[1]+1)-h));
  if(grade<=.55){walkableArea+=step*step;if(outsideOld)newWalkableArea+=step*step}
 }
 samples++;
}
assert(error<1e-8&&heightError<1e-10);
const routes=[];
for(const [i,path] of newTrails.entries()){
 let count=0,wet=0,grade=0,maxStep=0,total=0;
 for(let k=1;k<path.length;k++){
  const a=path[k-1],b=path[k],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.7);
  let prev;
  for(let j=0;j<=n;j++){
   const t=j/n,x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1]),p=world(x,z),h=floor(...p);
   if(outside(x,z)>5){
    count++;if(h<=waterLevel+.15)wet++;
    if(prev){const d=Math.hypot(p[0]-prev[0],p[1]-prev[1]);grade=Math.max(grade,Math.abs(h-prev[2])/Math.max(d,1e-8));maxStep=Math.max(maxStep,Math.abs(h-prev[2]));total+=d}
   }
   prev=[...p,h];
  }
 }
 assert(count>20);routes.push({id:i,count,wet,grade,maxStep,lengthNew:total});
}
for(const [k,[label,x,z]] of Object.entries(expansionStops)){
 assert(stops[k]&&outside(x,z)>0);const p=world(x,z);
 assert(p[0]>limits[0]+5&&p[0]<limits[2]-5&&p[1]>limits[1]+5&&p[1]<limits[3]-5);assert(floor(...p)>waterLevel);
}
for(const r of reservations)assert(outside(r.x,r.z)>0);
let forestTrees=0,newTrees=0;
for(let j=Math.floor(expandedBounds.minZ/18);j<=Math.floor(expandedBounds.maxZ/18);j++)for(let i=Math.floor(expandedBounds.minX/18);i<=Math.floor(expandedBounds.maxX/18);i++){
 const {trees}=generateCell(i,j);forestTrees+=trees.length;
 for(const t of trees)if(outside(t.u,t.v)>0)newTrees++;
}
assert(newTrees>100);
console.log('EXPANSION255 '+JSON.stringify({legacyArea:area(legacyBounds),expandedArea:area(expandedBounds),ratio,samples,error,heightError,dryArea,newDryArea,walkableArea,newWalkableArea,forestTrees,newTrees,extent,limits,legacyLimits,routes,areaEstimateOnly:true,npcNavigationAccepted:false,device:false}));
