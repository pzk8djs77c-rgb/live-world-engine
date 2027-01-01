import {stats,readout} from '../../preview/master-002/golden/continuity/profile.js'
import assert from 'node:assert/strict'
const rows=[16.7,20,33.1,51,101,251].map(ms=>({ms,calls:2,triangles:3,render:4}))
const s=stats(rows)
assert.deepEqual([16.7,33,50,100,250].map(t=>s.long[t]),[5,4,3,2,1])
assert(s.gpuMs===null&&s.cpu.render===4&&s.worst===251&&s.p50===33.1)
assert(readout(s,{}).includes('н/д'))
console.log('timer thresholds, GPU fallback, p50, maxima passed')
