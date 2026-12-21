// world019/placement.js
// LIVE WORLD ENGINE — MASTER-019B.2
// Multi-Cell Spatial Hash Index (exact for any object radius),
// Full Core Protection (including object radius), Hard Expanded Bounds & Road Clearance.

import { CARAVAN_ROUTES_019, BIOMES_019, WORLD019_BOUNDS } from './biomes.js';

const { hypot, max, min, floor } = Math;

export function circleIntersectsRect(cx, cz, radius, rect) {
  const qx = max(rect.minX, min(cx, rect.maxX));
  const qz = max(rect.minZ, min(cz, rect.maxZ));
  return hypot(cx - qx, cz - qz) < radius;
}

export function circleInsideRect(cx, cz, radius, rect) {
  return (
    cx - radius >= rect.minX &&
    cx + radius <= rect.maxX &&
    cz - radius >= rect.minZ &&
    cz + radius <= rect.maxZ
  );
}

export function clampToWorldBounds019(x, z, margin = 0) {
  const e = WORLD019_BOUNDS.expanded;
  return [
    max(e.minX + margin, min(e.maxX - margin, x)),
    max(e.minZ + margin, min(e.maxZ - margin, z))
  ];
}

export function allRoutes019() {
  return [...CARAVAN_ROUTES_019, ...BIOMES_019.magic_forest.innerTrails];
}

export function distanceToRoutes(x, z, routes = allRoutes019()) {
  let best = Infinity;
  let nearestWidth = 0;
  let nearestId = null;
  for (const r of routes) {
    const pts = r.points;
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i];
      const ux = bx - ax, uz = bz - az;
      const l2 = ux * ux + uz * uz || 1e-8;
      const t = max(0, min(1, ((x - ax) * ux + (z - az) * uz) / l2));
      const d = hypot(x - (ax + ux * t), z - (az + uz * t));
      if (d < best) {
        best = d;
        nearestWidth = r.width;
        nearestId = r.id;
      }
    }
  }
  return { dist: best, roadHalfWidth: nearestWidth * 0.5, routeId: nearestId };
}

export class SpatialPlacement019 {
  constructor(cellSize = 24) {
    this.cellSize = cellSize;
    this.cells = new Map();
    this.items = [];
    this.maxRadius = 0;
  }

  _key(cx, cz) {
    return `${cx},${cz}`;
  }

  _cellRange(x, z, radius) {
    return [
      floor((x - radius) / this.cellSize),
      floor((x + radius) / this.cellSize),
      floor((z - radius) / this.cellSize),
      floor((z + radius) / this.cellSize)
    ];
  }

  canPlace(x, z, radius, { minRoadClearance = 1.4, allowCore = false, ignoreRoutes = false } = {}) {
    if (!Number.isFinite(x) || !Number.isFinite(z) || radius <= 0) return false;

    // 1. Enforce actual expanded map boundaries including object radius
    if (!circleInsideRect(x, z, radius, WORLD019_BOUNDS.expanded)) return false;

    // 2. Protect the entire existing world core including boundary & object radius
    if (!allowCore && circleIntersectsRect(x, z, radius, WORLD019_BOUNDS.core)) return false;

    // 3. Enforce clearance from all caravan routes and magic forest trails
    if (!ignoreRoutes) {
      const { dist, roadHalfWidth } = distanceToRoutes(x, z);
      if (dist < roadHalfWidth + radius + minRoadClearance) return false;
    }

    // 4. Exact multi-cell query: every object is registered in all cells its AABB touches
    const [minCX, maxCX, minCZ, maxCZ] = this._cellRange(x, z, radius);
    const seen = new Set();
    for (let i = minCX; i <= maxCX; i++) {
      for (let j = minCZ; j <= maxCZ; j++) {
        const list = this.cells.get(this._key(i, j));
        if (!list) continue;
        for (const it of list) {
          if (seen.has(it)) continue;
          seen.add(it);
          if (hypot(it.x - x, it.z - z) < it.radius + radius) return false;
        }
      }
    }
    return true;
  }

  register(id, x, z, radius, kind = 'structure') {
    const rec = { id, x, z, radius, kind };
    this.items.push(rec);
    if (radius > this.maxRadius) this.maxRadius = radius;
    const [minCX, maxCX, minCZ, maxCZ] = this._cellRange(x, z, radius);
    for (let i = minCX; i <= maxCX; i++) {
      for (let j = minCZ; j <= maxCZ; j++) {
        const k = this._key(i, j);
        if (!this.cells.has(k)) this.cells.set(k, []);
        this.cells.get(k).push(rec);
      }
    }
    return rec;
  }
}
