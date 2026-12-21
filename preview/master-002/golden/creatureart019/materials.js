// creatureart019/materials.js
// LIVE WORLD ENGINE — MASTER-019D
// Shared Geometry & Material Pool (iPhone Safari 60 FPS budget) + Clean dispose().

import * as T from '../../foundation/vendor/three.module.min.js';

export class ResourcePool019D {
  constructor() {
    this.geometries = new Map();
    this.materials = new Map();
  }

  geo(key, factory) {
    if (!this.geometries.has(key)) {
      this.geometries.set(key, factory());
    }
    return this.geometries.get(key);
  }

  lambert(hex, extra = {}) {
    const key = `L:${hex}:${extra.transparent ? 1 : 0}:${extra.opacity ?? 1}:${extra.side ?? 0}`;
    if (!this.materials.has(key)) {
      this.materials.set(key, new T.MeshLambertMaterial({ color: hex, ...extra }));
    }
    return this.materials.get(key);
  }

  emissive(hex, opacity = 1) {
    const key = `E:${hex}:${opacity}`;
    if (!this.materials.has(key)) {
      this.materials.set(
        key,
        new T.MeshBasicMaterial({
          color: hex,
          transparent: opacity < 1,
          opacity,
          depthWrite: opacity >= 1
        })
      );
    }
    return this.materials.get(key);
  }

  stats() {
    return {
      geometries: this.geometries.size,
      materials: this.materials.size
    };
  }

  dispose() {
    for (const g of this.geometries.values()) g.dispose();
    for (const m of this.materials.values()) m.dispose();
    this.geometries.clear();
    this.materials.clear();
  }
}

export function createPart(pool, geoKey, geoFactory, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new T.Mesh(pool.geo(geoKey, geoFactory), mat);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.scale.set(scale[0], scale[1], scale[2]);
  m.castShadow = false;
  m.receiveShadow = true;
  return m;
}
