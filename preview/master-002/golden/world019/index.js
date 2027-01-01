import {atmosphere} from '../continuity/atmosphere.js'
// world019/index.js
// LIVE WORLD ENGINE — MASTER-019B.2 Main Entry Point (Namespace: world019)
// Feature-flagged (?world019=1, default OFF). Preserves core world, camera, buildings, roads, NPCs, saves.

import { WORLD019_BOUNDS, BIOMES_019, CARAVAN_ROUTES_019, getBiomeAt } from './biomes.js';
import {
  TERRAIN_X_CUTS,
  TERRAIN_Z_CUTS,
  isCoreCell,
  coreOutsideDistance,
  expansionHeight019,
  stitchEdgeHeights,
  getDragonCaveSpec
} from './math.js';
import { createTerrainStreamer019 } from './terrain.js';
import {
  SpatialPlacement019,
  distanceToRoutes,
  circleIntersectsRect,
  circleInsideRect,
  clampToWorldBounds019
} from './placement.js';
import { createInfrastructure019 } from './infrastructure.js';
import { createMagicForest019 } from './magic_forest.js';
import { createGothicSites019 } from './gothic_sites.js';
import { createSeasonController019 } from './seasons.js';

export {
  WORLD019_BOUNDS,
  BIOMES_019,
  CARAVAN_ROUTES_019,
  getBiomeAt,
  TERRAIN_X_CUTS,
  TERRAIN_Z_CUTS,
  isCoreCell,
  coreOutsideDistance,
  expansionHeight019,
  stitchEdgeHeights,
  getDragonCaveSpec,
  SpatialPlacement019,
  distanceToRoutes,
  circleIntersectsRect,
  circleInsideRect,
  clampToWorldBounds019
};

export function isWorld019Enabled(search = typeof location !== 'undefined' ? location.search : '') {
  const v = (new URLSearchParams(search).get('world019') || '').trim().toLowerCase();
  return v === '1' || v === 'true';
}

import {ground} from './lattice020.js'
export {ground}
export function mountWorld019(scene, U, { legacyHeightFn = ground, maxChunksPerFrame = 2 } = {}) {
  const flags=new URLSearchParams(globalThis.location?.search)
  const air=U?.roaming&&flags.get('continuity021c')!=='0'&&flags.get('atmosphere021c')!=='0'?atmosphere(scene,flags):null
  if(air)scene.userData.atmosphere021c=air
  const placement = new SpatialPlacement019(24);
  const terrain = createTerrainStreamer019(scene, U, { legacyHeightFn, maxChunksPerFrame });
  const gothicSites = createGothicSites019(scene, U, placement, legacyHeightFn);
  const infrastructure = createInfrastructure019(scene, U, placement, legacyHeightFn);
  const magicForest = createMagicForest019(scene, U, placement, legacyHeightFn);
  const seasons = createSeasonController019(scene, U, { legacyHeightFn });

  function update(eye, season, time = 0, night = 0, focus = null, raining = false) {
    const tStats = terrain.update(eye,season,focus);
    const gStats = gothicSites.update(eye,time,night,season);
    const iStats = infrastructure.update(eye, season, time, night, focus, raining);
    magicForest.update(eye, season, night, time,focus);
    const sStats = seasons.update(season, night, eye,time,focus);
    return { ...tStats, ...gStats, ...iStats, ...sStats };
  }

  function dispose() {
    if(air){air.dispose();delete scene.userData.atmosphere021c}
    terrain.dispose();
    gothicSites.dispose();
    infrastructure.dispose();
    magicForest.dispose();
    seasons.dispose();
  }

  return { update, dispose, placement };
}
