// preview/master-002/golden/environment259.js
// LIVE WORLD ENGINE — GEMINI-002 (Build 259)
// Isolated Art Direction & Environment Module.
// Default OFF. Enable via ?env259=1 or granular flags: rocks, gates, pines, horizon.
// No writes to simulation, camera, touchWorld picking (userData), or saves.

import * as T from '../foundation/vendor/three.module.min.js';
import { world, stops } from './world255.js';
import { floor } from './terrain255.js';
import { rng } from './land252.js';
import { track } from './parchment256.js';

const { sin, cos, hypot, PI, max, min, abs } = Math;

// --- Feature Flag Parser (Default: ALL OFF) ---
export function parseEnv259Flags(search = '') {
  const p = new URLSearchParams(search);
  const raw = (p.get('env259') || '').trim().toLowerCase();
  const baseAll = raw === '1' || raw === 'true' || raw === 'all';
  const tokens = new Set(raw.split(',').map(s => s.trim()).filter(Boolean));
  const flag = name => {
    const specific = p.get('env259_' + name);
    if (specific === '0' || specific === 'false') return false;
    if (specific === '1' || specific === 'true') return true;
    return baseAll || tokens.has(name);
  };
  const rocks = flag('rocks');
  const gates = flag('gates');
  const pines = flag('pines');
  const horizon = flag('horizon');
  return {
    enabled: rocks || gates || pines || horizon,
    rocks,
    gates,
    pines,
    horizon
  };
}

// --- Material A: Carved Gothic Masonry (ONLY for gates & WallEntrance) ---
function createMasonryMaterial(U) {
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  mat.customProgramCacheKey = () => 'env259-masonry-v2';
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader =
      'varying vec3 vW; varying vec3 vN;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvN = normalize(mat3(modelMatrix) * objectNormal);'
      );
    s.fragmentShader =
      'varying vec3 vW; varying vec3 vN; uniform vec4 season; uniform float night;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        // Dressed stone courses & mortar joints (masonry only)
        float row = floor(vW.y * 2.6);
        float courseY = abs(fract(vW.y * 2.6) - 0.5);
        float courseX = abs(fract((vW.x + vW.z) * 0.95 + mod(row, 2.0) * 0.5) - 0.5);
        float mortar = smoothstep(0.43, 0.495, max(courseX, courseY));
        float grain = 0.91 + 0.09 * sin(vW.x * 7.3 + vW.y * 5.1 + vW.z * 6.7);
        outgoingLight *= (grain - mortar * 0.24);

        // Warm moss on upper ledges
        float up = clamp(vN.y, 0.0, 1.0);
        float moss = smoothstep(0.62, 0.90, up) * (1.0 - season.w * 0.88);
        vec3 mossCol = mix(vec3(0.20, 0.35, 0.18), vec3(0.44, 0.31, 0.14), season.z);
        outgoingLight = mix(outgoingLight, outgoingLight * 0.45 + mossCol * (0.42 - night * 0.30), moss * 0.52);

        // Winter snow accumulation
        float snow = smoothstep(0.48, 0.84, up) * season.w * 0.90;
        outgoingLight = mix(outgoingLight, vec3(0.73, 0.85, 0.96) * (1.0 - night * 0.72), snow);
        #include <opaque_fragment>
        `
      );
  };
  return mat;
}

// --- Material B: Natural Mountain Rock (NO masonry seams; organic strata + soil skirt + snow) ---
function createNaturalRockMaterial(U) {
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  mat.customProgramCacheKey = () => 'env259-rock-v2';
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader =
      'attribute float baseBlend; varying vec3 vW; varying vec3 vN; varying float vBase;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvN = normalize(mat3(modelMatrix) * objectNormal);\nvBase = baseBlend;'
      );
    s.fragmentShader =
      'varying vec3 vW; varying vec3 vN; varying float vBase; uniform vec4 season; uniform float night;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        // Organic geological strata & weathered fissures (no brick/mortar seams)
        float warp = sin(vW.x * 0.42 + vW.z * 0.37) * 1.45 + cos(vW.z * 0.71 - vW.x * 0.29) * 0.65;
        float strata = sin(vW.y * 3.1 + warp) * 0.5 + 0.5;
        float micro = sin(vW.x * 3.8 + vW.z * 4.2 + vW.y * 2.1) * 0.08;
        outgoingLight *= (0.82 + 0.24 * strata + micro);

        // Natural soil-to-rock transition at foothill base
        vec3 soilCol = mix(vec3(0.24, 0.35, 0.20), vec3(0.44, 0.30, 0.14), season.z);
        soilCol = mix(soilCol, vec3(0.68, 0.80, 0.92), season.w * 0.85) * (1.0 - night * 0.72);
        outgoingLight = mix(outgoingLight, soilCol, clamp(vBase, 0.0, 1.0) * 0.68);

        // Lichen & highland moss on flat ledges
        float up = clamp(vN.y, 0.0, 1.0);
        float moss = smoothstep(0.65, 0.92, up) * (1.0 - smoothstep(11.0, 16.0, vW.y)) * (1.0 - season.w * 0.9);
        outgoingLight = mix(outgoingLight, vec3(0.26, 0.38, 0.22) * (1.0 - night * 0.7), moss * 0.45);

        // Snow-capped peaks (altitude + winter season)
        float peakSnow = smoothstep(10.5, 16.5, vW.y + warp * 0.8);
        float snow = smoothstep(0.40, 0.80, up) * max(season.w * 0.92, peakSnow * 0.88);
        outgoingLight = mix(outgoingLight, vec3(0.76, 0.87, 0.96) * (1.0 - night * 0.70), snow);
        #include <opaque_fragment>
        `
      );
  };
  return mat;
}

