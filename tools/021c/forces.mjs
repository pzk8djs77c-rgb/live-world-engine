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
for(let i=0;i<395;i++){
 s.day=1+Math.floor(i/240);s.dayFraction=i%240/240
 const d=sim.frame(s,{},{index:1}).find(p=>p.kind==='dragon')
 for(let j=0;j<6;j++){
  step.fraction=j/6
  const p=step(d,1/24,(i+j/6)*.25)
  if(d.state==='flying')frames.push(p)
 }
}
const range=k=>[Math.min(...frames.map(a=>a[k])),Math.max(...frames.map(a=>a[k]))]
const speeds=range('speed')
const glide=frames.filter(a=>a.flap<.24).length
const clearance=Math.min(...frames.map(a=>a.y-tread(a.x,a.z)))
console.log({speeds,glide,clearance,frequencies:range('frequency'),z:range('z'),x:range('x'),y:range('y'),banks:range('bank')})
if(process.env.VERBOSE) console.table(frames.filter((_,i)=>!(i%24)||i===frames.length-1).map(a=>Object.fromEntries(['x','z','y','yaw','speed','climb','flap','alpha'].map(k=>[k,a[k].toFixed(2)]))))
assert(clearance>1&&speeds[0]>3&&speeds[1]<16&&glide>=35)
assert(frames.every(a=>a.lift>0&&a.drag>0&&Number.isFinite(a.climb+a.acceleration+a.windX+a.windZ)))
dispose(body);kit.dispose()
