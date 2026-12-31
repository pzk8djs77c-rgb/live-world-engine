import assert from 'node:assert/strict'
import {T,V,materials,dispose} from '../../preview/master-002/golden/lair021/atelier.js'
import {dragon} from '../../preview/master-002/golden/lair021/dragon.js'
import {treasury} from '../../preview/master-002/golden/lair021/treasury.js'
import {motion} from '../../preview/master-002/golden/lair021/flight.js'
import {simulation020} from '../../preview/master-002/golden/runtime020.js'
const kit=materials(),group=new T.Group(),model=dragon(group,kit.mat),loot=treasury(group,kit.mat)
const s={dayFraction:0,day:1,weather:'Ясно'}
const sim=simulation020({creatures019:true},s),step=motion(model,kit.uniforms),body=model.body
let last,frames=0,sleep=0,turn=0,maxDistance=0,cycles=0,lastPose,steps=0,ticks=0,active=false,landed,doneAt
const states=[],results=[],rest=loot.coins.instanceMatrix.array.slice()
for(let i=0;i<32000&&cycles<5;i++){
 ticks++
 s.day=1+Math.floor(i/240);s.dayFraction=i%240/240
 const d=sim.frame(s,{},{index:1}).find(p=>p.kind==='dragon')
 if(d.state==='sleeping')sleep++
 if(d.state==='exiting_cave'&&!active){active=true;states.length=0;lastPose=null;steps=0;landed=0}
 if(!active)continue
 if(d.state!==last)states.push(d.state)
 if(d.state==='sleeping'&&last!=='sleeping')doneAt=i+6
 for(let j=0;j<6;j++){
  step.fraction=j/6
  const t=(i+j/6)*.25,a=step(d,1/24,t)
  loot.update(-3,a,t)
  frames++
  if(lastPose){
   turn=Math.max(turn,Math.abs(a.yaw-lastPose.yaw))
   maxDistance=Math.max(maxDistance,Math.hypot(a.x-lastPose.x,a.y-lastPose.y,a.z-lastPose.z))
  }
  if(a.touchdown>.8&&!landed)landed=a.stride
  if(landed&&a.z>14)steps=Math.max(steps,Math.floor(a.stride-landed))
  lastPose=a
 }
 last=d.state
 if(i===doneAt){
  assert.deepEqual(states,['exiting_cave','taking_off','flying','landing','entering_cave','sleeping'])
  assert(landed&&steps>=3)
  assert(Math.abs(lastPose.z+9.5)<.01)
  assert(loot.coins.instanceMatrix.array.every((v,k)=>v===rest[k]))
  results.push({cycle:++cycles,steps,asleepAt:i/4})
  active=false
 }
}
console.log({ticks,sleep,frames,turn,maxDistance,results,coinUpdates:loot.coins.instanceMatrix.version})
assert(turn<.081&&maxDistance<.9&&cycles===5&&sleep/ticks>.5&&loot.coins.instanceMatrix.version>0)
dispose(body);dispose(loot.coins.parent);kit.dispose()
