import assert from 'node:assert/strict'
import * as T from '../../preview/master-002/foundation/vendor/three.module.min.js'
import {groves} from '../../preview/master-002/golden/continuity/groves.js'
import {waterGeometry} from '../../preview/master-002/golden/surface256.js'
const tile=new T.PlaneGeometry(25,25,24,24)
tile.rotateX(-Math.PI/2)
const p=tile.attributes.position
for(let i=0;i<p.count;i++)p.setY(i,Math.sin(.3*p.getX(i))*Math.cos(.6*p.getZ(i)))
const water=waterGeometry(tile)
assert(water.index&&water.attributes.position.count<water.index.count/2)
globalThis.location={search:'?graphics021c=0'}
const old=(await import('../../preview/master-002/golden/surface256.js?legacy')).waterGeometry(tile)
const flat=water.toNonIndexed()
for(const attr of ['position','riverDepth','normal']){
 const a=old.attributes[attr].array,b=flat.attributes[attr].array
 assert.equal(a.length,b.length)
 for(let i=0;i<a.length;i++)assert(Math.abs(a[i]-b[i])<1e-5,attr+' '+i)
}
function sample(enabled){
 globalThis.location.search=enabled?'':'?graphics021c=0'
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(46,390/844,.1,420)
 const mat=scene.userData.canopy021c=new T.ShaderMaterial({uniforms:{crownFalloff:{value:0}}})
 const woods=groves(scene,new T.MeshLambertMaterial()),result=[]
 for(const [x,z,r] of [[-341,110,33],[359,26,54],[369,-126,22],[395,-337,38]]){
  const focus=new T.Vector3(x,3,z)
  eye.position.set(x+.29*r,3+.6*r,z+.75*r)
  eye.lookAt(focus);eye.updateMatrixWorld()
  const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
  for(let i=0;i<18;i++)woods.update(eye,focus)
  let calls=0,paint=0,trunks=0
  scene.traverseVisible(o=>{
   if(!o.isMesh||o.frustumCulled&&!f.intersectsObject(o))return
   calls++
   if(o.isInstancedMesh)trunks+=o.count
   else paint+=o.geometry.instanceCount
  })
  result.push({calls,paint,trunks})
 }
 woods.dispose()
 assert.equal(scene.children.length,0)
 return result
}
const original=sample(false),compact=sample(true)
const total=list=>list.reduce((v,r)=>v+r.calls,0)
console.log({waterBefore:old.attributes.position.count,waterAfter:water.attributes.position.count,original,compact})
assert(total(compact)<total(original))
assert(compact.reduce((s,v)=>s+v.trunks,0)<original.reduce((s,v)=>s+v.trunks,0))
