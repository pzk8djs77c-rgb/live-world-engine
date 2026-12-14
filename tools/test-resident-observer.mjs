import assert from 'node:assert/strict';
import {residentKey,observationPoint} from '../preview/master-002/foundation/life200/observation.js';
let count=0;
for(let r=1;r<=3;r++)for(let id=1;id<=16;id++)for(let j=0;j<=100;j++){
 const p={id:'R'+id,name:'Житель '+id,job:'фермер',age:30},site={region:r,name:'Village',x:r*38,z:-r*11},pose={x:Math.sin(j*.1)*5,z:Math.cos(j*.1)*5,stage:'farm-tend',inside:j%7===0},floor=(x,z)=>2+x*.05-z*.04;
 const v=observationPoint(p,pose,site,floor,j/100);assert.equal(v.key,r+':R'+id);assert.equal(v.id,p.id);assert.equal(v.x,site.x+pose.x);assert.equal(v.z,site.z+pose.z);assert.equal(v.y,floor(pose.x,pose.z)+j/100*.204);assert.equal(v.activity,pose.inside?'дома':'ухаживает за грядкой');assert.equal(v.inside,pose.inside);count++;
}
assert.equal(observationPoint({id:'R1'},{x:NaN,z:0},{region:1,x:0,z:0},()=>0,0),null);assert.notEqual(residentKey(1,'R1'),residentKey(2,'R1'));console.log(count+' observer coordinate samples passed');
