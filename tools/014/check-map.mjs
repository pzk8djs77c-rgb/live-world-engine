import {world,local,roads,stops} from '../../preview/master-002/golden/world255.js';
import {routeFor,pointAt} from '../../preview/master-002/foundation/roads230.js';
import assert from 'node:assert/strict';
let worst=0,n=0;
function sample(x,z){let [a,b]=local(...world(x,z));worst=Math.max(worst,Math.hypot(x-a,z-b));n++}
for(let x=-143;x<=145;x+=2)for(let z=-132;z<=105;z++)sample(x,z);
for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(a!==b)for(let risk of [true,false]){
 const route=routeFor(a,b,risk);assert(route);
 for(let d=0;d<route.length;d+=.17){const {x,z}=pointAt(route,d);sample(x,z)}
}
assert(worst<1e-8);
console.log(JSON.stringify({n,worst,routes:24,edges:roads.length,stops:Object.keys(stops)}))
