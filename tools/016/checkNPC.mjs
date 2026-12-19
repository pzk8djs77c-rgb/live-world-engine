import test from 'node:test'
import assert from 'node:assert/strict'
import {createIntelligence} from '../../preview/master-002/golden/intelligence259.js'
import {createAdapter,personKey} from '../../preview/master-002/golden/intelligence259.adapter.js'
const p={region:1,id:42,inside:true,homeLot:0},house={region:1,i:0}
test('greet after cooldown',()=>{
 const i=createIntelligence(),a=createAdapter(i)
 assert.equal(a.onHelloClick(p).type,'FIRST_MEETING')
 a.tick(25)
 assert.equal(a.onHelloClick(p).type,'MEET_ACQUAINTANCE')
})
test('real door shape, 650ms and two independent interactions while paused',()=>{
 const i=createIntelligence(),a=createAdapter(i),world={northResidents:[p],actors:[]}
 for(let k=1;k<=3;k++){
  if(k===2)a.setPaused(true)
  a.onKnockClick(world,house,false)
  a.tick(.65)
  const result=a.onAnswerDoor(world,house,false)
  assert.equal(i.getNpc(personKey(p))?.player.knockCount,k)
  if(k===3)assert.equal(result.type,'FREQUENT_KNOCK')
 }
})
test('only present resident in matching region',()=>{
 const i=createIntelligence(),a=createAdapter(i),r={...p,region:3}
 const w={northResidents:[p],actors:[{...r,inside:false}, {...r,region:2}]}
 const h={region:3,i:0}
 assert.equal(a.onAnswerDoor(w,h,false).type,'EMPTY_HOUSE')
 assert.deepEqual(i.listNpcs(),[])
 w.actors.push(r)
 a.onAnswerDoor(w,h,false)
 assert.deepEqual(i.listNpcs(),[personKey(r)])
})
test('nested planner needs',()=>{
 const i=createIntelligence(),key=personKey(p)
 i.registerNpc(key)
 i.syncFromPlanner(key,{needs:{fatigue:.95,hunger:.9,company:.8}})
 assert.equal(i.decide(key,{event:'GREET'}).type,'TIRED')
 assert.ok(i.getRelationship(key).mood<0)
})
