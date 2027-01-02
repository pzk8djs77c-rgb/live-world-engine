import {craft,craftEnabled} from '../paths021/craft.js'
import {manor} from '../paths021/manor.js'
// world019/gothic_sites.js
// LIVE WORLD ENGINE — MASTER-019B.2
// Detailed Batched Cozy-Gothic Architecture (createSiteBatch)
// + True Hollow Dragon Cave Geometry (hollowCaveVault) with Walkable Interior & Gold Hoard.

import * as T from '../../foundation/vendor/three.module.min.js';
import { BIOMES_019 } from './biomes.js';
import { expansionHeight019, getDragonCaveSpec } from './math.js';

export { getDragonCaveSpec };

const { cos, sin, PI } = Math;

// Lightweight vertex-colored batched mesh builder (1 draw call per material per site)
export function createSiteBatch(mat) {
  const pos = [], col = [], idx = [];
  const tmp = new T.Color();

  function vtx(x, y, z, hex, lum = 1) {
    tmp.setHex(hex).multiplyScalar(lum);
    pos.push(x, y, z);
    col.push(tmp.r, tmp.g, tmp.b);
    return pos.length / 3 - 1;
  }

  function quad(a, b, c, d) {
    idx.push(a, b, c, a, c, d);
  }

  function taperedBox(x, y, z, w, h, d, hex, topScale = 1.0, yaw = 0) {
    const co = cos(yaw), si = sin(yaw);
    const hw = w * 0.5, hd = d * 0.5;
    const pts = [
      [-hw, 0, -hd], [hw, 0, -hd], [hw, 0, hd], [-hw, 0, hd],
      [-hw * topScale, h, -hd * topScale], [hw * topScale, h, -hd * topScale],
      [hw * topScale, h, hd * topScale], [-hw * topScale, h, hd * topScale]
    ];
    const base = pos.length / 3;
    for (let i = 0; i < 8; i++) {
      const [px, py, pz] = pts[i];
      vtx(x + px * co + pz * si, y + py, z + pz * co - px * si, hex, i >= 4 ? 1.04 : 0.78);
    }
    quad(base + 0, base + 1, base + 2, base + 3);
    quad(base + 4, base + 7, base + 6, base + 5);
    quad(base + 0, base + 4, base + 5, base + 1);
    quad(base + 1, base + 5, base + 6, base + 2);
    quad(base + 2, base + 6, base + 7, base + 3);
    quad(base + 3, base + 7, base + 4, base + 0);
  }

  function prism(x, y, z, rBot, rTop, h, segs, hex) {
    const base = pos.length / 3;
    for (let q = 0; q < 2; q++) {
      const r = q ? rTop : rBot;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * PI * 2;
        vtx(x + cos(a) * r, y + h * q, z + sin(a) * r, hex, q ? 1.03 : 0.76);
      }
    }
    for (let i = 0; i < segs; i++) {
      const n = (i + 1) % segs;
      quad(base + i, base + segs + i, base + segs + n, base + n);
      if (i > 0 && i < segs - 1) {
        idx.push(base + segs, base + segs + n, base + segs + i);
        idx.push(base, base + i, base + n);
      }
    }
  }

  // Hollow vaulted tunnel/cave shell: open at z = +4.0 (south entrance), closed at zEnd (back wall)
  function hollowCaveVault(cx, cy, cz, spec, rockHex, innerHex) {
    const rings = 7;
    const archSegs = 12;
    const rxIn = spec.openingWidth * 0.5;
    const ryIn = spec.interiorHeight;
    const rxOut = rxIn + spec.wallThickness;
    const ryOut = ryIn + spec.wallThickness * 1.15;
    const zStart = 4.0;
    const zEnd = zStart - spec.interiorDepth;

    const inRings = [], outRings = [];
    for (let r = 0; r < rings; r++) {
      const f = r / (rings - 1);
      const z = zStart + (zEnd - zStart) * f;
      const taper = 1.0 - f * 0.14;
      const ir = [], or = [];
      for (let k = 0; k <= archSegs; k++) {
        const a = (k / archSegs) * PI;
        const jag = 1.0 + 0.08 * sin(k * 2.3 + r * 1.7);
        ir.push(vtx(cx + cos(a) * rxIn * taper, cy + sin(a) * ryIn * taper, cz + z, innerHex, 0.55 + 0.2 * sin(a)));
        or.push(vtx(cx + cos(a) * rxOut * jag, cy + sin(a) * ryOut * jag, cz + z, rockHex, 0.75 + 0.3 * sin(a)));
      }
      inRings.push(ir);
      outRings.push(or);
    }

    for (let r = 0; r < rings - 1; r++) {
      for (let k = 0; k < archSegs; k++) {
        quad(inRings[r][k], inRings[r][k + 1], inRings[r + 1][k + 1], inRings[r + 1][k]);
        quad(outRings[r][k], outRings[r + 1][k], outRings[r + 1][k + 1], outRings[r][k + 1]);
      }
    }
    // Front entrance lip connecting inner & outer arch (leaves entrance completely open)
    for (let k = 0; k < archSegs; k++) {
      quad(outRings[0][k], outRings[0][k + 1], inRings[0][k + 1], inRings[0][k]);
    }
    // Back cavern wall closing the far end at zEnd
    const backCenter = vtx(cx, cy + ryIn * 0.35, cz + zEnd, innerHex, 0.42);
    const last = inRings[rings - 1];
    for (let k = 0; k < archSegs; k++) {
      idx.push(last[k], last[k + 1], backCenter);
    }
    // Walkable cavern floor inside the hollow chamber
    taperedBox(cx, cy - 0.35, cz + (zStart + zEnd) * 0.5, spec.openingWidth * 1.04, 0.38, spec.interiorDepth, 0x3b3540, 1.0);
  }

  function flush(parent, castShadow = true) {
    if (!pos.length) return null;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    const m = new T.Mesh(g, mat);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    pos.length = col.length = idx.length = 0;
    return m;
  }

  return { taperedBox, prism, hollowCaveVault, flush };
}

