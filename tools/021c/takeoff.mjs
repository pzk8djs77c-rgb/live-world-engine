import assert from 'node:assert/strict'
import {T,V,materials,dispose} from '../../preview/master-002/golden/lair021/atelier.js'
import {dragon} from '../../preview/master-002/golden/lair021/dragon.js'
import {motion} from '../../preview/master-002/golden/lair021/flight.js'
import {tread} from '../../preview/master-002/golden/lair021/kinetics.js'
import {simulation020} from '../../preview/master-002/golden/runtime020.js'
const kit=materials(),model=dragon(new T.Group(),kit.mat)
const s={dayFraction:0,day:1,weather:'Ясно'}
const sim=simulation020({creatures019:true},s),step=motion(model,kit.uniforms),body=model.body
const frames=[]
for(let i=0;i<320;i++){
 s.day=1+Math.floor(i/240);s.dayFraction=i%240/240
 const d=sim.frame(s,{},{index:1}).find(p=>p.kind==='dragon')
 for(let j=0;j<6;j++){
  step.fraction=j/6
  const p=step(d,1/24,(i+j/6)*.25)
  if(p.launch)frames.push(p)
 }
}
const events=[p=>p.wings>.4,p=>p.compression>.97,p=>p.stroke>0,p=>p.air>.97]
const order=events.map(f=>frames.findIndex(f))
console.log({order,apron:frames[0].z,height:frames.at(-1).y,wind:frames.at(-1).wash})
assert(frames[0].z>26&&frames.at(-1).y>1.8&&frames.at(-1).wash>.97)
assert(order[0]>=0&&order.every((n,i)=>i===0||n>order[i-1]))
dispose(body);kit.dispose()
