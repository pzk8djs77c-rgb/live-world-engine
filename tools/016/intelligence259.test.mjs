import test from 'node:test'
import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
import {createIntelligence as make} from '../../preview/master-002/golden/intelligence259.js'
import {createAdapter,personKey} from '../../preview/master-002/golden/intelligence259.adapter.js'
const p={id:0,region:1,inside:true,homeLot:0},k=personKey(p),w={northResidents:[p]},h={region:1,i:0}
test('real timer, cancellation and paused clock',async()=>{
 const i=make(),a=createAdapter(i)
 a.setPaused(true)
 a.onKnockClick(w,h)
 assert.deepEqual(i.listNpcs(),[])
 a.onKnockClick(w,h)
 await delay(650)
 a.onAnswerDoor(w,h,true)
 assert.equal(i.getNpc(k).player.knockCount,1)
 assert.equal(i.getGameTime(),0)
})
test('resident left during timer',()=>{
 const i=make(),a=createAdapter(i)
 a.onKnockClick(w,h)
 assert.equal(a.onAnswerDoor({northResidents:[{...p,inside:false}]},h).type,'EMPTY_HOUSE')
 assert.deepEqual(i.listNpcs(),[])
})
test('night threshold',()=>{
 const i=make(),a=createAdapter(i)
 a.tick(0,{night:.51})
 assert.equal(a.onAnswerDoor(w,h).type,'NIGHT_VISIT')
})
test('missing north id',()=>{
 const i=make()
 assert.equal(createAdapter(i).onAnswerDoor({northResidents:[{...p,id:null}]},h).type,'NO_IDENTITY')
 assert.deepEqual(i.listNpcs(),[])
})
test('greeting and knock spam',()=>{
 const i=make(),a=createAdapter(i)
 a.onHelloClick(p)
 const before=i.getRelationship(k)
 for(let n=0;n<100;n++){a.onHelloClick(p);a.onAnswerDoor(w,h)}
 const after=i.getRelationship(k)
 for(const key of ['trust','affection','familiarity'])assert.equal(before[key],after[key])
 assert.equal(after.annoyance,1)
 assert.equal(i.getNpc(k).memories.length,24)
})
test('friendship possible through spaced greetings',()=>{
 const i=make(),a=createAdapter(i)
 i.registerNpc(k,{traits:{agreeableness:.9,extraversion:.9}})
 for(let n=0;n<30;n++){a.onHelloClick(p);a.tick(20)}
 assert.equal(a.onHelloClick(p).type,'MEET_FRIEND')
})
test('restore and continue with both key types',()=>{
 const i=make(),j=make()
 for(const id of [1,'1'])i.registerNpc(id)
 i.observe(1,{type:'PLAYER_GREET'})
 j.deserialize(i.serialize())
 for(const obj of [i,j]){obj.tick(21);obj.observe('1',{type:'PLAYER_KNOCK'})}
 assert.equal(i.serialize(),j.serialize())
 assert.equal(j.getNpc('1').player.lastGreetingAt,null)
})
test('corrupt save stays isolated',()=>{
 const i=make()
 createAdapter(i).onHelloClick(p)
 const before=i.serialize()
 for(const change of [x=>x.npcs.push(x.npcs[0]),x=>x.npcs[0].state.memories[0].intensity='oops',x=>x.gameTime=-1,x=>x.npcs[0].id=null]){
  const data=JSON.parse(before);change(data)
  assert.throws(()=>i.deserialize(JSON.stringify(data)))
  assert.equal(i.serialize(),before)
 }
})
test('planner owns synced needs',()=>{
 const i=make()
 i.registerNpc(k,{needs:{fatigue:.6,hunger:.2,company:.8}})
 i.tick(200)
 assert.equal(i.getNpc(k).energy,.4)
})
test('100 days, 1000 distinct residents',()=>{
 const i=make()
 const traits=new Set()
 for(let n=0;n<1000;n++)traits.add(JSON.stringify(i.registerNpc('npc_'+n).traits))
 assert.equal(traits.size,1000)
 for(let n=0;n<100;n++)i.tick(60)
 assert.equal(i.getGameTime(),6000)
})
