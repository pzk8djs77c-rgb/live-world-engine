import assert from 'node:assert/strict'
import {T,V,materials,dispose} from '../../preview/master-002/golden/lair021/atelier.js'
import {treasury} from '../../preview/master-002/golden/lair021/treasury.js'
import {interior} from '../../preview/master-002/golden/lair021/interior.js'
const test=flag=>{
 globalThis.location={search:'?vault021c='+flag}
 const kit=materials(),group=new T.Group(),loot=treasury(group,kit.mat)
 let bytes=0,triangles=0,draws=0
 group.traverse(o=>{
  if(!o.geometry)return
  const g=o.geometry
  for(const a of [...Object.values(g.attributes),g.index,o.instanceColor,o.instanceMatrix])if(a)bytes+=a.array.byteLength
  triangles+=Math.min(g.index.count,g.drawRange.count)/3*(o.count||1)
  draws++
 })
 const stats={flag,bytes,triangles,draws}
 console.log(stats)
 dispose(group);kit.dispose()
 return {stats,coins:loot.coins.instanceMatrix.array,alloys:loot.coins.instanceColor.array,pixels:kit.uniforms.stone.value.image.data}
}
const old=test(0),fresh=test(1)
for(const k of ['coins','alloys','pixels'])assert.deepEqual(old[k],fresh[k])
for(const k of ['triangles','bytes','draws'])assert(fresh.stats[k]<old.stats[k])
const mask=interior(),eye=new T.PerspectiveCamera(79,390/844,.1,240),group=new T.Group(),subject=new T.Group()
group.add(subject)
eye.lookAt(0,0,-1);eye.updateMatrixWorld()
for(const time of [.1,.45,.6,1]){
 mask.mask(eye,group,time,V())
 assert.equal(eye.layers.mask!==1,time>=.56)
 assert(subject.layers.test(eye.layers))
 mask.reset()
 assert.equal(eye.layers.mask,1)
}
eye.lookAt(1,0,0);eye.updateMatrixWorld()
mask.mask(eye,group,1,V())
assert.equal(eye.layers.mask,1)
const {cave}=await import('../../preview/master-002/golden/lair021/cavern.js')
const kit=materials(),shell=cave(group,kit.mat)
eye.lookAt(0,0,-1);eye.updateMatrixWorld()
for(const z of [1,6]){
 eye.position.z=z
 mask.mask(eye,group,1,V(),shell)
 let skipped=0
 for(const {geometry:g} of shell.children){
  const pos=g.attributes.position
  for(let i=g.drawRange.count;i<g.index.count;i++){
   assert(pos.getZ(g.index.array[i])>z)
   skipped++
  }
 }
 console.log('triangles behind eye excluded at Z='+z,skipped/3)
 assert(skipped>0)
 mask.reset()
 assert(shell.children.every(o=>o.geometry.drawRange.count===Infinity))
}
dispose(group);kit.dispose()