// --- Pure Math Helper: Pointed Gothic Arch Curve (exported for unit tests) ---
export function gothicArchPoint(t, halfSpan, springY, rise, radialOffset = 0) {
  // t in [0, 1]: left half [0, 0.5] and right half [0.5, 1] meet at a subtle pointed apex.
  const u = t * 2 - 1; // -1 to 1
  const a = t * PI;
  const cx = cos(a) * halfSpan;
  const cy = sin(a) * rise + (1 - abs(u)) * (rise * 0.14);
  // Outward unit normal approximation for exact radial thickness
  const eps = 1e-4;
  const t0 = max(0, t - eps), t1 = min(1, t + eps);
  const u0 = t0 * 2 - 1, u1 = t1 * 2 - 1;
  const dx = (cos(t1 * PI) - cos(t0 * PI)) * halfSpan;
  const dy = (sin(t1 * PI) - sin(t0 * PI)) * rise + ((1 - abs(u1)) - (1 - abs(u0))) * (rise * 0.14);
  const len = hypot(dx, dy) || 1;
  // Normal pointing outward from arch center
  const nx = -dy / len;
  const ny = dx / len;
  // Ensure normal points outward (away from (0, 0))
  const sign = (nx * cx + ny * cy) >= 0 ? 1 : -1;
  return [cx + sign * nx * radialOffset, springY + cy + sign * ny * radialOffset];
}

// --- Masonry Geometry Builder (True Wedge Voussoirs, Zero Gaps) ---
function createMasonryBuilder(mat) {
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

  // Exact rectangular/tapered block
  function block(x, y, z, w, h, d, hex, topScale = 1.0, yaw = 0) {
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
      vtx(x + px * co + pz * si, y + py, z + pz * co - px * si, hex, i >= 4 ? 1.03 : 0.78);
    }
    quad(base + 0, base + 1, base + 2, base + 3);
    quad(base + 4, base + 7, base + 6, base + 5);
    quad(base + 0, base + 4, base + 5, base + 1);
    quad(base + 1, base + 5, base + 6, base + 2);
    quad(base + 2, base + 6, base + 7, base + 3);
    quad(base + 3, base + 7, base + 4, base + 0);
  }

  // True wedge-shaped voussoirs: adjacent stones share exact interface plane -> 0.000 m gap.
  function gothicArch(cx, springY, cz, halfSpan, rise, thickness, depth, count, yaw = 0) {
    const co = cos(yaw), si = sin(yaw);
    const toWorld = (lx, ly, lz) => [cx + lx * co + lz * si, ly, cz + lz * co - lx * si];
    const mid = Math.floor(count / 2);

    for (let i = 0; i < count; i++) {
      const t0 = i / count;
      const t1 = (i + 1) / count;
      const isKey = i === mid;
      const outThick = isKey ? thickness * 1.24 : thickness;
      const hd = (isKey ? depth * 1.12 : depth) * 0.5;
      const hex = isKey ? 0x9b8e84 : i % 2 ? 0x847a84 : 0x736c79;

      const [in0x, in0y] = gothicArchPoint(t0, halfSpan, springY, rise, 0);
      const [in1x, in1y] = gothicArchPoint(t1, halfSpan, springY, rise, 0);
      const [out0x, out0y] = gothicArchPoint(t0, halfSpan, springY, rise, outThick);
      const [out1x, out1y] = gothicArchPoint(t1, halfSpan, springY, rise, outThick);

      const base = pos.length / 3;
      const corners = [
        [in0x, in0y, -hd], [out0x, out0y, -hd], [out1x, out1y, -hd], [in1x, in1y, -hd],
        [in0x, in0y, hd], [out0x, out0y, hd], [out1x, out1y, hd], [in1x, in1y, hd]
      ];
      for (let c = 0; c < 8; c++) {
        const [wx, wy, wz] = toWorld(corners[c][0], corners[c][1], corners[c][2]);
        const isOuter = c === 1 || c === 2 || c === 5 || c === 6;
        vtx(wx, wy, wz, hex, isOuter ? 1.04 : 0.80);
      }
      quad(base + 0, base + 1, base + 2, base + 3); // back
      quad(base + 4, base + 7, base + 6, base + 5); // front
      quad(base + 0, base + 3, base + 7, base + 4); // intrados (inner)
      quad(base + 1, base + 5, base + 6, base + 2); // extrados (outer)
      quad(base + 0, base + 4, base + 5, base + 1); // start joint
      quad(base + 3, base + 2, base + 6, base + 7); // end joint
    }
  }

  function flush(parent, castShadow = true) {
    if (!pos.length) return null;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    const mesh = new T.Mesh(g, mat);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    pos.length = col.length = idx.length = 0;
    return mesh;
  }

  return { block, gothicArch, flush };
}

