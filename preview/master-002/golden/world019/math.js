// world019/math.js
// LIVE WORLD ENGINE — MASTER-019B.2
// Pure zero-dependency geometry, rectilinear terrain grid, LOD edge stitching & Dragon Cave spec.

import { WORLD019_BOUNDS, BIOMES_019, CARAVAN_ROUTES_019 } from './biomes.js';

const { sin, cos, exp, hypot, min, max } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const smooth = v => { const t = clamp(v); return t * t * (3 - 2 * t); };

const {core:c,expanded:e}=WORLD019_BOUNDS
function cuts(a,b,d,f){
  return Object.freeze([a,b,d].flatMap((x,i)=>[0,1,2,3].map(k=>x+([b,d,f][i]-x)*k/4)).concat(f))
}
export const TERRAIN_X_CUTS=cuts(e.minX,c.minX,c.maxX,e.maxX)
export const TERRAIN_Z_CUTS=cuts(e.minZ,c.minZ,c.maxZ,e.maxZ)

export function isCoreCell(ix, iz) {
  return ix >= 4 && ix <= 7 && iz >= 4 && iz <= 7;
}

export function coreOutsideDistance(x, z) {
  const c = WORLD019_BOUNDS.core;
  return max(0, c.minX - x, x - c.maxX, c.minZ - z, z - c.maxZ);
}

export function segmentDist(px, pz, ax, az, bx, bz) {
  const ux = bx - ax, uz = bz - az;
  const l2 = ux * ux + uz * uz || 1e-8;
  const t = clamp(((px - ax) * ux + (pz - az) * uz) / l2);
  return hypot(px - (ax + ux * t), pz - (az + uz * t));
}

export function expansionHeight019(x, z, legacyHeightFn = null) {
  if(legacyHeightFn?.terrain020)return legacyHeightFn(x,z);
  const e = WORLD019_BOUNDS.expanded;
  const cx = clamp(x, e.minX, e.maxX);
  const cz = clamp(z, e.minZ, e.maxZ);
  const out = coreOutsideDistance(cx, cz);
  const baseLegacy = legacyHeightFn ? legacyHeightFn(cx, cz) : 2.5;
  if (out <= 1e-6) return baseLegacy;

  let h = 2.6 + 1.35 * sin(cx * 0.021 + cz * 0.017) + 1.05 * cos(cx * 0.037 - cz * 0.029);
  for (const b of Object.values(BIOMES_019)) {
    if (b.protectedReference) continue;
    const dx = cx - b.center[0], dz = cz - b.center[1];
    const w = exp(-((dx * dx + dz * dz) / (b.radius * b.radius * 0.72)));
    const detail = b.elevation.amp * (0.5 + 0.5 * sin(cx * 0.055 + cz * 0.048));
    h += (b.elevation.base + detail - 2.6) * w;
  }

  for(const b of Object.values(BIOMES_019)){
    if(b.protectedReference)continue;
    const d=hypot(cx-b.center[0],cz-b.center[1]);
    h+=(b.elevation.base-h)*(1-smooth((d-b.siteRadius-5)/35));
  }
  for(const {waystation:s} of CARAVAN_ROUTES_019) {
    const d=hypot(cx-s.x,cz-s.z);
    if(d<15 && s.height!=null)h+=(s.height-h)*(1-smooth((d-7)/8));
  }

  const blendOut = smooth(out / 38);
  return baseLegacy + (h - baseLegacy) * blendOut;
}

// Pure LOD edge stitcher: snaps odd border vertices of a high-LOD (seg=16) chunk
// onto the exact linear segments of an adjacent low-LOD (seg=8) chunk -> 0.000m cracks.
// neighborMask bitflags: 1=north(iz-1), 2=south(iz+1), 4=west(ix-1), 8=east(ix+1)
export function stitchEdgeHeights(gridY, seg, neighborMask) {
  const row = seg + 1;
  if (neighborMask & 1) {
    for (let i = 1; i < seg; i += 2) gridY[i] = (gridY[i - 1] + gridY[i + 1]) * 0.5;
  }
  if (neighborMask & 2) {
    const off = seg * row;
    for (let i = 1; i < seg; i += 2) gridY[off + i] = (gridY[off + i - 1] + gridY[off + i + 1]) * 0.5;
  }
  if (neighborMask & 4) {
    for (let j = 1; j < seg; j += 2) gridY[j * row] = (gridY[(j - 1) * row] + gridY[(j + 1) * row]) * 0.5;
  }
  if (neighborMask & 8) {
    for (let j = 1; j < seg; j += 2) gridY[j * row + seg] = (gridY[(j - 1) * row + seg] + gridY[(j + 1) * row + seg]) * 0.5;
  }
  return gridY;
}

export function getDragonCaveSpec() {
  return Object.freeze({
    openingWidth: 7.4,
    interiorHeight: 6.2,
    interiorDepth: 16.0,
    wallThickness: 2.6,
    hollow: true,
    entranceDirection: [0, 0, 1],
    hoardLocalPos: [0, 0.2, -9.5],
    hoardRadius: 3.4
  });
}
