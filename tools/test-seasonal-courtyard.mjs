import assert from 'node:assert/strict';
import {seasonVisibility as f,seasonalProps} from '../preview/master-002/foundation/life183/seasonal-courtyard.js';
let count=0;
for(let i=0;i<=100;i++)for(let j=0;j<=80;j++){
 const v=f(i/100,j/2);assert(Number.isFinite(v)&&v>=0&&v<=1);if(i===0||j>=70)assert.equal(v,0);
 if(i>0)assert(v+1e-12>=f((i-1)/100,j/2));if(j>0)assert(v-1e-12<=f(i/100,(j-1)/2));count++;
}
assert.equal(f(1,10),1);assert.equal(f(NaN,10),0);
for(const season of ['spring','summer','autumn'])for(let region=1;region<=3;region++){
 let n=0,animated=0;const pt=(x,y,z)=>{assert([x,y,z].every(Number.isFinite));assert(Math.abs(x)>1.65&&Math.abs(x)<5.2&&z>6.8&&z<10.5)};
 seasonalProps({put:(name,t,x,y,z,w,h,d,k=0)=>{pt(x,y,z);assert([w,h,d].every(v=>Number.isFinite(v)&&v>0));assert(['box','twig','bud','flared','drum','log'].includes(name));n++;if(k===9)animated++},tri:(a,b,c,t,k=0)=>{[a,b,c].forEach(q=>pt(...q));n++;if(k===9)animated++},beam:(a,b,w)=>{pt(...a);pt(...b);assert(w>0);n++}},(x,z)=>.4+.12*x-.04*z,region,season);
 assert(n<240&&animated>0);
}
console.log(count+' visibility samples and nine prop plans passed');
