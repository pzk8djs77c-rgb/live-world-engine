import {control} from '../../preview/master-002/golden/camera255.js'
import {T,V} from '../../preview/master-002/golden/lair021/atelier.js'
import assert from 'node:assert/strict'
const pad={clientWidth:390,clientHeight:844,setPointerCapture(){}}
const eye=new T.PerspectiveCamera(46,390/844,.13,320),focus=V()
const c=control(pad,eye,focus,{floor:()=>0,maxRange:144,limits:[-600,-500,570,800]})
c.aim(110,90,25,.3,.5,true)
for(const [pointerId,clientX] of [[1,97],[2,293]])pad.onpointerdown({pointerId,clientX,clientY:422})
for(let i=0;i<42;i++){
 const a=i/42*1.1,r=98-i*2.15
 for(const s of [-1,1])pad.onpointermove({pointerId:s<0?1:2,clientX:195+s*r*Math.cos(a),clientY:422+s*r*Math.sin(a)})
 c.tick(.033)
}
console.log(c.pose,c.to)
assert.equal(c.to.r,144)
assert.ok(c.pose.a>1&&eye.position.y>105)
