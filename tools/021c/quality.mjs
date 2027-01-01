import {adaptive,limiter} from '../../preview/master-002/golden/continuity/quality.js'
import assert from 'node:assert/strict'
const q=adaptive()
function run(dt,n,fps){
 for(let i=0;i<n;i++)q.sample(dt,fps)
 return q.index
}
assert.equal(run(16.7,100),0)
q.sample(544)
assert.equal(run(16.7,490),0)
q.reset()
for(let i=1;i<=3;i++){
 assert.equal(run(40,224),i-1)
 assert.equal(run(40,1),i)
}
for(let i=3;i>0;i--){
 assert.equal(run(16,7*188-1),i)
 assert.equal(run(16,1),i-1)
}
for(let i=0;i<30;i++)assert.equal(run(i%2?40:16,i%2?75:188),0)
assert.equal(run(33.33,1800,30),0)
q.reset();run(50,150);q.sample(0);assert.equal(run(50,100),0)
for(const fps of [30,40,60]){
 let last=1000,count=0
 const skip=limiter()
 for(let i=1;i<=600;i++){
  const t=1000+i*1000/60
  if(!skip(t,last,fps)){last=t;count++}
 }
 assert.equal(count,10*fps)
}
console.log('Spike 544 ignored. Secondary effects at 9 and 18 s, DPR at 27 s. Graceful restoration every 21 s. 30 mixed windows stable. 30/40/60 Hz limits verified.')
