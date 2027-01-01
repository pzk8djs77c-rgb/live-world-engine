import {route,itinerary,report,digest} from '../../preview/master-002/golden/continuity/tour.js'
import assert from 'node:assert/strict'
const rows=[],legs=route.map(([,id,name])=>({id,name,completed:true}))
for(let i=0;i<1200;i++)rows.push({t:i*100,ms:100,leg:route.findLastIndex(([t])=>t<=i/10),calls:40,triangles:15000,animation:64})
const r=report(rows,legs,{mode:'normal'})
assert.equal(r.summary.duration,120000)
assert.deepEqual(r.stages.map(s=>s.stats.duration/1000),[10,10,10,10,10,10,10,15,15,10,10])
assert(digest(r).includes('FPS')&&r.slow[0].cause.includes('Анимация'))
for(const id of ['winter','rain','night','max','flight','crowd','travel'])assert(itinerary(id).length)
console.log('120 s, 11 stages, 7 stresses, slow frame classification')
