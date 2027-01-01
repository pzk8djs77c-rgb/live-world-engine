import {warmQueue} from '../../preview/master-002/golden/continuity/warm.js'
import assert from 'node:assert/strict'
const seen=[],renderer={getContext(){return {getExtension:()=>true}},compile(o){seen.push(o)},initTexture(t){seen.push(t)}}
const warm=warmQueue(renderer,{},{}),map={image:{},isTexture:true},material={map}
const pair=[{material,isMesh:true,children:[],parent:{}},{material,isInstancedMesh:true,isMesh:true,children:[],parent:{}}]
const group={traverse(fn){pair.forEach(fn)}}
warm.scan(group);warm.scan(group)
assert.equal(warm.length,3)
warm.step()
assert.deepEqual(seen,[map])
warm.step()
assert.equal(seen[1],pair[0])
warm.cancel(group)
assert.equal(warm.length,0)
console.log('PASS texture deduplication, per-frame budget, shader variants and cancellation')
