import assert from 'node:assert/strict';
import {insideBox,segmentBox,solveCamera} from '../preview/master-002/foundation/life212/collision.js';
const flat=()=>0,box={min:[-1,0,2],max:[1,3,4]},boxes=[box,{min:[-4,0,-1],max:[-2.8,5,0]},{min:[2.8,0,-2],max:[3.35,4,-1.45]}];
assert.equal(segmentBox([0,1,0],[0,1,7],box)[0],2/7);assert.equal(segmentBox([2,1,0],[2,1,7],box),null);assert(insideBox([0,1,3],box));assert(!solveCamera([4,3,0],[0,1,0],[box],flat).adjusted);
let n=0;for(let i=0;i<360;i+=2)for(let j=0;j<12;j++){const a=i*Math.PI/180,r=7+j*.55,q=solveCamera([Math.sin(a)*r,1.5+j*.13,Math.cos(a)*r],[0,1,0],boxes,flat);assert(q.eye.every(Number.isFinite)&&q.tests<=15);assert(!boxes.some(b=>insideBox(q.eye,b)));assert(q.eye[1]>=1.4);assert.equal(q.blocked,0);n++}
assert(!insideBox(solveCamera([0,1,3],[0,1,3],[box],flat).eye,box));assert(solveCamera([0,2,7],[0,1,0],[box],(x,z)=>z>3?2:0).eye[1]>=3.4);console.log(n+' local orbit cases passed');
