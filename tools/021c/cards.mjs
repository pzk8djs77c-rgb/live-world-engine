import assert from 'node:assert/strict'
import {simulation020} from '../../preview/master-002/golden/runtime020.js'
import {roster,describe} from '../../preview/master-002/golden/paths021/portraits.js'
import * as guard from '../../preview/master-002/golden/castle021/roster.js'
const state={day:1,dayFraction:.23},s=simulation020({creatures019:true},state,guard)
const poses=s.frame(state,{},{index:1}),save=s.save()
const a=roster(poses,[{id:1,region:1,visualX:10,visualZ:20},{id:1,region:0,projected:[2,5]}],s.manager)
assert.equal(a.length,new Set(a.map(p=>p.id)).size)
for(const name of ['Дракон','Лучник','Командир','Оборотень','Вампир'])assert(a.some(p=>p.name===name))
for(const p of a)assert(Number.isFinite(p.x+p.z)&&!describe(p).includes('undefined'))
assert.equal(save,s.save());console.log(a.length,'unique IDs, snapshot unchanged')
