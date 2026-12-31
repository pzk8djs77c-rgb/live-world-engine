import {pursuit,views} from '../../preview/master-002/golden/lair021/chase.js'
import {locate} from '../../preview/master-002/golden/lair021/flight.js'
import {V} from '../../preview/master-002/golden/lair021/atelier.js'
import assert from 'node:assert/strict'
let n=0,min=Infinity
for(let portrait of [true,false]){
 const step=pursuit(),p=V(),q=V()
 for(let i=0;i<1215;i++){
  const t=i/60,d=locate({state:'flying',phaseSeconds:t})
  step(p,q,d,Math.floor(t/4.1)%views.length,portrait,7.65,.12,.19,t,1/60,0)
  min=Math.min(min,p.distanceTo(q));n++
 }
}
console.log({n,min});assert(min>9&&n>2400)
