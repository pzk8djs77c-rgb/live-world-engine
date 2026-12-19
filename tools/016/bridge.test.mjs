import test from 'node:test'
import assert from 'node:assert/strict'
import {chronicle,mountChronicle} from '../../preview/master-002/golden/chronicle259.js'
import {catalog,stepEvents} from '../../preview/master-002/golden/events259.js'
const at=(day,dayFraction=.95)=>({day,dayFraction})
test('actual catalog',()=>{
 assert.equal(catalog().length,28)
 assert.equal(catalog().filter(e=>e.kind==='chain').length,12)
})
test('100 days, jump matches daily steps',()=>{
 const run=chronicle(),jump=chronicle()(at(100))
 let daily
 for(let d=0;d<=100;d++)daily=run(at(d))
 assert.deepEqual(jump.state,daily.state)
 assert.equal(jump.state.cursor.day,100)
 assert.ok(jump.state.log.length<=200)
 assert.ok(jump.state.proposalLog.every(e=>e.apply===false))
})
test('repeated time, explicit choice and JSON roundtrip',()=>{
 const run=chronicle(),r=run(at(0,.16)),p=r.open[0]
 assert.match(p.text,/В Северном лесу/)
 assert.equal(run(at(0,.17)),r)
 const c={instanceId:p.instanceId,optionId:p.options[0].id}
 const done=run(at(0,.2),{},c)
 assert.equal(done.state.stats.player,1)
 assert.equal(run(at(0,.2),{},c).state.stats.player,1)
 assert.deepEqual(stepEvents(JSON.parse(JSON.stringify(done.state)),at(4)).state,stepEvents(done.state,at(4)).state)
})
test('deadline before stale click',()=>{
 const run=chronicle(),p=run(at(0,.16)).open[0]
 const late=run(at(0,.32),{},{instanceId:p.instanceId,optionId:p.options[0].id})
 assert.equal(late.state.stats.player,0)
 assert.ok(late.state.stats.world>0)
})
test('clock rewind and first day of build 258',()=>{
 const run=chronicle(259,1)
 run(at(5))
 assert.deepEqual(run(at(1)).state,chronicle(259,1)(at(1)).state)
 assert.ok(run(at(1)).state.log.every(x=>x.day>=1))
})
test('menu opens and renders a clickable choice with synthetic DOM',()=>{
 class El{
  constructor(tag){this.tag=tag;this.children=[];this.style={};this.open=true}
  append(...ns){this.children.push(...ns)}
  replaceChildren(){this.children=[]}
  addEventListener(){}
  querySelector(){return this}
  flat(){return [this,...this.children.flatMap(n=>n.flat())]}
 }
 globalThis.document={createElement:t=>new El(t)}
 const root=new El('root'),step=mountChronicle(root)
 const world={northResidents:[{}],actors:[0,2,3].map(region=>({region,homeLot:0}))}
 step(at(1,.32),world)
 const button=root.flat().find(n=>n.tag==='button')
 assert.ok(button)
 button.onclick()
 assert.ok(!root.flat().includes(button))
 delete globalThis.document
})
