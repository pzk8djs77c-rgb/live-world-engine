import assert from 'node:assert/strict';
import {X,Z,extent,cells,floor,geometry,waterGeometry,deckSegments,routeHeight,waterLevel,northWeight} from '../../preview/master-002/golden/terrain255.js';
import {floor as old} from '../../preview/master-002/golden/land252.js';
import {world,local,stops} from '../../preview/master-002/golden/world255.js';
import {shore} from '../../preview/master-002/foundation/wilds245.js';
import {routeFor,pointAt} from '../../preview/master-002/foundation/roads230.js';
let samples=0,northSamples=0,northError=0,maxGrade=0,deckJoin=0,wetRoadSamples=0;
for(let z=-4;z<=49;z+=.37)for(let x=-5;x<=30;x+=.41){
 const a=X.findIndex(v=>v>x)-1,b=Z.findIndex(v=>v>z)-1;
 if(a<0||b<0)continue;
 if([X[a],X[a+1]].every(u=>[Z[b],Z[b+1]].every(v=>northWeight(u,v,shore(...local(u,v)))===1))){
  northSamples++;northError=Math.max(northError,Math.abs(old(x,z)-floor(x,z)));
 }
}
assert(northSamples>1000);assert(northError<.00002,'Protected north height regression');
for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(a!==b)for(const risk of [false,true]){
 const route=routeFor(a,b,risk);assert(route);let last;
 for(let d=0;d<=route.length;d+=.3){
  const p=pointAt(route,d),[x,z]=world(p.x,p.z),y=routeHeight(p);
  assert(Number.isFinite(y));samples++;
  if(!p.onBridge&&y<waterLevel)wetRoadSamples++;
  if(last){const grade=Math.abs(y-last.y)/Math.max(.00001,Math.hypot(x-last.x,z-last.z));
   if(last.bridge!==p.onBridge)deckJoin=Math.max(deckJoin,Math.abs(y-last.y));
   else if(!p.onBridge)maxGrade=Math.max(maxGrade,grade);
  }
  last={x,z,y,bridge:p.onBridge};
 }
}
const all=[...cells()],picked=new Set();
for(const [,x,z] of Object.values(stops)){
 const [u,v]=world(x,z);
 const t=all.find(q=>u>=X[q.i]&&u<=X[q.i1]&&v>=Z[q.j]&&v<=Z[q.j1]);assert(t);picked.add(t);
}
let triangles=0,waterTriangles=0,geometryError=0,wetError=0;
for(const t of picked){
 const g=geometry(t),p=g.attributes.position,idx=g.index.array;
 triangles+=idx.length/3;
 for(let k=0;k<idx.length;k+=3){
  const [a,b,c]=[idx[k],idx[k+1],idx[k+2]];
  const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3,y=(p.getY(a)+p.getY(b)+p.getY(c))/3;
  geometryError=Math.max(geometryError,Math.abs(y-floor(x,z)));
 }
 const water=waterGeometry(g);
 if(water){const w=water.attributes.position;waterTriangles+=w.count/3;
  for(let k=0;k<w.count;k++){
   wetError=Math.max(wetError,floor(w.getX(k),w.getZ(k))-waterLevel);
   assert(Math.abs(w.getY(k)-waterLevel)<.00001);
  }water.dispose();
 }g.dispose();
}
assert(geometryError<.001,'Mesh and sampler disagree');assert(wetError<.001,'Water crosses above bank');assert(waterTriangles>0);
const bridges=deckSegments();assert(bridges.length>0);
console.log('TERRAIN255 '+JSON.stringify({extent,lattice:[X.length,Z.length],cells:all.length,sampledCells:picked.size,triangles,waterTriangles,geometryError,wetError,northSamples,northError,routeSamples:samples,deckSegments:bridges.length,maxGrade,deckJoin,wetRoadSamples,routeAlignmentAccepted:false,browser:false,device:false}));
