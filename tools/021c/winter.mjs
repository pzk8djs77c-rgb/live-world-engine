import assert from 'node:assert/strict'
import {T,V} from '../../preview/master-002/golden/lair021/atelier.js'
import {districts270} from '../../preview/master-002/golden/placement270.js'
import {ground} from '../../preview/master-002/golden/world019/lattice020.js'
import {SeasonEngine} from '../../preview/master-002/foundation/seasons.js'
import {festival} from '../../preview/master-002/golden/continuity/winter.js'
const scene=new T.Scene(),eye=new T.PerspectiveCamera(),s={day:280,dayFraction:.1}
function add(name,x,z,house){
 const o=new T.Group();o.name=name;o.userData.house=house
 o.position.set(x,ground(x,z),z);scene.add(o);return o
}
const witch=add('WitchGround',0,0)
const gate=add('Court of the Kestrel',-465,130)
for(const [region,d] of districts270.entries())for(const [i,h] of d.houses.entries())add('House-'+region+'-'+i,...h.p,{region,i})
const n=scene.children.length
const layer=festival(scene),winter=new SeasonEngine().update(s,0)
assert.equal(winter.snow,1)
for(const obj of scene.children)if(obj.isGroup)layer.update(s,winter,.2,eye,obj.position)
const group=scene.getObjectByName('Midwinter')
assert(group.visible)
let wreaths=0,markets=0,triangles=0
for(const o of group.children){
 if(o.name.startsWith('Holly'))wreaths++
 if(o.name==='December fair')markets++
 assert(o.geometry.attributes.position.array.every(Number.isFinite))
 triangles+=o.geometry.index.count/3
}
assert.equal(wreaths,n-1);assert.equal(markets,3)
for(let i=0;i<960;i++){
 s.dayFraction=i/600
 const actors=['resident','animal','caravan'].map((kind,j)=>({x:.5+Math.sin(i/8)*4,z:j*1.2+Math.cos(i/8)*4,kind,id:j}))
 layer.update(s,winter,1,eye,witch.position,actors)
}
const marks=scene.getObjectByName('Snow impressions')
assert.equal(marks.count,232);assert(marks.instanceMatrix.array.every(Number.isFinite))
const ring=marks.count
witch.visible=false;layer.update(s,winter,.4,eye,witch.position)
assert(!scene.getObjectByName('Holly · WitchGround').visible)
layer.update(s,new SeasonEngine({mode:'summer'}).update(s,0),0,eye,witch.position)
assert(!group.visible&&marks.count===0)
layer.update(s,new SeasonEngine({mode:'winter'}).update({...s,day:41},0),0,eye,gate.position)
assert(scene.getObjectByName('Highland gate frost').visible)
layer.dispose()
assert.equal(scene.children.length,n)
console.log({wreaths,markets,triangles,ring,remaining:scene.children.length-n})
