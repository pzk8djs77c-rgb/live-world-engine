import assert from 'node:assert/strict';
import {cemeteryState,gravePlots,vampireState} from '../../preview/master-002/golden/cemetery255.js';
import {floor,waterLevel} from '../../preview/master-002/golden/terrain255.js';
import {world} from '../../preview/master-002/golden/world255.js';
import {manor} from '../../preview/master-002/foundation/geography243.js';
let samples=0,rising=0,walking=0,retreating=0,vampireWalk=0,maxDrift=0,minGround=Infinity;
for(let day=1;day<=30;day++){
 const count=new Set();
 for(let j=0;j<=1000;j++){
  const f=j/1000,states=cemeteryState(day,f);
  assert.equal(states.length,gravePlots.length);
  for(const [i,p] of states.entries()){
   const g=gravePlots[i];samples++;assert(p.height>=0&&p.height<=1);
   const d=Math.hypot(p.x-g.x,p.z-g.z);maxDrift=Math.max(maxDrift,d);assert(d<=2);
   const h=floor(p.x,p.z);minGround=Math.min(minGround,h);assert(h>waterLevel,'Grave or path underwater');
   if(f<.575||f>.956)assert.equal(p.stage,'buried');
   if(p.stage==='rise')rising++;
   if(p.stage==='wander'){walking++;count.add(p.id)}
   if(p.stage==='retreat')retreating++;
  }
  const v=vampireState(day,f);assert(v.projected.every(Number.isFinite));
  assert(Math.hypot(v.x-manor[0],v.z-manor[1])<8);
  if(!v.inside){vampireWalk++;assert(f>=.57&&f<.96)}
 }
 assert(count.size>=1);
}
assert(rising&&walking&&retreating&&vampireWalk);
console.log('CEMETERY255 '+JSON.stringify({samples,graves:gravePlots.length,rising,walking,retreating,vampireWalk,maxDrift,minGround,visualAccepted:false,canonicalWrites:false}));
