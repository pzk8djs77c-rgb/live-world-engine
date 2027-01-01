import {cadence} from '../../preview/master-002/golden/continuity/cadence.js'
import {localIndex} from '../../preview/master-002/golden/continuity/neighbours.js'
import assert from 'node:assert/strict'
for(const [range,hz] of [[15,60],[55,24],[120,12]]){
 const tick=cadence(.31)
 let time=0,count=0
 for(let i=0;i<600;i++){
  const dt=tick(1/60,range**2,false)
  if(dt!=null){count++;time+=dt}
 }
 assert.equal(count,hz*10)
 assert(Math.abs(time+tick(0,1,true)-10)<1e-8)
 console.log({range,count,time})
}
const people=Array.from({length:500},(_,id)=>({id,x:Math.sin(id)*80,z:Math.cos(id*3)*38}))
const lookup=localIndex(people)
let checked=0
for(const {x,z} of people)for(const r of [3,7]){
 const filter=p=>Math.hypot(x-p.x,z-p.z)<r
 const candidates=lookup(x,z,r)
 assert.deepEqual(candidates.filter(filter),people.filter(filter))
 checked+=candidates.length
}
console.log({checked,full:500000})
