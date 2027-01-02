import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {V} from '../../preview/master-002/golden/lair021/atelier.js'
import {passage} from '../../preview/master-002/golden/lair021/chase.js'
import {center,width,height} from '../../preview/master-002/golden/lair021/cavern.js'

// Original captured positions include the frame when the wing blocked
// the visitor lens. Check both aspect ratios without moving the subject.
const frames=JSON.parse(readFileSync(new URL('../../evidence/master-021c/reels/frames.json',import.meta.url)))
const origin=V(485,19.5,-405)
let checks=0
for(const f of frames.filter(f=>f.scene===9||f.dragon==='entering_cave')){
 for(const portrait of [false,true]){
  const pos=V(...f.eye).sub(origin),look=V(...f.focus).sub(origin)
  const d=Object.assign(V(...f.position).sub(origin),{travel:1})
  passage(pos,look,d,portrait,center,f.entry)
  assert(pos.z-d.z>6.5,f.file)
  if(pos.z>0&&pos.z<14){
   assert(Math.abs(pos.x-center(pos.z))<width(pos.z)-1)
   assert(pos.y<height(pos.z)-1)
  }
  assert(pos.distanceTo(look)>6.5)
  checks++
 }
}
assert(checks>=14)
console.log(checks,'passage poses passed both aspect settings')
