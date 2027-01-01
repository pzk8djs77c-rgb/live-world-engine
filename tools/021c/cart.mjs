import assert from 'node:assert/strict'
import {world,distance,roads} from '../../preview/master-002/golden/world255.js'
import {roundBends} from '../../preview/master-002/golden/placement270.js'
const road=roundBends(roads[3].map(p=>world(...p)))
async function measure(enabled){
 globalThis.location={search:'?cart021c='+Number(enabled)}
 const {commerce}=await import('../../preview/master-002/golden/continuity/wayside.js?cart='+enabled)
 const peak=[0,0,0,0],step=[0,0,0,0]
 let previous
 for(let day=1;day<=2;day++)for(let i=0;i<1200;i++){
  const {actors,delivery}=commerce({day,dayFraction:i/1200})
  const list=[delivery,...actors.slice(0,3)]
  list.forEach((p,j)=>{
   if(delivery.load==='road')peak[j]=Math.max(peak[j],distance(p.x,p.z,road))
   if(previous)step[j]=Math.max(step[j],Math.hypot(p.x-previous[j].x,p.z-previous[j].z))
  })
  previous=list
 }
 return {peak,step}
}
const old=await measure(false),next=await measure(true)
console.log({old,next})
assert(next.peak[0]<.08&&next.peak[3]<1.1)
assert(next.peak[2]<old.peak[2])
assert(next.step.every(d=>d<.3))
