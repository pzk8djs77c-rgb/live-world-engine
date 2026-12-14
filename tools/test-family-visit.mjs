import assert from 'node:assert/strict';
import {familyPair,familyScene} from '../preview/master-002/foundation/life190/family.js';
const roster=Array.from({length:16},(_,i)=>({p:{id:'R'+(i+1),household:'H'+Math.floor(i/4),homeLot:Math.floor(i/4),age:i%4<2?30:8},pose(t){return {x:.1*(i%4-1.5),z:0,yaw:0,activity:'social',inside:t>.73}}}));
let count=0;
for(let d=0;d<32;d++)for(let r=1;r<=3;r++){
 const reserved=new Set(roster.filter((a,i)=>(i+d)%5===0)),pair=familyPair(roster,reserved,d,r);
 assert(pair&&pair[0]!==pair[1]&&pair[0].p.household===pair[1].p.household&&!pair.some(a=>reserved.has(a)));assert(pair[0].p.age>=18&&pair[1].p.age<18);assert.deepEqual(familyPair(roster,reserved,d,r),pair);
 const sample=familyScene(pair);
 for(const name of ['spring','summer','autumn','winter']){
  const s={spring:0,summer:0,autumn:0,winter:0,[name]:1};assert.equal(sample(.519,s),null);assert.equal(sample(.805,s),null);assert.equal(sample(.65,s).occasion,name+'-play');let prev=null;
  for(let j=0;j<571;j++){const e=sample(.52+j*.0005,s);if(!e)continue;assert(e.poses.length===2&&e.item===null&&e.owner===null);for(let i=0;i<2;i++){const q=e.poses[i];assert([q.x,q.z,q.yaw].every(Number.isFinite));if(prev&&!q.inside&&!prev[i].inside)assert(Math.hypot(q.x-prev[i].x,q.z-prev[i].z)<.18)}prev=e.poses;count++;}
 }
}
assert.equal(familyPair(roster,new Set(roster),1,1),null);assert.equal(familyPair([],new Set(),1,1),null);assert.equal(familyPair(roster.map((a,i)=>({...a,p:{...a.p,household:'X'+i}})),new Set(),1,1),null);assert.equal(familyScene(familyPair(roster.filter(a=>a.p.age>=18),new Set(),1,1))(.65,{winter:1}).occasion,'family-talk');console.log(count+' household event samples passed');
