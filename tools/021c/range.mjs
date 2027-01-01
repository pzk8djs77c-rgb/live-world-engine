import {simulation020} from '../../preview/master-002/golden/runtime020.js'
import {duration,sortie} from '../../preview/master-002/golden/continuity/range.js'
import {ground} from '../../preview/master-002/golden/world019/lattice020.js'
import assert from 'node:assert/strict'
const state={day:1,dayFraction:0},s=simulation020({creatures019:true,patrol:'force'},state)
let seen=0,min=Infinity,keep=Infinity,brod=Infinity,max=0,last,returned=false
for(let i=0;i<1500;i++){
 state.day=1+Math.floor(i/240);state.dayFraction=i%240/240
 const d=s.frame(state,{},{index:1}).find(p=>p.kind==='dragon')
 if(d.state==='sleeping'&&seen){returned=true;break}
 if(d.state!=='flying')continue
 seen++
 const {x,y,z}=d.position
 if(last)max=Math.max(max,Math.hypot(x-last.x,z-last.z,y-last.y))
 min=Math.min(min,y-ground(x,z))
 if(Math.hypot(x+465,z-130)<32)keep=Math.min(keep,y)
 brod=Math.min(brod,Math.hypot(x+23,z-138))
 last={x,y,z}
}
console.log({duration,seen,min,max,keep,brod,returned})
assert(seen>500&&returned&&keep>61&&keep<80&&min>1.8&&max<5&&brod<12)
