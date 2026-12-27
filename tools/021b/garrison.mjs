import assert from 'node:assert/strict'
import {simulation020} from '../../preview/master-002/golden/runtime020.js'
import * as roster from '../../preview/master-002/golden/castle021/roster.js'
import {local} from '../../preview/master-002/golden/castle021/stone.js'
const flags={creatures019:true},s={day:1,dayFraction:0}
const game=simulation020(flags,s,roster)
let states=new Set(),last={},peak=0,steps=0,issues=new Set()
for(let tick=0;tick<2400;tick++){
 s.day=1+Math.floor(tick/240);s.dayFraction=tick%240/240
 const list=game.frame(s,{}, {index:1}).filter(p=>p.kind==='knight')
 assert.equal(list.length,4)
 for(const p of list){
  const a=local(p.position)
  const {x,y,z}=a
  const gap=last[p.id]?.distanceTo(a)||0
  peak=Math.max(peak,gap)
  last[p.id]=a
  assert.ok(Number.isFinite(x+y+z))
  states.add(p.state)
  if(gap>.48)issues.add('stride '+gap.toFixed(2))
  if(y<4&&z>12.23&&z<15.2&&Math.abs(x)>1.3)issues.add('gate')
  if(y<4&&x< -8.13&&x> -13.1&&((z>2.18&&z<8.95)||(z< -1.26&&z> -8)))issues.add('barracks')
  if(y<4&&x>8.76&&z<-.3)issues.add('forge')
  if(y<2&&Math.abs(z-2.1)<.45&&[6.97,9.45].some(u=>Math.abs(u-x)<1.1))issues.add('targets')
  if(y<2&&Math.hypot(x+4,z-1)<1.4)issues.add('well')
  steps++
 }
 if(tick===777){
  const b=simulation020(flags,s,roster),data=game.save()
  b.restore(data,s)
  assert.equal(b.save()===data,true,'roundtrip')
  b.dispose()
 }
}
console.log({steps,peak,states,issues})
for(const state of ['guarding','shooting','training','smithing','talking','eating','feeding','watching','sleeping','scouting'])assert.ok(states.has(state),state)
assert.equal(issues.size,0)
