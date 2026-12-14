import assert from 'node:assert/strict';
import {festivalStrength as f} from '../preview/master-002/foundation/life182/winter-festival.js';
let count=0;
for(let i=0;i<=100;i++)for(let j=0;j<=80;j++){
 const v=f(i/100,j/2);assert(Number.isFinite(v)&&v>=0&&v<=1);
 if(i===0||j>=72)assert.equal(v,0);
 if(i>0)assert(v+1e-12>=f((i-1)/100,j/2));
 if(j>0)assert(v-1e-12<=f(i/100,(j-1)/2));count++;
}
assert.equal(f(1,10),1);assert.equal(f(.35,10),0);console.log(count+' festival visibility samples passed');