// --- Natural Mountain & Ridge Builder (Terraced Crags, Ridges, Scree) ---
function createRockBuilder(mat) {
  const pos = [], col = [], blend = [], idx = [];
  const tmp = new T.Color();

  function vtx(x, y, z, hex, lum, baseB) {
    tmp.setHex(hex).multiplyScalar(lum);
    pos.push(x, y, z);
    col.push(tmp.r, tmp.g, tmp.b);
    blend.push(baseB);
    return pos.length / 3 - 1;
  }

  // Elongated terraced mountain ridge / crag (non-conical)
  function ridgeCrag(x, y, z, rx, h, rz, hex, rand, yaw = 0) {
    const sides = 10;
    const co = cos(yaw), si = sin(yaw);
    // Asymmetric stepped profile with a flat ledge and shifted spine
    const tiers = [
      { f: -0.25, sx: 1.38, sz: 1.28, ox: 0.0, b: 1.0 },
      { f: 0.14, sx: 1.18, sz: 1.06, ox: 0.08, b: 0.45 },
      { f: 0.44, sx: 0.92, sz: 0.72, ox: 0.16, b: 0.0 },
      { f: 0.56, sx: 0.86, sz: 0.66, ox: 0.19, b: 0.0 }, // rock ledge
      { f: 0.82, sx: 0.54, sz: 0.34, ox: 0.25, b: 0.0 },
      { f: 1.0, sx: 0.22, sz: 0.09, ox: 0.30, b: 0.0 }  // elongated ridge crest
    ];
    let prev = null;
    for (let t = 0; t < tiers.length; t++) {
      const { f, sx, sz, ox, b } = tiers[t];
      const ring = [];
      for (let k = 0; k < sides; k++) {
        const a = (k / sides) * PI * 2;
        const jag = 0.80 + 0.36 * rand();
        const lx = cos(a) * rx * sx * jag + ox * rx;
        const lz = sin(a) * rz * sz * jag;
        const wx = x + lx * co + lz * si;
        const wz = z + lz * co - lx * si;
        const wy = y + h * (f + (rand() - 0.5) * 0.06);
        const lum = 0.60 + 0.38 * (t / (tiers.length - 1)) + (rand() - 0.5) * 0.07;
        ring.push(vtx(wx, wy, wz, hex, lum, b));
      }
      if (prev) {
        for (let k = 0; k < sides; k++) {
          const n = (k + 1) % sides;
          idx.push(prev[k], ring[k], prev[n], prev[n], ring[k], ring[n]);
        }
      }
      prev = ring;
    }
    // Cap elongated crest cleanly
    for (let k = 1; k < sides - 1; k++) idx.push(prev[0], prev[k + 1], prev[k]);
  }

  // Low talus boulder / scree stone
  function boulder(x, y, z, r, hex, rand) {
    const sides = 6;
    const h = r * (0.45 + rand() * 0.35);
    const base = pos.length / 3;
    for (let q = 0; q < 2; q++) {
      for (let k = 0; k < sides; k++) {
        const a = (k / sides) * PI * 2 + q * 0.3;
        const rad = r * (q ? 0.52 : 1.0) * (0.78 + rand() * 0.42);
        vtx(x + cos(a) * rad, y + h * (q ? 0.85 : -0.25), z + sin(a) * rad, hex, q ? 0.96 : 0.72, q ? 0.1 : 0.85);
      }
    }
    const top = vtx(x, y + h, z, hex, 1.04, 0.0);
    for (let k = 0; k < sides; k++) {
      const n = (k + 1) % sides;
      idx.push(base + k, base + sides + k, base + n, base + n, base + sides + k, base + sides + n);
      idx.push(base + sides + k, top, base + sides + n);
    }
  }

  function flush(parent, castShadow = true) {
    if (!pos.length) return null;
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setAttribute('baseBlend', new T.Float32BufferAttribute(blend, 1));
    g.setIndex(idx);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    const mesh = new T.Mesh(g, mat);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    pos.length = col.length = blend.length = idx.length = 0;
    return mesh;
  }

  return { ridgeCrag, boulder, flush };
}

