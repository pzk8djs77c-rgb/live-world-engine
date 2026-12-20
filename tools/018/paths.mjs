import assert from 'node:assert/strict';
import {districts270,doorPaths} from '../../preview/master-002/golden/placement270.js';
import {roads,trails,line} from '../../preview/master-002/golden/world255.js';
import {floor,waterLevel,deckSegments} from '../../preview/master-002/golden/terrain255.js';
import {clearSegment,clearPoint} from '../../preview/master-002/golden/regional-layout255.js';
import {journey} from '../../preview/master-002/golden/trader268.js';
const paths=doorPaths();
assert.equal(paths.length,28);
for(const {points,layout:l} of paths)for(let i=2;i<points.length;i++)assert.ok(clearSegment(points[i-1],points[i],l.blockers));
for(const l of districts270.filter(l=>l.region!==1)){
 for(const p of [l.storage,...l.meetings,...l.stations.map(s=>s.work),...l.houses.map(h=>h.door)])assert.ok(clearPoint(p,l.blockers));
 for(let [i,[a,b,c,d]] of l.blockers.entries())for(let [e,f,g,h] of l.blockers.slice(i+1))assert.ok(c<=e||d<=f||a>=g||b>=h,'layout '+l.region);
 for(const p of [...roads,...trails])for(let q of line(p))assert.ok(clearPoint(q,l.blockers),'street '+q)
}
const deck=deckSegments(),ends=[];
for(const [i,{a,b}] of deck.entries()){
 if(deck[i-1]?.b!==a)ends.push(a);
 if(deck[i+1]?.a!==b)ends.push(b)
}
assert.equal(ends.length,6);
const mismatch=Math.max(...ends.map(([x,y,z])=>Math.abs(floor(x,z)-y)));
assert.ok(mismatch<.03);
let count=0,grade=0,climb=0;
for(const [k,path] of trails.entries()){
 let prev;
 for(const [x,z] of line(path)){
  const y=floor(x,z);assert.ok(y>waterLevel,'unbridged '+[x,z]);count++;
  if(prev){
   const g=Math.abs(y-prev[2])/Math.hypot(x-prev[0],z-prev[1]);
   grade=Math.max(grade,g);
   if(k>=trails.length-6)climb=Math.max(climb,g)
  }
  prev=[x,z,y]
 }
}
assert.ok(climb<.46);
for(let j=0;j<7200;j++){
 const {x,z,yaw}=journey(j<3600?1:2,j%3600/3600);
 for(let d of [-.79,0,.79,1.58,2.38]){
  const X=x+d*Math.sin(yaw),Z=z+d*Math.cos(yaw);
  for(const l of [districts270[0],districts270[2]])for(const [a,b,c,e] of l.blockers)
   assert.ok(Math.hypot(Math.max(a-X,0,X-c),Math.max(b-Z,0,Z-e))>.68,'caravan '+j)
 }
}
console.log({doors:paths.length,ends:ends.length,mismatch,count,grade,climb,journeys:2});
