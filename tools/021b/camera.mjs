import {views,clearance,travel} from '../../preview/master-002/golden/castle021/camera.js'
import {V} from '../../preview/master-002/golden/castle021/stone.js'
import assert from 'node:assert/strict'
let n=0,peak=0,faults=new Set()
for(const [i,[,start]] of Object.entries(views))for(const [j,[,end]] of Object.entries(views)){
 if(i===j)continue
 const a=V(...start),b=V(...end),h=clearance(a,b)
 let last=a
 for(let k=1;k<=160;k++){
  const p=travel(a,b,k/160,h)
  if(clearance(last,p))faults.add(i+' to '+j)
  peak=Math.max(peak,p.distanceTo(last));last=p;n++
 }
 assert.ok(last.distanceTo(b)<1e-5)
}
console.log({sweeps:n,peak,faults})
assert.equal(faults.size,0)
