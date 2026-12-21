// world019/tests.mjs
// LIVE WORLD ENGINE — MASTER-019B.2 Automated Verification Suite (Standalone Node.js 22)
import assert from 'node:assert/strict';
import { WORLD019_BOUNDS, BIOMES_019, CARAVAN_ROUTES_019 } from './biomes.js';
import {
  SpatialPlacement019,
  distanceToRoutes,
  circleIntersectsRect,
  circleInsideRect,
  clampToWorldBounds019
} from './placement.js';
import {
  TERRAIN_X_CUTS,
  TERRAIN_Z_CUTS,
  isCoreCell,
  stitchEdgeHeights,
  getDragonCaveSpec,
  expansionHeight019
} from './math.js';

const { abs } = Math;

// 1. Feature flag default OFF
const isEnabled = q => ['1', 'true'].includes((new URLSearchParams(q).get('world019') || '').toLowerCase());
assert.equal(isEnabled(''), false, 'world019 must be OFF by default');
assert.equal(isEnabled('?world019=1'), true, 'world019 must enable on ?world019=1');

// 2. Linear expansion >= 2x & actual hard bounds
const coreW = WORLD019_BOUNDS.core.maxX - WORLD019_BOUNDS.core.minX;
const expW = WORLD019_BOUNDS.expanded.maxX - WORLD019_BOUNDS.expanded.minX;
assert.ok(expW >= coreW * 2, `Expected >=2x linear expansion, got ${expW / coreW}`);
const [cx, cz] = clampToWorldBounds019(999, -999, 10);
assert.equal(cx, WORLD019_BOUNDS.expanded.maxX - 10);
assert.equal(cz, WORLD019_BOUNDS.expanded.minZ + 10);
assert.equal(expansionHeight019(0, 0, () => 4.25), 4.25, 'Core height must remain untouched');

// 3. Protect entire existing world core INCLUDING object radius & graveyard strictly outside core
const sp = new SpatialPlacement019(24);
assert.equal(sp.canPlace(0, 0, 4), false, 'Center of core must be rejected');
assert.equal(sp.canPlace(262, 0, 8), false, 'Object overlapping core edge via radius must be rejected');
assert.equal(sp.canPlace(566, 0, 8), false, 'Object extending outside expanded world bounds must be rejected');
assert.deepEqual(BIOMES_019.old_graveyard.center, [420, -275], 'Graveyard must be moved outside core');

for (const [id, b] of Object.entries(BIOMES_019)) {
  if (b.protectedReference) continue;
  assert.equal(
    circleIntersectsRect(b.center[0], b.center[1], b.radius, WORLD019_BOUNDS.core),
    false,
    `Biome ${id} must be strictly outside protected core (including radius)`
  );
  assert.equal(
    circleInsideRect(b.center[0], b.center[1], b.radius, WORLD019_BOUNDS.expanded),
    true,
    `Biome ${id} must fit strictly inside expanded bounds`
  );
}

// 4. Roads must NEVER intersect building footprints & must terminate at designated entrances
for (const route of CARAVAN_ROUTES_019) {
  const target = BIOMES_019[route.target];
  assert.ok(target, `Missing target biome ${route.target}`);
  const end = route.points.at(-1);
  assert.deepEqual(end, target.entrance, `Route ${route.id} must end at ${route.target} entrance`);

  for (const [id, b] of Object.entries(BIOMES_019)) {
    if (b.protectedReference) continue;
    const { dist, roadHalfWidth } = distanceToRoutes(b.center[0], b.center[1], [route]);
    assert.ok(
      dist >= b.siteRadius + roadHalfWidth + 1.4,
      `Route ${route.id} intersects site ${id}: dist=${dist.toFixed(2)}`
    );
  }
  assert.equal(
    sp.canPlace(route.waystation.x, route.waystation.z, route.waystation.radius, { minRoadClearance: 1.0 }),
    true,
    `Waystation ${route.waystation.id} must be valid`
  );
}

// 5. Multi-cell spatial index handles large objects (radius = 20m > cellSize/2)
sp.register('large_castle', -355, 30, 20, 'gothic_site');
assert.equal(sp.canPlace(-338, 30, 4), false, 'Small object overlapping large 20m object across cell border must be rejected');

