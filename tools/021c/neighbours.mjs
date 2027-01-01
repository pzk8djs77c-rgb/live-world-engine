import {neighbours} from '../../preview/master-002/golden/continuity/neighbours.js'
import assert from 'node:assert/strict'
const captions=[]
for(let n=0;n<4;n++){
 const step=neighbours(),map=new Map(),a={id:1,projected:[2,3],region:0,homeLot:0,activity:'idle'}
 const actors=n===3?[{...a,peer:2},{...a,id:2,projected:[1,3],peer:1}]:[a]
 for(let j=0;j<55;j++){
  const bird={species:'bird',x:1,z:4,y:3};map.clear()
  step(j/10,{actors},{delivery:{x:1,z:3,yaw:.7,speed:n===1?1:0},actors:[]},{fowl:[bird]}, {index:n===2?3:0},0,n===0,[[4,4]],map)
  assert(bird.y>3)
  if(j===10)captions.push([...map.values()][0].caption)
 }
 assert.equal(map.size,0)
}
console.log(captions);assert(new Set(captions).size===4)
