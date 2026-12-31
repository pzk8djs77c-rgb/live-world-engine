import assert from 'node:assert/strict'
import {network,samples} from '../../preview/master-002/golden/paths021/roads.js'
import {laneClearance,sidings} from '../../preview/master-002/golden/paths021/lanes.js'
import {T,Mason} from '../../preview/master-002/golden/castle021/stone.js'
import {road,ridge} from '../../preview/master-002/golden/castle021/rise.js'
import {createInfrastructure019} from '../../preview/master-002/golden/world019/infrastructure.js'
import {SpatialPlacement019,ground,BIOMES_019} from '../../preview/master-002/golden/world019/index.js'

const U={castle021:true,lair021:true,roads021c:true,roaming:true}
const scene=new T.Scene(),index=new SpatialPlacement019()
for(const site of Object.values(BIOMES_019))if(!site.protectedReference)index.register(site.id,...site.center,site.siteRadius,'site')
const api=createInfrastructure019(scene,U,index,ground)
const lines=network(U),eye=new T.PerspectiveCamera(),target=new T.Vector3()
let maxGrade=0,lowest=Infinity,minClearance=Infinity,segments=0,rendered=0
assert.equal(api.waystations.length,7)
assert.equal(api.signposts.length,7)
for(const station of api.waystations){
 const siding=sidings.find(s=>s.id==='turn_'+station.id)
 assert(siding)
 const [x,z]=siding.points.at(-1)
 assert(Math.abs(Math.hypot(station.x-x,station.z-z)-2.35)<.00001)
}
for(const {x,z,r,name} of api.records){
 if(name==='waystation')continue // Dedicated approach ends on the planked floor.
 const d=laneClearance(x,z)-r
 minClearance=Math.min(minClearance,d)
 assert(d>0,name+' crosses road')
}
const live=new Set()
function watch(){
 scene.traverse(m=>{
  if(!m.geometry||live.has(m.geometry))return
  const g=m.geometry
  live.add(g)
  g.addEventListener('dispose',()=>live.delete(g))
  if(m.name!=='world019-caravan-roads')return
  rendered++
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const h=p.getY(i)-ground(p.getX(i),p.getZ(i))
   assert(h>=.024&&h<.103,'ungrounded ribbon')
  }
 })
}
for(const route of lines){
 const points=samples(route)
 segments+=points.length-1
 let prev
 for(const p of points){
  const y=ground(p.x,p.z)
  lowest=Math.min(lowest,y)
  if(prev)maxGrade=Math.max(maxGrade,Math.abs(y-prev.y)/(p.s-prev.s))
  prev={s:p.s,y}
 }
 for(const [x,z] of route.points){
  target.set(x,ground(x,z),z);eye.position.set(x+4,target.y+22,z+10)
  let wait=0,stats
  do{
   stats=api.update(eye,{weights:[0,0,0,1]},wait/60,.8,target,true)
   watch();wait++
  }while(stats.pendingRoadSectors&&wait<64)
  assert.equal(stats.pendingRoadSectors,0)
 }
}
assert(maxGrade<.55&&lowest>.18)
assert(rendered>=lines.length)
api.dispose()
assert.equal(live.size,0)
assert.equal(scene.children.length,0)
const off=createInfrastructure019(scene,{},new SpatialPlacement019(),ground)
assert(!off.records);off.dispose()
const start=road.getPointAt(0)
const gap=Math.abs(ground(-435,130)+.098-(start.y+23.5))
assert(gap<.002)
const original=Mason.prototype.post
let pineMargin=Infinity
// Check root and the maximum foliage radius against the pitched tent's
// horizontal projection. Exclude its own 9 cm poles, fire and posts.
Mason.prototype.post=function(...args){
 const [x,y,z,r,h,c,k]=args
 if(c===0x804533&&k===4&&r>.135){
  const d=Math.hypot(Math.max(0,Math.abs(x-9)-1.68),Math.max(0,Math.abs(z-28)-1.65))
  pineMargin=Math.min(pineMargin,d-.34*h/.83)
 }
 return original.apply(this,args)
}
try{ridge(new T.Group(),new T.MeshBasicMaterial())}finally{Mason.prototype.post=original}
assert(pineMargin>0&&Number.isFinite(pineMargin))
console.log({routes:lines.length,segments,maxGrade,lowest,records:api.records.length,minClearance,
 waystations:api.waystations.length,signs:api.signposts.length,rendered,leaks:live.size,gap,pineMargin})
