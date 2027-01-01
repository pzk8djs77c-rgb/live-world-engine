import {encounters} from '../../preview/master-002/golden/continuity/encounters.js'
import {sortie,duration} from '../../preview/master-002/golden/continuity/range.js'
import {commerce} from '../../preview/master-002/golden/continuity/wayside.js'
import assert from 'node:assert/strict'
const watch=encounters(),actors=[
 {kind:'knight',id:'knight0',position:{x:-451,z:130}},
 {species:'deer',id:'deer',x:-356,z:120},
 {species:'bird',id:'bird',x:485,z:-352,y:9},
 {kind:'merchant',id:'seller',x:25,z:40},
 ...Array.from({length:6},(_,id)=>({id,region:0,projected:[-23,138],homeLot:0,activity:'work'}))]
const first=new Map()
for(let i=0;i<duration*10;i++){
 const a=watch.update(i/10,sortie(i/10),structuredClone(actors))
 for(const [k,q] of a)if(!first.has(k))first.set(k,i/10)
}
console.log([...first]);assert(first.size===10&&new Set(first.values()).size>6)
assert.equal(watch.update(duration+10,null,actors).size,0)
assert.equal(watch.update(duration+20,{x:-23,y:300,z:138},actors).size,0)
assert(commerce({day:1,dayFraction:.25}).markers.length>7)
