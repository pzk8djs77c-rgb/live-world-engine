import assert from 'node:assert/strict'
import {habitat} from '../../preview/master-002/foundation/grove242/fauna243.js'
import {glades,meadow} from '../../preview/master-002/golden/continuity/glades.js'
import {ground} from '../../preview/master-002/golden/world019/lattice020.js'
import {laneClearance} from '../../preview/master-002/golden/paths021/lanes.js'
import {T} from '../../preview/master-002/golden/lair021/atelier.js'
const sample=habitat(),scene=new T.Scene(),flock=meadow(scene)
let shore=Infinity,minRoad=Infinity,wet=-Infinity
for(let i=0;i<960;i++){
 const index=Math.floor(i/240),s={day:index+1,dayFraction:i%240/240,weather:i%33<3?'Буря':'Ясно'}
 const season={index,snow:index===3?1:0},night=s.dayFraction>.58
 const wildlife=sample(null,i*.25,season,{night,storm:s.weather==='Буря'},()=>false,[])
 const field=glades(s,{wildlife},season,Number(night))
 assert.equal(field.beasts.length,14)
 if(index===3||s.weather==='Буря')assert(!field.butterflies&&!field.fireflies&&!field.fowl.some(p=>p.species==='duck'))
 for(const {x,z} of field.beasts){
  shore=Math.min(shore,ground(x,z))
  minRoad=Math.min(minRoad,laneClearance(x,z))
 }
 for(const p of field.fowl)if(p.species==='duck')wet=Math.max(wet,ground(p.x,p.z))
 flock.update(field,i*.25,field.beasts[i%14],season.snow)
 scene.traverse(o=>{if(o.isInstancedMesh)assert(o.count<=o.instanceMatrix.count)})
}
flock.dispose();assert.equal(scene.children.length,0)
console.log({shore,minRoad,wet});assert(shore>.14&&wet<.14&&minRoad>0)
