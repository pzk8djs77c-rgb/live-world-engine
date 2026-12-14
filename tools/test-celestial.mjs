import assert from 'node:assert/strict';
import {celestialState,glowState} from '../preview/master-002/foundation/life211/celestial.js';
let count=0;
for(let i=0;i<=100;i++)for(let j=0;j<=100;j++){
 const c=celestialState(i/100,j/100,j*.24),g=glowState(i/100,j*.4,j*.12);
 assert([c.stars,c.moon,c.glow,g.opacity,g.fire].every(v=>Number.isFinite(v)&&v>=0&&v<=1));assert(Math.abs(Math.hypot(...c.direction)-1)<1e-10);
 if(i===0)assert(c.stars===0&&c.moon===0&&g.opacity===0&&!g.visible);if(j>=80)assert(!g.visible);if(i)assert(c.stars+1e-12>=celestialState((i-1)/100,j/100,j*.24).stars);count++;
}
assert.equal(celestialState(1,0,0).stars,1);assert(celestialState(1,1,0).stars<.4);assert.deepEqual(celestialState(1,0,24).direction,celestialState(1,0,0).direction);assert(glowState(1,0,0).visible&&!glowState(1,40,0).visible);console.log(count+' celestial and glow samples passed');