export function createGothicSites019(scene, U, placement, legacyHeightFn = null) {
  const sites = [];
  const detail=U?.roaming&&craftEnabled()?craft():null
  let estate
  const disposables = { geos: [], mats: [] };
  const solidMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const glowMat = new T.MeshBasicMaterial({ vertexColors: true });
  disposables.mats.push(solidMat, glowMat);

  const sb = createSiteBatch(solidMat);
  const gb = createSiteBatch(glowMat);

  function makeSite(biomeId) {
    const b = BIOMES_019[biomeId];
    const [x, z] = b.center;
    const y = expansionHeight019(x, z, legacyHeightFn);
    placement.register(`site_${biomeId}`, x, z, b.siteRadius, 'gothic_site');
    const g = new T.Group();
    g.name = `world019-${biomeId}`;
    g.position.set(x, y, z);
    scene.add(g);
    sites.push({ id: biomeId, g, x, z, y, radius: b.siteRadius, entrance: b.entrance });
    return g;
  }

  // 1. Medieval Castle with Curtain Walls, Battlements, Gatehouse & Keep
  {
    const g = makeSite('castle_highlands');
    if(!U?.castle021){
    sb.taperedBox(0, -1.2, 0, 12.4, 2.2, 10.8, 0x726d78, 0.96);
    sb.taperedBox(0, 1.0, 0, 11.4, 8.6, 9.8, 0x8a8590, 0.97);
    for (let k = -4; k <= 4; k += 2) {
      sb.taperedBox(k, 9.6, 4.7, 1.0, 0.85, 0.65, 0x7d7883);
      sb.taperedBox(k, 9.6, -4.7, 1.0, 0.85, 0.65, 0x7d7883);
    }
    for (const sx of [-7.8, 7.8]) {
      for (const sz of [-6.8, 6.8]) {
        sb.prism(sx, -1.2, sz, 2.2, 1.9, 11.6, 8, 0x7d7885);
        sb.prism(sx, 10.4, sz, 2.25, 2.25, 0.75, 8, 0x6c6773);
        sb.prism(sx, 11.15, sz, 2.45, 0.12, 4.4, 8, 0x385678);
      }
    }
    sb.taperedBox(0, -0.8, -6.8, 13.0, 5.4, 1.6, 0x7c7782);
    sb.taperedBox(0, -0.8, 6.8, 13.0, 5.4, 1.6, 0x7c7782);
    sb.taperedBox(-7.8, -0.8, 0, 1.6, 5.4, 11.0, 0x7c7782);
    for (const sz of [-2.8, 2.8]) {
      sb.taperedBox(8.2, -0.8, sz, 2.6, 7.6, 2.6, 0x827d8a, 0.95);
      sb.taperedBox(9.6, 4.2, sz, 0.18, 2.4, 0.75, 0xb83b3b);
    }
    sb.taperedBox(8.2, 4.4, 0, 2.4, 2.4, 3.8, 0x787380);
    for (const sz of [-2.4, 0, 2.4]) gb.taperedBox(5.75, 5.2, sz, 0.14, 1.6, 0.85, 0xffbe63);
    const m1 = sb.flush(g, true), m2 = gb.flush(g, false);
    if (m1) disposables.geos.push(m1.geometry);
    if (m2) disposables.geos.push(m2.geometry);
    }
  }

  // 2. Mage Tower with Flying Buttresses, Observatory Balcony & Floating Arcane Crystal
  {
    const g = makeSite('mage_spire');
    if(detail)disposables.geos.push(detail.observatory(g).geometry)
    sb.prism(0, -1.2, 0, 4.4, 3.6, 3.2, 10, 0x675f78);
    sb.prism(0, 2.0, 0, 3.3, 2.6, 12.2, 10, 0x7b718c);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + PI * 0.25;
      sb.taperedBox(cos(a) * 4.0, -1.0, sin(a) * 4.0, 1.2, 6.2, 2.2, 0x686078, 0.7, -a);
    }
    sb.prism(0, 13.8, 0, 3.6, 3.9, 0.8, 10, 0x8b819c);
    sb.prism(0, 14.6, 0, 3.6, 0.15, 5.6, 10, 0x3b4988);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * PI * 2;
      gb.taperedBox(cos(a) * 3.0, 7.5 + (i % 2) * 2.5, sin(a) * 3.0, 0.55, 1.4, 0.55, 0x7ae8ff);
    }
    const m1 = sb.flush(g, true), m2 = gb.flush(g, false);
    if (m1) disposables.geos.push(m1.geometry);
    if (m2) disposables.geos.push(m2.geometry);

    const crystalGeo = new T.OctahedronGeometry(1.15, 0);
    const crystalMat = new T.MeshBasicMaterial({ color: 0x7ae8ff });
    disposables.geos.push(crystalGeo);
    disposables.mats.push(crystalMat);
    const crystal = new T.Mesh(crystalGeo, crystalMat);
    crystal.position.set(0, 21.4, 0);
    g.add(crystal);
    g.userData.crystal = crystal;
  }

  // 3. Vampire Manor with Gabled Wings, Mansard Roof & Wrought-Iron Fence
  {
    const g = makeSite('vampire_manor');
    if(U?.roaming)estate=manor(g);else {
    sb.taperedBox(0, -1.0, 0, 12.6, 7.6, 7.6, 0x52495a, 0.98);
    for (const sx of [-7.4, 7.4]) {
      sb.taperedBox(sx, -1.0, 0.8, 4.2, 6.4, 8.8, 0x4b4254, 0.98);
      sb.taperedBox(sx, 5.4, 0.8, 4.5, 2.8, 9.2, 0x332436, 0.25);
    }
    sb.taperedBox(0, 6.6, 0, 13.0, 2.9, 8.0, 0x362638, 0.52);
    sb.prism(0, 9.4, 0, 1.6, 0.12, 4.2, 6, 0x2b1d2e);
    for (const sx of [-3.4, 0, 3.4]) {
      gb.taperedBox(sx, 2.6, 3.85, 0.95, 2.2, 0.14, 0xd94848);
    }
    for (const sx of [-9.5, -5.5, -2.2, 2.2, 5.5, 9.5]) {
      sb.taperedBox(sx, -0.4, 9.2, 0.55, 2.4, 0.55, 0x3b3542, 0.85);
    }
    const m1 = sb.flush(g, true), m2 = gb.flush(g, false);
    if (m1) disposables.geos.push(m1.geometry);
    if (m2) disposables.geos.push(m2.geometry);
  }

  }
  // 4. Old Graveyard (strictly outside core) with Pediment Crypt & Carved Headstones
  {
    const g = makeSite('old_graveyard');
    if(detail)disposables.geos.push(detail.chapel(g).geometry)
    sb.taperedBox(0, -0.6, -4.5, 5.2, 3.8, 6.2, 0x6b6f78, 0.96);
    sb.taperedBox(0, 3.2, -4.5, 5.6, 1.6, 6.6, 0x575b63, 0.22);
    if(!detail)gb.taperedBox(0, 1.4, -1.35, 0.9, 1.8, 0.12, 0x8af5c8);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * PI * 2;
      const hx = cos(a) * 9.5, hz = sin(a) * 8.2;
      if (i % 4 === 0) {
        sb.prism(hx, -0.2, hz, 0.55, 0.12, 2.4, 4, 0x797d85);
      } else {
        sb.taperedBox(hx, -0.2, hz, 0.72, 1.35, 0.24, 0x7d818a, 0.82, a);
      }
    }
    const m1 = sb.flush(g, true), m2 = gb.flush(g, false);
    if (m1) disposables.geos.push(m1.geometry);
    if (m2) disposables.geos.push(m2.geometry);
  }

  // 5. Mountain Dragon Cave — TRUE HOLLOW INTERIOR + Gold Treasure Hoard Inside
  {
    const g = makeSite('dragon_peaks');
    if (!U?.lair021) {
    const spec = getDragonCaveSpec();
    sb.hollowCaveVault(0, 0, 0, spec, 0x4d4654, 0x2c2633);
    sb.prism(-7.2, -1.2, 2.5, 3.8, 1.2, 11.5, 7, 0x564f5e);
    sb.prism(7.2, -1.2, 2.5, 3.8, 1.2, 11.5, 7, 0x564f5e);
    for (const [sx, sz] of [[-1.6, -2.5], [1.8, -5.0], [-0.9, -8.5], [1.4, -10.5]]) {
      sb.prism(sx, spec.interiorHeight - 1.5, sz, 0.08, 0.42, 1.45, 5, 0x3c3542);
    }
    const [hx, hy, hz] = spec.hoardLocalPos;
    gb.prism(hx, hy, hz, spec.hoardRadius, 0.65, 1.85, 9, 0xffc845);
    gb.prism(hx - 1.8, hy, hz + 1.4, 1.2, 0.35, 0.85, 7, 0xffd866);
    gb.taperedBox(hx + 1.4, hy, hz + 1.2, 1.1, 0.75, 0.75, 0xb8742a, 0.95, 0.4);
    const m1 = sb.flush(g, true), m2 = gb.flush(g, false);
    if (m1) disposables.geos.push(m1.geometry);
    if (m2) disposables.geos.push(m2.geometry);
    }
  }

  // 6. Werewolf Hollow with Carved Standing Stones & Bone-Fire Pit
  {
    const g = makeSite('werewolf_hollow');
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI * 2;
      sb.prism(cos(a) * 9.5, -0.6, sin(a) * 9.5, 1.05, 0.42, 3.8 + (i % 3) * 0.9, 6, 0x5c5a63);
    }
    sb.prism(0, -0.2, 0, 2.2, 1.8, 0.55, 8, 0x4a454d);
    gb.prism(0, 0.35, 0, 1.1, 0.15, 0.95, 6, 0xff8c33);
    const m1 = sb.flush(g, true), m2 = gb.flush(g, false);
    if (m1) disposables.geos.push(m1.geometry);
    if (m2) disposables.geos.push(m2.geometry);
  }

  // 7. Witch Glade (protected reference 250–254) — untouched.

  function update(eye, time = 0, night=0, season) {
    if(season)detail?.update(time,night,season)
    if(season)estate?.update(time,night,season)
    const ex = eye.position.x, ez = eye.position.z;
    let visible = 0;
    for (const s of sites) {
      s.g.visible = Math.hypot(s.x - ex, s.z - ez) < 175;
      if (s.g.visible) {
        visible++;
        if (s.g.userData.crystal) {
          s.g.userData.crystal.position.y = 21.4 + sin(time * 2.2) * 0.35;
          s.g.userData.crystal.rotation.y = time * 0.8;
        }
      }
    }
    return { visibleSites: visible };
  }

  function dispose() {
    estate?.dispose();detail?.dispose()
    for (const s of sites) scene.remove(s.g);
    disposables.geos.forEach(g => g.dispose());
    disposables.mats.forEach(m => m.dispose());
  }

  return { update, dispose, sites };
}