// --- 4 Distinct 3D Pine Templates (Shared Geometries, Zero Duplication) ---
function buildPineTemplates() {
  const configs = [
    // 0: Young fluffy spruce (3 tiers, wide base)
    {
      trunk: [0.06, 0.13, 0.36],
      tiers: [
        { y0: 0.14, y1: 0.54, r: 0.50, droop: 0.07, ox: 0.0, oz: 0.0 },
        { y0: 0.40, y1: 0.76, r: 0.38, droop: 0.05, ox: 0.02, oz: -0.01 },
        { y0: 0.64, y1: 0.98, r: 0.22, droop: 0.03, ox: -0.01, oz: 0.02 }
      ]
    },
    // 1: Classic tall forest spruce (5 tiers)
    {
      trunk: [0.05, 0.14, 0.42],
      tiers: [
        { y0: 0.20, y1: 0.48, r: 0.45, droop: 0.06, ox: 0.0, oz: 0.0 },
        { y0: 0.38, y1: 0.64, r: 0.38, droop: 0.05, ox: 0.01, oz: 0.01 },
        { y0: 0.54, y1: 0.78, r: 0.30, droop: 0.04, ox: -0.01, oz: 0.0 },
        { y0: 0.69, y1: 0.91, r: 0.21, droop: 0.03, ox: 0.01, oz: -0.01 },
        { y0: 0.82, y1: 1.03, r: 0.12, droop: 0.02, ox: 0.0, oz: 0.0 }
      ]
    },
    // 2: Gnarled asymmetric Gothic pine (4 tiers, leaning branches)
    {
      trunk: [0.07, 0.16, 0.46],
      tiers: [
        { y0: 0.28, y1: 0.58, r: 0.48, droop: 0.10, ox: 0.06, oz: -0.03 },
        { y0: 0.48, y1: 0.74, r: 0.41, droop: 0.09, ox: -0.05, oz: 0.04 },
        { y0: 0.66, y1: 0.89, r: 0.30, droop: 0.07, ox: 0.04, oz: 0.03 },
        { y0: 0.81, y1: 1.02, r: 0.18, droop: 0.04, ox: -0.02, oz: -0.02 }
      ]
    },
    // 3: Narrow Alpine spruce (6 tight tiers)
    {
      trunk: [0.04, 0.11, 0.38],
      tiers: [
        { y0: 0.16, y1: 0.38, r: 0.33, droop: 0.05, ox: 0.0, oz: 0.0 },
        { y0: 0.30, y1: 0.51, r: 0.29, droop: 0.05, ox: 0.0, oz: 0.0 },
        { y0: 0.44, y1: 0.64, r: 0.25, droop: 0.04, ox: 0.0, oz: 0.0 },
        { y0: 0.58, y1: 0.77, r: 0.20, droop: 0.03, ox: 0.0, oz: 0.0 },
        { y0: 0.72, y1: 0.90, r: 0.14, droop: 0.02, ox: 0.0, oz: 0.0 },
        { y0: 0.85, y1: 1.04, r: 0.08, droop: 0.01, ox: 0.0, oz: 0.0 }
      ]
    }
  ];

  const segs = 7;
  return configs.map((cfg, variantIdx) => {
    const trunkGeo = new T.CylinderGeometry(cfg.trunk[0], cfg.trunk[1], cfg.trunk[2], 6);
    trunkGeo.translate(0, cfg.trunk[2] * 0.46, 0);

    const pos = [], col = [], idx = [];
    cfg.tiers.forEach((tier, t) => {
      const base = pos.length / 3;
      const rot = t * 0.58 + variantIdx * 0.9;
      pos.push(tier.ox * 0.5, tier.y1, tier.oz * 0.5);
      col.push(1.0, 1.0, 1.0);
      for (let k = 0; k < segs; k++) {
        const a = (k / segs) * PI * 2 + rot;
        const asym = k % 2 ? 0.82 : 1.08 + 0.06 * sin(k * 2.1 + variantIdx);
        const rad = tier.r * asym;
        pos.push(
          tier.ox + cos(a) * rad,
          tier.y0 - tier.droop * (k % 2 ? 0.35 : 1.0),
          tier.oz + sin(a) * rad
        );
        const ao = 0.48 + 0.11 * t;
        col.push(ao, ao * 1.06, ao * 1.10);
      }
      for (let k = 0; k < segs; k++) {
        const n = (k + 1) % segs;
        idx.push(base, base + 1 + n, base + 1 + k);
      }
    });

    const crownGeo = new T.BufferGeometry();
    crownGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    crownGeo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    crownGeo.setIndex(idx);
    crownGeo.computeVertexNormals();
    return { trunkGeo, crownGeo };
  });
}

