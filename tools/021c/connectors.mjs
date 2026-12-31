import assert from 'node:assert/strict'
import {BIOMES_019 as sites,CARAVAN_ROUTES_019 as roads,spurs020} from '../../preview/master-002/golden/world019/biomes.js'
import {sidings,approaches,laneClearance} from '../../preview/master-002/golden/paths021/lanes.js'
import {ground} from '../../preview/master-002/golden/world019/lattice020.js'
const paths=[...roads,...spurs020,...sites.magic_forest.innerTrails,...sidings,...approaches]
let maxGrade=0,n=0
for(const {points,width} of paths)for(let i=1;i<points.length;i++){
 const [x,z]=points[i-1],[u,v]=points[i],len=Math.hypot(u-x,v-z)
 const k=Math.ceil(len/.25)
 let h=ground(x,z)
 for(let j=1;j<=k;j++){
  const a=x+(u-x)*j/k,b=z+(v-z)*j/k,y=ground(a,b)
  assert.ok(laneClearance(a,b)<=-width*.5+1e-5)
  assert.ok(!(a>-165&&a<73&&b>-82&&b<365))
  maxGrade=Math.max(maxGrade,Math.abs(y-h)*k/len)
  h=y;n++
 }
}
assert(maxGrade<.55)
console.log({n,maxGrade})
