import assert from 'node:assert/strict'
import {T,V,materials,dispose} from '../../preview/master-002/golden/lair021/atelier.js'
import {framing} from '../../preview/master-002/golden/lair021/framing.js'
import {cave} from '../../preview/master-002/golden/lair021/cavern.js'
import {treasury,bed} from '../../preview/master-002/golden/lair021/treasury.js'
import {dragon} from '../../preview/master-002/golden/lair021/dragon.js'
import {motion} from '../../preview/master-002/golden/lair021/flight.js'
import {simulation020} from '../../preview/master-002/golden/runtime020.js'
const kit=materials(),o=new T.Group(),shell=cave(o,kit.mat),loot=treasury(o,kit.mat),model=dragon(o,kit.mat)
const step=motion(model,kit.uniforms),grid=new Map()
step({state:'sleeping',pose:'curled',position:{x:485,z:-414.5}},.1,0)
o.updateMatrixWorld(true)
const box=new T.Box3().setFromObject(model.body,true)
const dims=box.getSize(V()).toArray()
assert.ok(dims[0]>6&&dims[1]>4&&dims[2]>4)
assert.equal(loot.coins.count,4360)
console.log('sleep bounds',dims)
const key=(x,y,z)=>Math.floor(x)*1e6+Math.floor(y)*1e3+Math.floor(z)
o.traverseVisible(mesh=>{
 if(!mesh.geometry||mesh.isInstancedMesh)return
 const g=mesh.geometry,ix=g.index,a=g.attributes.position
 for(let k=0;k<ix.count;k+=3){
  const tri=new T.Triangle(...[0,1,2].map(j=>V().fromBufferAttribute(a,ix.array[k+j]).applyMatrix4(mesh.matrixWorld)))
  tri.shell=mesh.parent===shell;tri.name=mesh.name
  const {a:A,b:B,c:C}=tri
  for(let x=Math.floor(Math.min(A.x,B.x,C.x)-.24);x<=Math.max(A.x,B.x,C.x)+.24;x++)
  for(let y=Math.floor(Math.min(A.y,B.y,C.y)-.24);y<=Math.max(A.y,B.y,C.y)+.24;y++)
  for(let z=Math.floor(Math.min(A.z,B.z,C.z)-.24);z<=Math.max(A.z,B.z,C.z)+.24;z++){
   const k=key(x,y,z); if(!grid.has(k))grid.set(k,[]);grid.get(k).push(tri)
  }
 }
})
let hits=0,dist=.24,closest,n=0,wings=0,wingHits=0
const q=V()
function check(p,tag,wing=false){
 if(wing)wings++;else n++
 for(const tri of grid.get(key(p.x,p.y,p.z))||[]){
  if(wing&&!tri.shell)continue
  const d=tri.closestPointToPoint(p,q).distanceTo(p)
  if(wing){if(d<.047&&wingHits++<14)console.log('wing contact',tag,p.toArray(),tri.name)}
  else{if(d<.19&&hits++<12)console.log(tag,p.toArray(),tri.name);if(d<dist){dist=d;closest=[p.toArray(),tag,tri.name]}}
 }
}
for(const portrait of [false,true]){
 for(const sign of [-1,1]){
  let before,dist=0,speed=0
  for(let i=0;i<=320;i++){
   const t=sign===1?i/320:1-i/320
   const {pos:p}=framing(t,.12,.19,7.65,portrait,null)
   const d=before?.distanceTo(p)||0
   dist+=d;speed=Math.max(speed,d)
   check(p,['axis',portrait,t]);assert.ok(p.y>bed(p.x,p.z+9.5)+.28)
   before=p
  }
  console.log('rail',portrait,sign,dist,speed);assert.ok(speed<.54)
 }
 for(let i=-16;i<=16;i++)for(const r of [4.91,6.6,8.36])for(let j=0;j<=6;j++){
  const pose=framing(1,i*.1,.015+j*.115,r,portrait,null)
  check(pose.pos,['orbit',portrait,i,j,r])
 }
}
console.log('camera checks',n,hits,dist,closest)
const flags={creatures019:true},s={day:1,dayFraction:0,weather:'Ясно'}
const sim=simulation020(flags,s),states=new Set()
let samples=0,peak=0,previous,travel=0
for(let i=0;i<600;i++){
 s.day=1+Math.floor(i/240);s.dayFraction=i%240/240
 const d=sim.frame(s,{},{index:1}).find(c=>c.kind==='dragon')
 states.add(d.state)
 for(let j=0;j<4;j++){
  const a=step(d,.0625,(i+j/4)*.25)
  const p=model.body.position
  peak=Math.max(peak,p.y)
  if(previous)travel=Math.max(travel,previous.distanceTo(p))
  if(a.travel>.04){
   model.body.updateMatrixWorld(true)
   model.body.traverse(o=>{if(o.name==='Membrane and articulated fingers'){
    const attr=o.geometry.attributes.position
    for(let k=0;k<attr.count;k++)check(V().fromBufferAttribute(attr,k).applyMatrix4(o.matrixWorld),[d.state,i],true)
   }})
  }
  previous=p.clone();samples++
 }
}
console.log('movement',samples,[...states],peak,travel,{wings,wingHits})
for(const name of ['sleeping','waking','alert','exiting_cave','taking_off','flying','landing','entering_cave'])assert.ok(states.has(name))
assert.ok(peak>18&&travel<4)
assert.ok(model.body.position.distanceTo(V(0,0,-9.5))<.01)
dispose(shell);dispose(model.body);dispose(loot.coins.parent);kit.dispose()
assert.equal(o.children.length,0);assert.equal(hits+wingHits,0)