// Synchronized sightline hiding + wind + winter snow for BOTH trunk & crown
function createPineMaterials(U) {
  const sightlineGLSL = `
    vec3 instPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
    float instH = length(vec3(instanceMatrix[1][0], instanceMatrix[1][1], instanceMatrix[1][2]));
    vec3 ray = cameraPosition - focus;
    float tRay = clamp(dot(instPos.xz - focus.xz, ray.xz) / max(0.01, dot(ray.xz, ray.xz)), 0.0, 1.0);
    vec3 at = focus + ray * tRay;
    float hide = (1.0 - smoothstep(1.75, 4.3, length(at.xz - instPos.xz)))
               * smoothstep(0.0, 0.26, tRay)
               * (1.0 - smoothstep(instPos.y + instH * 0.65, instPos.y + instH + 1.5, at.y));
    transformed.y -= hide * 1.05;
  `;

  const trunkMat = new T.MeshLambertMaterial({ color: 0x623d2c });
  trunkMat.customProgramCacheKey = () => 'env259-pine-trunk-v2';
  trunkMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader =
      'uniform vec3 focus; uniform float tick;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\n${sightlineGLSL}\ntransformed.x += sin(tick * 1.35 + instPos.x * 0.65 + instPos.z * 0.5) * 0.018 * position.y;`
      );
  };

  const crownMat = new T.MeshLambertMaterial({ vertexColors: true });
  crownMat.customProgramCacheKey = () => 'env259-pine-crown-v2';
  crownMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader =
      'uniform vec3 focus; uniform float tick; varying float vUp;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\n${sightlineGLSL}
        float gust = sin(tick * 1.45 + instPos.x * 0.65 + instPos.z * 0.5) * 0.048 * position.y;
        transformed.x += gust;
        transformed.z += cos(tick * 1.12 + instPos.z * 0.7) * 0.022 * position.y;
        vUp = clamp(normal.y, 0.0, 1.0);`
      );
    s.fragmentShader =
      'varying float vUp; uniform vec4 season; uniform float night;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        // Expressive winter snow resting on upper pine boughs
        float snow = smoothstep(0.32, 0.76, vUp) * season.w * 0.92;
        outgoingLight = mix(outgoingLight, vec3(0.76, 0.88, 0.97) * (1.0 - night * 0.72), snow);
        #include <opaque_fragment>
        `
      );
  };

  return { trunkMat, crownMat };
}

// Spatial partitioning (48m cells) with exact boundingSpheres & frustum culling
function createSpatialPines(scene, U, placements, disposables) {
  if (!placements.length) return [];
  const templates = buildPineTemplates();
  const { trunkMat, crownMat } = createPineMaterials(U);
  disposables.materials.push(trunkMat, crownMat);
  for (const tpl of templates) disposables.geometries.push(tpl.trunkGeo, tpl.crownGeo);

  const palette = [0x2a695b, 0x367a67, 0x225652, 0x427c5e, 0x2f6551, 0x3b6e66];
  const rand = rng(25902);
  const cellSize = 48;
  const cells = new Map();

  for (const p of placements) {
    const cx = Math.floor(p.x / cellSize);
    const cz = Math.floor(p.z / cellSize);
    const key = cx + ',' + cz;
    if (!cells.has(key)) cells.set(key, { x: (cx + 0.5) * cellSize, z: (cz + 0.5) * cellSize, buckets: [[], [], [], []] });
    const variant = Math.floor(rand() * 4);
    cells.get(key).buckets[variant].push({
      ...p,
      yaw: rand() * PI * 2,
      tiltX: (rand() - 0.5) * 0.09,
      tiltZ: (rand() - 0.5) * 0.09,
      wScale: 0.78 + rand() * 0.36,
      hScale: 0.85 + rand() * 0.32,
      color: palette[Math.floor(rand() * palette.length)]
    });
  }

  const dummy = new T.Object3D();
  const col = new T.Color();
  const pt = new T.Vector3();
  const pineZones = [];

  for (const [key, cell] of cells.entries()) {
    const group = new T.Group();
    group.name = 'env259-pines-' + key;
    for (let v = 0; v < 4; v++) {
      const list = cell.buckets[v];
      if (!list.length) continue;
      const { trunkGeo, crownGeo } = templates[v];
      const trunks = new T.InstancedMesh(trunkGeo, trunkMat, list.length);
      const crowns = new T.InstancedMesh(crownGeo, crownMat, list.length);
      trunks.castShadow = trunks.receiveShadow = true;
      crowns.castShadow = crowns.receiveShadow = true;
      const box = new T.Box3();
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const y = floor(item.x, item.z) - 0.22;
        const sw = item.w * item.wScale;
        const sh = item.h * item.hScale;
        dummy.position.set(item.x, y, item.z);
        dummy.rotation.set(item.tiltX, item.yaw, item.tiltZ);
        dummy.scale.set(sw, sh, sw);
        dummy.updateMatrix();
        trunks.setMatrixAt(i, dummy.matrix);
        crowns.setMatrixAt(i, dummy.matrix);
        col.setHex(item.color);
        crowns.setColorAt(i, col);
        box.expandByPoint(pt.set(item.x, y, item.z));
        box.expandByPoint(pt.set(item.x, y + sh, item.z));
      }
      trunks.instanceMatrix.needsUpdate = true;
      crowns.instanceMatrix.needsUpdate = true;
      crowns.instanceColor.needsUpdate = true;
      const sphere = box.expandByScalar(5).getBoundingSphere(new T.Sphere());
      trunks.boundingSphere = sphere;
      crowns.boundingSphere = sphere.clone();
      trunks.frustumCulled = true;
      crowns.frustumCulled = true;
      group.add(trunks, crowns);
    }
    scene.add(group);
    pineZones.push({ g: group, x: cell.x, z: cell.z });
  }
  return pineZones;
}

