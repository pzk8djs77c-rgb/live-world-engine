import assert from 'node:assert/strict'
import {pursuit} from '../../preview/master-002/golden/paths021/tracking.js'
const track=pursuit()
let p
for(let i=0;i<240;i++)p=track({x:i/30,z:4},1/60)
assert(p.x>8.3&&p.x<8.5&&p.z===4)
for(let i=0;i<90;i++)p=track({x:8,z:4},1/60)
assert(Math.abs(p.x-8)<.001)
assert.equal(track({x:9,z:4,inside:true},.1),undefined)
assert.equal(track(null,.1),undefined)
assert.deepEqual(track({x:9,z:4},.1),{x:9,z:4})
console.log('prediction, braking, shelter and reacquisition passed')
