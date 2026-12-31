import assert from 'node:assert/strict'
import {T,V,materials,dispose} from '../../preview/master-002/golden/lair021/atelier.js'
import {dragon} from '../../preview/master-002/golden/lair021/dragon.js'
import {motion} from '../../preview/master-002/golden/lair021/flight.js'
import {tread} from '../../preview/master-002/golden/lair021/kinetics.js'
import {simulation020} from '../../preview/master-002/golden/runtime020.js'
const kit=materials(),model=dragon(new T.Group(),kit.mat)
const s={dayFraction:0,day:1,weather:'Ясно'}
const sim=simulation020({creatures019:true},s),step=motion(model,kit.uniforms),body=model.body
const feet=body.children.filter(q=>q.name==='Talons'),contacts=new Set(),locked=new Map()
const P=V()
let walking=0,supported=0,min=Infinity,slip=0
for(let i=0;i<445;i++){
 s.day=1+Math.floor(i/240);s.dayFraction=i%240/240
 const d=sim.frame(s,{},{index:1}).find(p=>p.kind==='dragon')
 for(let j=0;j<6;j++){
  step.fraction=j/6
  const p=step(d,1/24,(i+j/6)*.25)
  if(p.travel<.9999||p.air>.0001||p.z<0||p.z>19){locked.clear();continue}
  walking++
  body.updateMatrixWorld(true)
  let down=0
  for(const [id,paw] of feet.entries()){
   if(!paw.userData.planted){locked.delete(id);continue}
   contacts.add(id);down++
   P.setFromMatrixPosition(paw.matrixWorld)
   min=Math.min(min,P.y-tread(P.x,P.z)-.132)
   if(locked.has(id))slip=Math.max(slip,P.distanceTo(locked.get(id)))
   locked.set(id,P.clone())
  }
  if(down>=2)supported++
 }
}
console.log({walking,supported,feet:contacts.size,min,slip})
assert(walking>210&&supported===walking&&contacts.size===4&&min>0&&slip<1e-6)
dispose(body);kit.dispose()
