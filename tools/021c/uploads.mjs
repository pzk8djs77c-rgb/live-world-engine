import assert from 'node:assert/strict'
import {instrument} from '../../preview/master-002/golden/continuity/uploads.js'
const c=new AbortController(),gl={bufferData(){return 1},bufferSubData(){},texImage2D(){},linkProgram(){}}
const raw=gl.bufferData,snapshot=instrument(gl,c.signal)
assert.equal(gl.bufferData(0,new Float32Array(512)),1)
gl.bufferSubData(0,0,new Uint16Array(1024),512,512)
gl.texImage2D()
gl.linkProgram()
const data=snapshot()
assert.equal(data.bufferKiB,3)
assert.equal(data.buffers,2)
assert.equal(data.textures,1)
assert.equal(data.programs,1)
assert.equal(snapshot().buffers,0)
c.abort()
assert.equal(gl.bufferData,raw)
console.log('PASS GL transfers, per-frame reset, cleanup')
