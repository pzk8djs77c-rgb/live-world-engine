import assert from 'node:assert/strict';
import {canopyCut} from '../preview/master-002/foundation/smart-canopy-181.js';
let count=0;
for(let i=0;i<32;i++){
 const a=i*Math.PI/16,eye=[Math.cos(a)*12,5,Math.sin(a)*12],aim=[0,3,0];
 const d=aim.map((v,j)=>v-eye[j]),p=f=>eye.map((v,j)=>v+d[j]*f);
 assert(canopyCut(eye,eye,aim)>.99);assert(canopyCut(p(.45),eye,aim)>.99);assert(canopyCut(aim,eye,aim)<.001);assert(canopyCut(p(1.3),eye,aim)<.001);
 assert(canopyCut([eye[0]+30,15,eye[2]+30],eye,aim)<.001);
 for(let j=0;j<=100;j++){const v=canopyCut(p(j/100),eye,aim);assert(Number.isFinite(v)&&v>=0&&v<=1);count++}
}
assert.equal(canopyCut([0,0,0],[0,0,0],[0,0,70]),0);assert.equal(canopyCut([0,0,0],[0,0,0],[0,0,0]),0);
console.log(count+' reference samples passed');
