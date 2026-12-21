// world019/math.js
// LIVE WORLD ENGINE — MASTER-019B.2
// Pure zero-dependency geometry, rectilinear terrain grid, LOD edge stitching & Dragon Cave spec.

import { WORLD019_BOUNDS, BIOMES_019, CARAVAN_ROUTES_019 } from './biomes.js';

const { sin, cos, exp, hypot, min, max } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const smooth = v => { const t = clamp(v); return t * t * (3 - 2 * t); };

// Exact rectilinear grid aligned to CORE [-220..220, -190..190] and EXPANDED [-480..480, -420..420].
// Cells with ix in [4..7] AND iz in [4..7] form the protected core and are NEVER generated.
export const TERRAIN_X_CUTS = Object.freeze([-480, -415, -350, -285, -220, -110, 0, 110, 220, 285, 350, 415, 480]);
export const TERRAIN_Z_CUTS = Object.freeze([-420, -362.5, -305, -247.5, -190, -95, 0, 95, 190, 247.5, 305, 362.5, 420]);

export function isCoreCell(ix, iz) {
  return ix >= 4 && ix <= 7 && iz >= 4 && iz <= 7;
}

export function coreOutsideDistance(x, z) {
  const c = WORLD019_BOUNDS.core;
  return max(0, c.minX - x, x - c.maxX, c.minZ - z, z - c.maxZ);
}

function segmentDist(px, pz, ax, az, bx, bz) {
  const ux = bx - ax, uz = bz - az;
  const l2 = ux * ux + uz * uz || 1e-8;
  const t = clamp(((px - ax) * ux + (pz - az) * uz) / l2);
  return hypot(px - (ax + ux * t), pz - (az + uz * t));
}

export function expansionHeight019(x, z, legacyHeightFn = null) {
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

  for (const route of CARAVAN_ROUTES_019) {
    const pts = route.points;
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i];
      const d = segmentDist(cx, cz, ax, az, bx, bz);
      if (d < route.width * 2.2) {
        const blend = 1 - smooth((d - route.width * 0.6) / (route.width * 1.6));
        const graded = min(h, 14.5);
        h += (graded - h) * blend * 0.65;
      }
    }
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
