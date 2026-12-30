import {plot,clear} from '../../preview/master-002/golden/continuity/groves.js'
import {laneClearance} from '../../preview/master-002/golden/paths021/lanes.js'
import {ground} from '../../preview/master-002/golden/world019/lattice020.js'
import assert from 'node:assert/strict'
const tally=[0,0,0,0,0]
let gap=Infinity,plots=0,empty=0
for(let i=-22;i<=20;i++)for(let j=-18;j<=28;j++){
 const {trees,forms,herbs}=plot(i,j)
 plots++
 if(!trees.length&&!forms.length&&!herbs.length)empty++
 for(const {x,y,z,species} of trees){
  assert(clear(x,z));assert.equal(ground(x,z),y);gap=Math.min(gap,laneClearance(x,z));tally[species]++
 }
 for(const [x,y,z] of forms)assert.equal(ground(x,z),y)
 for(const [x,y,z] of herbs)assert(laneClearance(x,z)>0)
}
assert(gap>=2.25&&Math.min(...tally)>100)
assert.deepEqual(plot(-13,4),plot(-13,4))
console.log({plots,empty,tally,gap})
