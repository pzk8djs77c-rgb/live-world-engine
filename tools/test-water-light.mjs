import assert from 'node:assert/strict';
import {waterLight as f} from '../preview/master-002/foundation/water-210.js';
let count=0;
for(let i=0;i<=100;i++)for(let j=0;j<=100;j++){const q=f(i/100,j/100);for(const x of Object.values(q))assert(Number.isFinite(x)&&x>=0&&x<=1);if(i){const prev=f((i-1)/100,j/100);for(const k of ['reflection','glint','ice'])assert(q[k]<=prev[k]+1e-12)}count++}
assert.equal(f(0,0).reflection,1);assert(f(1,0).reflection<.27&&f(1,0).glint<.2);assert.equal(f(1,0).ice,.4);assert.equal(f(NaN,Infinity).night,0);assert.equal(f(-1,4).twilight,1);console.log(count+' water lighting samples passed');
