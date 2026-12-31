import assert from 'node:assert/strict'
import {commerce} from '../../preview/master-002/golden/continuity/wayside.js'
import {simulation020} from '../../preview/master-002/golden/runtime020.js'
import * as roster from '../../preview/master-002/golden/castle021/roster.js'
import {laneClearance} from '../../preview/master-002/golden/paths021/lanes.js'
const s={day:1,dayFraction:0}
const game=simulation020({creatures019:true},s,roster)
const patrol=new Set(),returned=new Set()
let previous,completed=0,steps=0,stride=0,social=0
for(let i=0;i<2400;i++){
 s.day=1+Math.floor(i/240);s.dayFraction=i%240/240
 const {delivery,actors,markers}=commerce(s)
 assert.equal(new Set(markers.map(p=>p.id)).size,11)
 for(const p of game.frame(s,{}, {index:1})){
  if(p.kind!=='knight')continue
  if(p.state==='scouting')patrol.add(p.id)
  if(patrol.has(p.id)&&p.position.x< -454)returned.add(p.id)
 }
 if(delivery.load==='load'&&delivery.t===1||delivery.t===35&&delivery.load==='unload')completed++
 if(delivery.person.peer) social++
 if(previous){
  const step=Math.hypot(delivery.x-previous.delivery.x,delivery.z-previous.delivery.z)
  assert(step<.8)
  for(const [j,p] of actors.entries())if(j>=3){
   const q=previous.actors[j]
   assert(laneClearance(p.x,p.z)<0)
   stride=Math.max(stride,Math.hypot(p.x-q.x,p.z-q.z))
   steps++
  }
 }
 previous={actors,delivery}
}
console.log({completed,steps,stride,social,patrol:[...patrol],returned:[...returned]})
assert(stride<.6&&social>0&&completed===20&&patrol.size===2&&returned.size===2)
