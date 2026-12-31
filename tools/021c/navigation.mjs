import assert from 'node:assert/strict'
import * as T from '../../preview/master-002/foundation/vendor/three.module.min.js'
import {control} from '../../preview/master-002/golden/camera255.js'
import {arc} from '../../preview/master-002/golden/paths021/pilot.js'
import {ground} from '../../preview/master-002/golden/world019/lattice020.js'
import {barrier} from '../../preview/master-002/golden/paths021/navigation.js'
const canvas={clientWidth:390,clientHeight:844,setPointerCapture(){}}
const eye=new T.PerspectiveCamera(46,390/844,.1,420),focus=new T.Vector3()
const c=control(canvas,eye,focus,{limits:[-520,-500,550,750],floor:ground,maxRange:184,barrierAt:(x,z)=>barrier(x,z,true,true)})
c.assist.enabled=true
const finger=(type,pointerId,clientX,clientY)=>canvas['onpointer'+type]({pointerId,clientX,clientY})
finger('down',1,95,422);finger('down',2,295,422)
for(let i=1;i<=180;i++){
 const a=i/180*Math.PI
 finger('move',1,195-100*Math.cos(a),422-100*Math.sin(a))
 finger('move',2,195+100*Math.cos(a),422+100*Math.sin(a))
}
assert(Math.abs(c.to.r-17)<1e-6&&Math.abs(c.to.a-.29-Math.PI)<1e-6)
finger('move',1,205,422);finger('move',2,185,422)
assert.equal(c.to.r,170)
finger('up',2);finger('up',1)
let n=0,clear=Infinity
for(const [x,z,r] of [[-422,129,48],[482,-383,49],[455,680,43],[0,2,16],[-23,138,184]]){
 c.aim(x,z,r,.35,.55)
 const path=arc({...c.pose},{...c.to},184)
 for(let i=1;i<=720;i++){
  c.assist.fly=()=>{path.at(c.pose,i/720);return true}
  c.tick(1/60);assert(c.pose.r<=184.001)
  const p=eye.position
  clear=Math.min(clear,p.y-ground(p.x,p.z));n++
 }
 assert(Math.hypot(c.pose.x-x,c.pose.z-z)<1e-6)
}
assert(clear>0);console.log({n,clear})
