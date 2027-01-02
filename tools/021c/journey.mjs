import assert from 'node:assert/strict'
import {simulation020} from '../../preview/master-002/golden/runtime020.js'
import * as roster from '../../preview/master-002/golden/castle021/roster.js'

const flags={society019:true,creatures019:true,patrol:true}
const fresh={day:1,dayFraction:0,people:[],regional:[]}
const later={...fresh,day:7,dayFraction:.375}
const from=simulation020(flags,later,roster)
const to=simulation020(flags,fresh,roster)
try{
 from.frame(later,{northResidents:[],actors:[]},{index:1})
 const saved=from.save()
 assert.throws(()=>to.restore(saved,fresh),/mismatched calendar/)
 const bad=JSON.parse(saved)
 bad.creatures=JSON.stringify({...JSON.parse(bad.creatures),gameTime:0})
 const original=to.save()
 assert.throws(()=>to.restore(JSON.stringify(bad),later),/invalid clock/)
 assert.equal(to.save()===original,true,'invalid save must leave original state intact')
 to.restore(saved,later)
 assert.equal(to.now(),from.now())
 assert.equal(to.save()===saved,true,'state restored into an earlier clock')
 to.restore(original,fresh)
 assert.equal(to.save()===original,true,'state restored into a later clock')
 console.log('Calendar alignment, rollback and malformed sidecar checks passed')
}finally{from.dispose();to.dispose()}