// --- 3-Layer Dynamic Horizon (No Flat Fog Wall; Tracks Camera Height/Zoom/Time) ---
function createHorizonSystem(scene, U, disposables) {
  const segs = 96;
  const pos = [], layerAttr = [], idx = [];
  const layers = [
    { r: 106, base: -16, amp: 17, f1: 4, f2: 9, id: 0 },   // far alpine silhouette
    { r: 98, base: -14, amp: 10.5, f1: 9, f2: 19, id: 1 }, // mid forested hills
    { r: 90, base: -12, amp: 5.5, f1: 21, f2: 37, id: 2 }  // near pine treeline
  ];
  for (const L of layers) {
    const start = pos.length / 3;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * PI * 2;
      const ridge =
        abs(sin(a * L.f1 + L.id * 1.9)) * 0.62 +
        (0.5 + 0.5 * cos(a * L.f2 - L.id * 1.3)) * 0.38;
      const topY = 4.2 + ridge * L.amp;
      pos.push(cos(a) * L.r, L.base, sin(a) * L.r);
      pos.push(cos(a) * L.r, topY, sin(a) * L.r);
      layerAttr.push(L.id / 2, 0, L.id / 2, 1);
      if (i < segs) {
        const k = start + i * 2;
        idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('layer', new T.Float32BufferAttribute(layerAttr, 2));
  geo.setIndex(idx);

  const mat = new T.ShaderMaterial({
    uniforms: { haze: U.haze, season: U.season, night: U.night, range: U.range },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
      attribute vec2 layer;
      varying vec2 vLayer;
      void main() {
        vLayer = layer;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 haze;
      uniform vec4 season;
      uniform float night;
      uniform float range;
      varying vec2 vLayer;
      void main() {
        vec3 farCol = mix(vec3(0.40, 0.50, 0.59), vec3(0.75, 0.85, 0.93), season.w * 0.72);
        vec3 midCol = mix(vec3(0.30, 0.44, 0.46), vec3(0.54, 0.44, 0.34), season.z * 0.55);
        vec3 nearCol = mix(vec3(0.21, 0.36, 0.35), vec3(0.46, 0.36, 0.24), season.z * 0.65);
        nearCol = mix(nearCol, vec3(0.64, 0.75, 0.84), season.w * 0.75);
        vec3 baseCol = vLayer.x < 0.5
          ? mix(farCol, midCol, vLayer.x * 2.0)
          : mix(midCol, nearCol, (vLayer.x - 0.5) * 2.0);
        baseCol *= (1.0 - night * 0.70);
        float zoomFade = mix(0.85, 1.0, clamp((range - 10.0) / 30.0, 0.0, 1.0));
        float depthMix = mix(0.26, 0.58, vLayer.x) * smoothstep(0.12, 0.82, vLayer.y);
        vec3 col = mix(haze, baseCol, depthMix);
        float alpha = smoothstep(0.0, 0.28, vLayer.y) * (1.0 - smoothstep(0.94, 1.0, vLayer.y)) * zoomFade;
        gl_FragColor = vec4(col, alpha * 0.85);
        #include <colorspace_fragment>
      }
    `
  });

  disposables.geometries.push(geo);
  disposables.materials.push(mat);

  const mesh = new T.Mesh(geo, mat);
  mesh.name = 'env259-horizon';
  mesh.frustumCulled = false;
  mesh.renderOrder = -999;
  scene.add(mesh);
  return mesh;
}

// --- Warm Gate Lantern Helper (Emissive Glass + Iron Bracket) ---
function addGateLantern(parent, x, y, z, side, disposables) {
  const ironMat = new T.MeshLambertMaterial({ color: 0x3b2e33 });
  const glowMat = new T.MeshBasicMaterial({ color: 0xffb347 });
  disposables.materials.push(ironMat, glowMat);

  const armGeo = new T.BoxGeometry(0.45, 0.08, 0.08);
  const capGeo = new T.ConeGeometry(0.22, 0.16, 6);
  const bulbGeo = new T.CylinderGeometry(0.13, 0.11, 0.28, 6);
  disposables.geometries.push(armGeo, capGeo, bulbGeo);

  const arm = new T.Mesh(armGeo, ironMat);
  arm.position.set(x + side * 0.2, y + 0.18, z);
  const cap = new T.Mesh(capGeo, ironMat);
  cap.position.set(x, y + 0.16, z);
  const bulb = new T.Mesh(bulbGeo, glowMat);
  bulb.position.set(x, y, z);
  parent.add(arm, cap, bulb);
}

// --- Main Entry Point ---
export function createEnvironment259(scene, U, { flags, pineCoords = [] } = {}) {
  if (!flags || !flags.enabled) return null;

  const disposables = { geometries: [], materials: [], roots: [] };
  const zones = [];
  const rand = rng(25999);

  function makeZone(key, x, z) {
    const g = new T.Group();
    g.name = 'env259-' + key;
    scene.add(g);
    disposables.roots.push(g);
    zones.push({ key, g, x, z });
    return g;
  }

  // 1. GATES: Gothic Ward Gate (world-gate) + Stone Settlement Gatehouse (WallEntrance in world-stone)
  if (flags.gates) {
    const masonryMat = createMasonryMaterial(U);
    disposables.materials.push(masonryMat);
    const mb = createMasonryBuilder(masonryMat);

    // 1A. world-gate [67, 14] — True voussoir Gothic arch, zero road conflict, grounded piers
    {
      const [gx, gz] = world(67, 14);
      const gy = floor(gx, gz);
      const g = makeZone('gate', gx, gz);
      const halfSpan = 3.45; // clear 6.9m opening over 2.22m road
      const springY = gy + 2.85;

      for (const side of [-1, 1]) {
        const px = gx + side * (halfSpan + 1.05);
        const baseFloor = min(floor(px, gz), gy) - 1.2;
        const pierH = springY - baseFloor;
        mb.block(px, baseFloor, gz, 2.25, pierH, 2.25, 0x6f6776, 0.96);
        mb.block(px + side * 1.15, baseFloor, gz, 1.35, pierH * 0.72, 1.85, 0x7a7180, 0.92);
        mb.block(px, springY - 0.22, gz, 2.55, 0.32, 2.55, 0x8e838b, 1.02); // impost cap
        addGateLantern(g, px - side * 1.28, gy + 2.35, gz + 1.12, side, disposables);
      }
      mb.gothicArch(gx, springY, gz, halfSpan, 4.15, 1.18, 1.85, 13, 0);
      const m = mb.flush(g, true);
      if (m) disposables.geometries.push(m.geometry);
    }

    // 1B. world-stone WallEntrance [81, -16.93] — Replaces plain white GLB with cohesive Gothic gatehouse
    {
      const [sx, sz] = world(81, -16.93);
      const sy = floor(sx, sz);
      const g = makeZone('stone-wall-entrance', sx, sz);
      const halfSpan = 1.65;
      const springY = sy + 2.65;

      for (const side of [-1, 1]) {
        const px = sx + side * (halfSpan + 0.95);
        const baseFloor = min(floor(px, sz), sy) - 1.1;
        const towerH = 6.2 + (sy - baseFloor);
        mb.block(px, baseFloor, sz, 1.95, towerH, 3.3, 0x6d6574, 0.95);
        mb.block(px, sy + 6.15, sz, 2.2, 0.35, 3.55, 0x897e88, 1.0);
        // Battlement merlons
        for (const mz of [-1.2, 0, 1.2]) {
          mb.block(px, sy + 6.5, sz + mz, 0.72, 0.55, 0.65, 0x7c7382, 0.96);
        }
        addGateLantern(g, px - side * 1.08, sy + 2.2, sz + 1.65, side, disposables);
      }
      mb.gothicArch(sx, springY, sz, halfSpan, 2.25, 0.85, 2.6, 11, 0);
      // Upper parapet wall above arch
      mb.block(sx, sy + 5.15, sz, 3.5, 1.1, 2.35, 0x756d7b, 1.0);
      const m = mb.flush(g, true);
      if (m) disposables.geometries.push(m.geometry);
    }
  }

  // 2. ROCKS: Natural Terraced Mountain Ridges, Scree & Foothill Boulders (NO masonry seams)
  if (flags.rocks) {
    const rockMat = createNaturalRockMaterial(U);
    disposables.materials.push(rockMat);
    const rb = createRockBuilder(rockMat);

    for (const key of ['ridge', 'peaks', 'stone']) {
      const [, u, v] = stops[key];
      const [x, z] = world(u, v);
      const g = makeZone('rocks-' + key, x, z);
      const isMountain = key !== 'stone';
      const cragCount = isMountain ? 15 : 10;

      for (let i = 0; i < cragCount; i++) {
        const a = isMountain ? i * 2.39 : (PI * i) / (cragCount - 1);
        const X = isMountain ? x + cos(a) * (3.8 + rand() * 9.5) : x + 9.4 * cos(a);
        const Z = isMountain ? z - 6.0 + sin(a) * (1.4 + rand() * 6.5) : z - 12.0 - 4.0 * sin(a);
        if (isMountain && (track(X, Z) > 0.16 || hypot(X - x, Z - z) < 3.4)) continue;
        const r = rand();
        const rx = (isMountain ? 1.8 : 1.3) + r * (isMountain ? 2.8 : 1.1);
        const rz = rx * (0.48 + rand() * 0.32); // elongated ridge footprint
        const h = (isMountain ? 2.8 : 2.2) + r * (isMountain ? 7.6 : 3.2);
        const hex = i % 2 ? 0x726b7c : 0x827882;
        rb.ridgeCrag(X, floor(X, Z) - 0.45, Z, rx, h, rz, hex, rand, a + (rand() - 0.5) * 0.6);
      }
      const cragMesh = rb.flush(g, true);
      if (cragMesh) disposables.geometries.push(cragMesh.geometry);

      // Scree & small foothill stones (castShadow = false for iPhone perf)
      const screeCount = isMountain ? 22 : 12;
      for (let i = 0; i < screeCount; i++) {
        const a = rand() * PI * 2;
        const dist = 3.5 + rand() * (isMountain ? 12.0 : 9.0);
        const X = x + cos(a) * dist;
        const Z = z - (isMountain ? 5.5 : 10.5) + sin(a) * dist * 0.7;
        if (track(X, Z) > 0.20) continue;
        rb.boulder(X, floor(X, Z), Z, 0.25 + rand() * 0.55, 0x7b757e, rand);
      }
      const screeMesh = rb.flush(g, false);
      if (screeMesh) disposables.geometries.push(screeMesh.geometry);
    }
  }

  // 3. PINES: 4-Variant Spatial Instanced 3D Pines
  const pineZones = flags.pines ? createSpatialPines(scene, U, pineCoords, disposables) : [];
  for (const pz of pineZones) disposables.roots.push(pz.g);

  // 4. HORIZON: 3-Layer Silhouette Ring
  const horizonMesh = flags.horizon ? createHorizonSystem(scene, U, disposables) : null;
  if (horizonMesh) disposables.roots.push(horizonMesh);

  // Zero-allocation per-frame update
  function update(eye) {
    const ex = eye.position.x, ey = eye.position.y, ez = eye.position.z;
    if (horizonMesh) {
      horizonMesh.position.set(ex, ey * 0.35, ez);
    }
    let visibleZones = 0;
    for (let i = 0; i < zones.length; i++) {
      const z = zones[i];
      const vis = hypot(z.x - ex, z.z - ez) < 82;
      z.g.visible = vis;
      if (vis) visibleZones++;
    }
    let visiblePineCells = 0;
    for (let i = 0; i < pineZones.length; i++) {
      const pz = pineZones[i];
      const vis = hypot(pz.x - ex, pz.z - ez) < 92;
      pz.g.visible = vis;
      if (vis) visiblePineCells++;
    }
    return { visibleZones, visiblePineCells };
  }

  function dispose() {
    for (const r of disposables.roots) scene.remove(r);
    for (const g of disposables.geometries) g.dispose();
    for (const m of disposables.materials) m.dispose();
    disposables.roots.length = 0;
    disposables.geometries.length = 0;
    disposables.materials.length = 0;
  }

  return { update, dispose, flags };
}