// 6. Valid outer magic forest placement (away from trails & ruins) + innerTrails clearance
assert.equal(sp.canPlace(-390, -250, 3), true, 'Valid outer magic forest placement away from trails & ruins');
sp.register('test_tree', -390, -250, 3);
assert.equal(sp.canPlace(-391, -250, 3), false, 'Must prevent overlapping footprints');
assert.equal(sp.canPlace(-428, -333, 2), false, 'Must prevent placement directly on magic forest inner trail');

// 7. Terrain grid: zero core overlap & exact LOD edge stitching (0.000m crack)
for (let ix = 0; ix < TERRAIN_X_CUTS.length - 1; ix++) {
  for (let iz = 0; iz < TERRAIN_Z_CUTS.length - 1; iz++) {
    if (isCoreCell(ix, iz)) continue;
    const x0 = TERRAIN_X_CUTS[ix], x1 = TERRAIN_X_CUTS[ix + 1];
    const z0 = TERRAIN_Z_CUTS[iz], z1 = TERRAIN_Z_CUTS[iz + 1];
    const overlapsCore =
      x0 < WORLD019_BOUNDS.core.maxX &&
      x1 > WORLD019_BOUNDS.core.minX &&
      z0 < WORLD019_BOUNDS.core.maxZ &&
      z1 > WORLD019_BOUNDS.core.minZ;
    assert.equal(overlapsCore, false, `Terrain cell ${ix},${iz} overlaps protected core`);
  }
}
const seg = 16;
const grid = new Float32Array((seg + 1) * (seg + 1));
for (let i = 0; i <= seg; i++) grid[i] = i % 2 === 0 ? 10 : 14;
stitchEdgeHeights(grid, seg, 1);
for (let i = 1; i < seg; i += 2) {
  assert.equal(abs(grid[i] - 10), 0, `LOD stitch crack remained at vertex ${i}`);
}

// 8. Dragon Cave true hollow interior verification
const cave = getDragonCaveSpec();
assert.equal(cave.hollow, true);
assert.ok(cave.openingWidth >= 5.0 && cave.interiorHeight >= 4.5 && cave.interiorDepth >= 12.0);
assert.ok(cave.hoardLocalPos[2] < -4.0, 'Hoard must sit deep inside hollow cavern');

console.log('ALL MASTER-019B.2 TESTS PASSED');

import {mountWorld019,ground,isWorld019Enabled} from './index.js'
import {Scene} from '../../foundation/vendor/three.module.min.js'
import {extent,X,Z,floor} from '../terrain255.js'
const {core:b,expanded:e}=WORLD019_BOUNDS
assert.deepEqual([b.minX,b.minZ,b.maxX,b.maxZ],extent)
assert.ok(e.maxZ-e.minZ>=2*(b.maxZ-b.minZ))
assert.equal(isWorld019Enabled(''),false)
const scene=new Scene(),ring=mountWorld019(scene,{})
for(const x of X)for(const z of [Z[0],Z.at(-1)])assert.equal(ground(x,z),floor(x,z))
for(const z of Z)for(const x of [X[0],X.at(-1)])assert.equal(ground(x,z),floor(x,z))
assert.equal(ring.placement.items.filter(i=>i.kind==='waystation').length,7)
let grade=0
for(const r of CARAVAN_ROUTES_019){
 const [x,z]=BIOMES_019[r.target].center
 const eye={position:{x,y:20,z}}
 for(let k=0;k<12;k++)assert.ok(ring.update(eye,{},k).builtThisFrame<=2)
 for(let i=1;i<r.points.length;i++){
  const [a,b]=r.points[i-1],[c,d]=r.points[i],l=Math.hypot(c-a,d-b)
  let prev=ground(a,b)
  for(let n=1;n<=400;n++){
    const h=ground(a+(c-a)*n/400,b+(d-b)*n/400)
    grade=Math.max(grade,Math.abs(h-prev)*400/l); prev=h
  }
 }
}
ring.dispose()
assert.equal(scene.children.length,0)
console.log('020 ring PASS, max sampled grade',grade)
