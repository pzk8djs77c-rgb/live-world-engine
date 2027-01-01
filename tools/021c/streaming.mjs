import assert from 'node:assert/strict'
import * as T from '../../preview/master-002/foundation/vendor/three.module.min.js'
import {createTerrainStreamer019} from '../../preview/master-002/golden/world019/terrain.js'
import {XX,ZZ,sample,predictor} from '../../preview/master-002/golden/world019/lattice020.js'
import {expansionHeight019} from '../../preview/master-002/golden/world019/math.js'
import {floor,geometry,cells} from '../../preview/master-002/golden/terrain255.js'
import {surfaceGrid} from '../../preview/master-002/golden/surface256.js'
for(let i=0;i<XX.length;i+=13)for(let j=0;j<ZZ.length;j+=17){
 const x=XX[i],z=ZZ[j]
 assert.equal(sample(x,z),Math.fround(expansionHeight019(x,z,floor)))
}
const predict=predictor()
assert.equal(predict({x:0,z:0}).x,0)
assert(predict({x:10,z:0}).x>10)
assert.equal(predict({x:400,z:0}).x,400)
for(const q of [...cells()].filter((_,i)=>!(i%23)||i===459)){
 const a=geometry(q),b=surfaceGrid(q)
 assert.deepEqual(a.index.array,b.index.array)
 for(const name of ['normal','position'])assert.deepEqual(a.attributes[name].array,b.attributes[name].array)
}
const scene=new T.Scene(),eye=new T.PerspectiveCamera(46,.6,.1,420)
scene.userData.profile021c=true
const stream=createTerrainStreamer019(scene,{nature021c:true},{maxChunksPerFrame:2})
let frames=0,cancelled=0,restored=0,maxMs=0,covered=0,peakCache=0
function frame(x,z){
 const focus=new T.Vector3(x,3,z)
 eye.position.set(x,18,z+17);eye.lookAt(focus);eye.updateMatrixWorld()
 const stat=stream.update(eye,null,focus)
 frames++;maxMs=Math.max(maxMs,stat.terrainMs)
 cancelled+=stat.cancelled;restored+=stat.restored;covered+=stat.covered
 peakCache=Math.max(peakCache,stat.pendingUnload)
 assert(stat.pendingUnload<=10)
 assert(stat.builtThisFrame<=2)
 if(!scene.userData.previewTarget)assert.equal(stat.pendingChunks,stat.covered)
 const cover=scene.children.find(o=>o.name==='021C waiting terrain')
 assert.equal(cover.visible,stat.covered>0)
 if(cover.visible)assert(cover.geometry.drawRange.count>0)
 return stat
}
for(let n=0;n<40;n++)frame(-341,110)
frame(369,-126);frame(-341,110)
scene.userData.previewTarget={x:390,z:-340}
for(let n=0;n<60;n++)frame(-341,110)
delete scene.userData.previewTarget
assert(frame(390,-340).activeChunks>0,'preload')
for(let n=0;n<80;n++)frame(390,-340)
const last=frame(390,-340)
assert.equal(last.pendingChunks,0)
assert.equal(last.pendingUnload,0)
assert(cancelled>0&&restored>0&&covered>0)
stream.dispose();assert.equal(scene.children.length,0)
console.log({frames,cancelled,restored,covered,peakCache,maxMs})
