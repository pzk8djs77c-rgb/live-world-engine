var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// foundation/paint.js
import * as T from "./vendor/three.module.min.js";
function seeded(seed) {
  return () => {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  };
}
async function loadPaint(name, repeat = 1) {
  const tex = await new T.TextureLoader().loadAsync(new URL(name + ".webp", import.meta.url).href);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.setScalar(repeat);
  tex.anisotropy = 4;
  return tex;
}
async function paintBox() {
  const [leaves2, tiles, stone2, grass] = await Promise.all([loadPaint("foliage", 2), loadPaint("shingle", 1.45), loadPaint("masonry"), loadPaint("meadow")]);
  const matte = (settings = {}) => new T.MeshLambertMaterial(settings);
  const canopy = matte({ map: leaves2, vertexColors: true });
  const coolRoof = matte({ map: tiles, side: T.DoubleSide });
  coolRoof.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", `
      vec3 dab=texture2D(map,vMapUv).rgb;
      diffuseColor.rgb*=mix(vec3(.06,.13,.14),vec3(.32,.44,.42),dot(dab,vec3(.60,.30,.10)));
    `);
  };
  const terrain = matte({ vertexColors: true, map: grass });
  return {
    solid: matte(),
    wall: matte(),
    stone: matte({ map: stone2 }),
    roof: matte({ map: tiles, side: T.DoubleSide }),
    leaf: canopy,
    coolRoof,
    terrain,
    spray: matte({ side: T.DoubleSide, vertexColors: true }),
    pane: matte({ emissive: 10113826, emissiveIntensity: 0.23 }),
    flag: matte({ side: T.DoubleSide }),
    petal: matte({ side: T.DoubleSide })
  };
}
var summer;
var init_paint = __esm({
  "foundation/paint.js"() {
    summer = Object.freeze({
      grass: ["#94bb62", "#528f5a", "#b4c85a"],
      canopy: ["#bbd2a4", "#e4dfac", "#c5dba5", "#a0d4bd", "#e4dea2"],
      crop: "#dbb453",
      sand: "#cfb384",
      shallow: "#69d3b6",
      channel: "#168ba6",
      skyLight: "#fff2d6",
      bounce: "#b7bd9a",
      sun: "#ffebca",
      haze: "#b4d2c8",
      flower: ["#fff0c8", "#f2a13f", "#e98485", "#aaa7d3"]
    });
  }
});

// foundation/geometry.js
import * as T2 from "./vendor/three.module.min.js";
function bladeGeometry() {
  const g = new T2.BufferGeometry(), pts = [], idx = [];
  for (let n = 0; n < 3; n++) {
    const a = n * 2.39, dx2 = Math.sin(a), dz = Math.cos(a), base = pts.length / 3;
    pts.push(-dz * 0.31, -0.5, dx2 * 0.31, dz * 0.31, -0.5, -dx2 * 0.31, dx2 * 0.35 - dz * 0.17, 0.12, dz * 0.35 + dx2 * 0.17, dx2 * 0.35 + dz * 0.17, 0.12, dz * 0.35 - dx2 * 0.17, dx2 * 0.85, 0.48, dz * 0.85);
    for (const i of [0, 1, 2, 1, 3, 2, 2, 3, 4]) idx.push(base + i);
  }
  g.setAttribute("position", new T2.Float32BufferAttribute(pts, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function localFrame(x, y, z, yaw = 0, s = 1) {
  const o = new T2.Object3D();
  o.position.set(x, y, z);
  o.rotation.y = yaw;
  o.scale.setScalar(s);
  o.updateMatrix();
  return o.matrix.clone();
}
var box, log, bud, twig, rock, tuft, distantCrown, crown, col, tint, pos, spray, leafVerts, leafTint, fir, firPts, firColors, farColors, shapes, vec, up, scratch, q, dx, Batch;
var init_geometry = __esm({
  "foundation/geometry.js"() {
    box = new T2.BoxGeometry();
    log = new T2.CylinderGeometry(1, 1, 1, 9);
    bud = new T2.OctahedronGeometry(1);
    twig = new T2.CylinderGeometry(0.63, 1, 1, 5, 1, true);
    rock = new T2.IcosahedronGeometry(1, 0);
    tuft = bladeGeometry();
    distantCrown = new T2.IcosahedronGeometry(1, 0);
    crown = new T2.IcosahedronGeometry(1, 1);
    col = [];
    tint = new T2.Color();
    pos = crown.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const a = 1 + 0.07 * Math.sin(6 * x + 3 * y) * Math.cos(5 * z - 2 * y);
      pos.setXYZ(i, x * a, y * a, z * a);
      tint.set("#809979").lerp(new T2.Color("#fff5b4"), (y + 1) * 0.49);
      col.push(tint.r, tint.g, tint.b);
    }
    crown.setAttribute("color", new T2.Float32BufferAttribute(col, 3));
    spray = new T2.BufferGeometry();
    leafVerts = [];
    leafTint = [];
    for (let n = 0; n < 3; n++) {
      const a = n * 0.94 - 0.85, dx2 = Math.sin(a), dy = Math.cos(a), sx = dy * 0.23, sy = -dx2 * 0.23;
      const vertices = [[0, 0, 0], [dx2 * 0.52 - sx, dy * 0.52 - sy, 0.07], [dx2 * 0.53, dy * 0.55, 0.14], [dx2 * 0.55 + sx, dy * 0.55 + sy, 0.07], [dx2, dy, 0.03]];
      for (const [ids, c2] of [[[0, 1, 2, 1, 4, 2], "#c6da9a"], [[0, 2, 3, 2, 4, 3], "#ffe7a6"]]) {
        for (const k of ids) {
          leafVerts.push(...vertices[k]);
          const col2 = new T2.Color(c2);
          leafTint.push(col2.r, col2.g, col2.b);
        }
      }
    }
    spray.setAttribute("position", new T2.Float32BufferAttribute(leafVerts, 3));
    spray.setAttribute("color", new T2.Float32BufferAttribute(leafTint, 3));
    spray.computeVertexNormals();
    fir = new T2.BufferGeometry();
    firPts = [];
    firColors = [];
    for (let n = 0; n < 11; n++) {
      const a = n * Math.PI * 2 / 11, b = (n + 1) * Math.PI * 2 / 11, m = (a + b) / 2;
      const pt = (a2, r, y) => [Math.cos(a2) * r, y, Math.sin(a2) * r];
      const tip = [0, 0.5, 0], left = pt(a, 0.73, -0.37), right = pt(b, 0.73, -0.37), lobe = pt(m, 1, -0.47 - 0.06 * Math.sin(n * 2)), crest = pt(m, 0.49, -0.015);
      for (const [tri, c2] of [[[tip, crest, left], "#e6edc5"], [[tip, right, crest], "#d2dfc0"], [[left, crest, lobe], "#c7dab8"], [[crest, right, lobe], "#afc9b2"]]) {
        const tint2 = new T2.Color(c2);
        for (const v of tri) {
          firPts.push(...v);
          firColors.push(tint2.r, tint2.g, tint2.b);
        }
      }
    }
    fir.setAttribute("position", new T2.Float32BufferAttribute(firPts, 3));
    fir.setAttribute("color", new T2.Float32BufferAttribute(firColors, 3));
    fir.computeVertexNormals();
    farColors = [];
    for (const v of distantCrown.attributes.position.array.filter((_, i) => i % 3 === 1)) {
      const c2 = new T2.Color("#a7bb9c").lerp(new T2.Color("#fff5c3"), (v + 1) * 0.5);
      farColors.push(c2.r, c2.g, c2.b);
    }
    distantCrown.setAttribute("color", new T2.Float32BufferAttribute(farColors, 3));
    shapes = { box, log, bud, twig, rock, tuft, crown, distantCrown, spray, fir };
    vec = (x, y, z) => new T2.Vector3(x, y, z);
    up = vec(0, 1, 0);
    scratch = new T2.Object3D();
    q = new T2.Quaternion();
    dx = new T2.Vector3();
    Batch = class {
      constructor(parent, materials) {
        this.parent = parent;
        this.mat = materials;
        this.buckets = /* @__PURE__ */ new Map();
        this.surfaces = /* @__PURE__ */ new Map();
      }
      put(shape, material, colour, x, y, z, sx, sy, sz, rotation = null, frame = null) {
        scratch.position.set(x, y, z);
        scratch.scale.set(sx, sy, sz);
        if (rotation?.isQuaternion) scratch.quaternion.copy(rotation);
        else scratch.rotation.set(...rotation || [0, 0, 0]);
        scratch.updateMatrix();
        const m = scratch.matrix.clone();
        if (frame) m.premultiply(frame);
        const key = shape + ":" + material;
        if (!this.buckets.has(key)) this.buckets.set(key, { shape, material, instances: [] });
        this.buckets.get(key).instances.push([m, colour]);
      }
      beam(a, b, width, depth, colour, frame = null, round = false) {
        dx.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const length = dx.length();
        q.setFromUnitVectors(up, dx.normalize());
        this.put(round ? width <= 0.17 ? "twig" : "log" : "box", "solid", colour, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, width, length, depth, q, frame);
      }
      face(points, uv, material, colour, frame = null) {
        if (!this.surfaces.has(material)) this.surfaces.set(material, { p: [], uv: [], c: [] });
        const s = this.surfaces.get(material), c2 = new T2.Color(colour);
        for (let k = 1; k + 1 < points.length; k++) for (const i of [0, k, k + 1]) {
          const v = vec(...points[i]);
          if (frame) v.applyMatrix4(frame);
          s.p.push(v.x, v.y, v.z);
          s.uv.push(...uv[i]);
          s.c.push(c2.r, c2.g, c2.b);
        }
      }
      flush({ cast = true, receive = true } = {}) {
        for (const { shape, material, instances } of this.buckets.values()) {
          const mesh = new T2.InstancedMesh(shapes[shape], this.mat[material], instances.length);
          instances.forEach(([m, c2], i) => {
            mesh.setMatrixAt(i, m);
            mesh.setColorAt(i, tint.set(c2));
          });
          mesh.castShadow = cast;
          mesh.receiveShadow = receive;
          this.parent.add(mesh);
          this.mat.registerSeason?.(mesh, material);
        }
        for (const [key, s] of this.surfaces) {
          const geo = new T2.BufferGeometry();
          geo.setAttribute("position", new T2.Float32BufferAttribute(s.p, 3));
          geo.setAttribute("uv", new T2.Float32BufferAttribute(s.uv, 2));
          geo.setAttribute("color", new T2.Float32BufferAttribute(s.c, 3));
          geo.computeVertexNormals();
          const mat = this.mat[key].clone();
          mat.vertexColors = true;
          mat.side = T2.DoubleSide;
          const mesh = new T2.Mesh(geo, mat);
          mesh.castShadow = cast;
          mesh.receiveShadow = receive;
          this.parent.add(mesh);
          this.mat.registerSeason?.(mesh, key);
        }
        this.buckets.clear();
        this.surfaces.clear();
      }
    };
  }
});

// foundation/live-layout.js
function inFarm(x, z, pad = 0) {
  return farmLots.some(([a, b, w, d]) => Math.abs(x - a) < w / 2 + pad && Math.abs(z - b) < d / 2 + pad);
}
function door(h) {
  let [x, z, w, hh, d, a] = h, front = d / 2 + 0.92;
  return [x + Math.sin(a) * front, z + Math.cos(a) * front];
}
function inLot(x, z, h, pad = 0.42) {
  let [a, b, w, hh, d, t] = h, X2 = x - a, Z2 = z - b, c2 = Math.cos(t), s = Math.sin(t);
  return Math.abs(X2 * c2 - Z2 * s) < w / 2 + pad && Math.abs(X2 * s + Z2 * c2) < d / 2 + pad;
}
function navGrid(lots, ground2, river2, halfWidth2) {
  const W = 55, H = 59, step = 0.7, x0 = -29.4, z0 = -26;
  const clear = (x, z) => x < river2(z) - halfWidth2(z) - 0.4 && ground2(x, z) > 0.25 && !lots.some((h) => inLot(x, z, h)) && !(Math.abs(x + 7.2) < 1.45 && Math.abs(z + 10.3) < 1.45);
  const pts = Array.from({ length: W * H }, (_, i) => {
    let x = x0 + i % W * step, z = z0 + Math.floor(i / W) * step;
    return { x, z, open: clear(x, z) };
  });
  function closest(x, z) {
    let idx = -1, d = Infinity;
    for (let i = 0; i < pts.length; i++) {
      let p = pts[i];
      if (!p.open) continue;
      let q2 = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (q2 < d) {
        d = q2;
        idx = i;
      }
    }
    return idx;
  }
  function route(a, b) {
    let from = closest(...a), to = closest(...b);
    if (from < 0 || to < 0) return [];
    let prev = new Int32Array(pts.length).fill(-1), q2 = [from];
    prev[from] = from;
    for (let k = 0; k < q2.length && prev[to] < 0; k++) {
      let i = q2[k], c2 = i % W, r = Math.floor(i / W);
      for (let n of [c2 ? i - 1 : -1, c2 < W - 1 ? i + 1 : -1, r ? i - W : -1, r < H - 1 ? i + W : -1]) if (n >= 0 && pts[n].open && prev[n] < 0) {
        let a2 = pts[i], b2 = pts[n];
        if (!clear((a2.x + b2.x) / 2, (a2.z + b2.z) / 2)) continue;
        prev[n] = i;
        q2.push(n);
      }
    }
    if (prev[to] < 0) return [pts[from]].map((p) => [p.x, p.z]);
    let path = [];
    for (let i = to; ; i = prev[i]) {
      path.push(pts[i]);
      if (i === from) break;
    }
    return path.reverse().map((p) => [p.x, p.z]);
  }
  return { route, closest, pts, clear };
}
function targetFor(p, lots, phase, farmCount = 1) {
  let h = lots[p.home] ?? lots[0], home = h ? door(h) : [-4, 5], i = Math.abs(p.id), a = p.activity ?? p.plan ?? "work";
  if (p.inside || phase === "night" || phase === "morning" || ["sleep", "morning", "rest", "care", "learn", "play"].includes(a)) return [home[0] + (i % 3 - 1) * 0.25, home[1] + i % 2 * 0.24];
  if (a === "social" || a === "campaign" || phase === "evening") return [-2.8 + i % 7 * 0.35, 4.7 + i % 3 * 0.35];
  if (a === "explore") return [-18 + i % 4 * 0.5, -12 + i % 5 * 0.8];
  if (p.job === "\u0444\u0435\u0440\u043C\u0435\u0440") {
    let n = Math.max(1, Math.min(farmLots.length, Math.floor(farmCount) || 1)), [x, z, w, d] = farmLots[i % n];
    return [x + (i % 3 - 1) * 0.52, z + d / 2 + 0.48 + i % 2 * 0.28];
  }
  if (p.job === "\u043B\u0435\u0441\u043E\u0440\u0443\u0431") return [-19 + i % 3 * 0.45, -8 + i % 8 * 1.1];
  if (p.job === "\u0441\u0442\u0440\u043E\u0438\u0442\u0435\u043B\u044C") return [yard[0] + (i % 3 - 1) * 0.6, yard[1] + 1.8];
  return [-1.4 + i % 4 * 0.36, 4.8 + i % 3 * 0.32];
}
function advance(r, dt, speed = 2.9) {
  let budget = Math.max(0, dt) * speed, moved = 0;
  while (r.i < r.path.length && budget > 0) {
    let [x, z] = r.path[r.i], dx2 = x - r.x, dz = z - r.z, d = Math.hypot(dx2, dz);
    if (d < 1e-5) {
      r.i++;
      continue;
    }
    let v = Math.min(d, budget);
    r.x += dx2 * v / d;
    r.z += dz * v / d;
    r.yaw = Math.atan2(dx2, dz);
    budget -= v;
    moved += v;
    if (v >= d - 1e-5) r.i++;
  }
  return moved;
}
var extraHomes, farmLots, yard;
var init_live_layout = __esm({
  "foundation/live-layout.js"() {
    extraHomes = [[-16, 0, 2.7, 2.35, 2.5, 0.2, "#f4c9a4", "#77958c"], [-16, -5, 2.8, 2.55, 2.6, -0.19, "#efdcaf", "#598b7d"], [-16, -10.5, 2.7, 2.4, 2.5, 0.13, "#edc3a9", "#77958c"], [-12.5, -15, 2.8, 2.6, 2.7, -0.2, "#e7d2ab", "#6d967a"], [-16.7, -16, 2.9, 2.6, 2.5, 0.12, "#ffd9b5", "#578b82"], [-12.5, -20.4, 2.8, 2.5, 2.7, 0.18, "#e8c3ad", "#749055"], [-7, -21, 2.9, 2.7, 2.6, -0.28, "#ffd9ad", "#4d827d"], [-3.1, -16.8, 2.5, 2.5, 2.5, 0.15, "#edc3a9", "#7c9a83"]];
    farmLots = Array.from({ length: 10 }, (_, i) => [-23.8 + i % 2 * 3.2, 3 - Math.floor(i / 2) * 4.5, 2.4, 3.2]);
    yard = [-17.8, 7.3, 2.4, 2.2];
  }
});

// foundation/land.js
import * as T3 from "./vendor/three.module.min.js";
function ground(x, z) {
  const edge = Math.abs(x - river(z)) - halfWidth(z);
  const shore2 = smooth((edge + 0.51) / 1.6);
  const ridge = 1.8 * Math.exp(-((x + 5) ** 2 / 72 + (z + 8) ** 2 / 34));
  const pasture = 0.75 + 0.31 * Math.sin(0.25 * x + 0.14 * z) + 0.27 * Math.cos(0.26 * z - 0.06 * x);
  const hills = smooth((-z - 12) / 32) * (2 + 1.9 * Math.sin(x * 0.15 + z * 0.1));
  return -0.89 + (ridge + pasture + hills + 0.89) * shore2;
}
function pathDistance(x, z, live = false) {
  let nearest = 100;
  for (const path of live ? lanes.concat([[[-12, 5], [-14, 4], [-14, -3], [-13.8, -11], [-14.5, -18], [-12, -23], [-7, -23], [-3, -19]]]) : lanes) for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1], [bx, bz] = path[i], dx2 = bx - ax, dz = bz - az;
    const t = clamp(((x - ax) * dx2 + (z - az) * dz) / (dx2 * dx2 + dz * dz));
    nearest = Math.min(nearest, Math.hypot(x - ax - t * dx2, z - az - t * dz));
  }
  return nearest;
}
function landscape(scene, batch, materials, look, homes2, live = false) {
  const rnd = seeded(1609), nx = 128, nz = 142, positions = [], colors4 = [], indices = [], uv = [], drifts = [];
  const base = new T3.Color(), light2 = new T3.Color(look.grass[0]), shade2 = new T3.Color(look.grass[1]), sunny = new T3.Color(look.grass[2]), sand2 = new T3.Color(look.sand), path = new T3.Color("#d2b88b");
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const k = j / nz, z = 26 - k * (53 + 22 * k), u = (i / nx - 0.5) * 2;
    const offset = Math.sign(u) * (Math.abs(u) * 20 + Math.abs(u) ** 3 * 36);
    const x = river(z) + offset, y = ground(x, z);
    positions.push(x, y, z);
    uv.push(x * 0.56, z * 0.56);
    const patches = 0.5 + 0.24 * Math.sin(x * 0.83 + z * 0.46) + 0.17 * Math.sin(z * 0.9 - x * 0.44) + 0.09 * Math.sin(x * 2.83 - z * 0.92);
    base.copy(shade2).lerp(light2, 0.25 + patches * 0.59).lerp(sunny, patches * 0.48);
    const bank = Math.abs(offset) - halfWidth(z);
    base.lerp(sand2, 1 - smooth((bank - 0.22) / 0.87));
    let contact = 1;
    for (const [hx, hz, w, , d] of homes2) {
      const dist = Math.hypot(Math.max(0, Math.abs(hx - x) - w * 0.45), Math.max(0, Math.abs(hz - z) - d * 0.43));
      contact = Math.min(contact, 0.61 + 0.39 * smooth(dist / 1.53));
    }
    const road2 = 1 - smooth((pathDistance(x, z, live) - 0.35) / 0.48);
    base.lerp(path, road2);
    base.multiplyScalar(contact * (0.97 + rnd() * 0.055));
    const depth = (0.12 + 0.11 * patches + 0.045 * Math.cos(2.7 * x + 1.4 * z)) * (1 - 0.83 * road2) * smooth((y + 0.05) / 0.6);
    drifts.push(depth, (1 - road2 * 0.61) * contact);
    colors4.push(base.r, base.g, base.b);
    if (i < nx && j < nz) {
      const v = j * (nx + 1) + i;
      indices.push(v, v + 1, v + nx + 1, v + 1, v + nx + 2, v + nx + 1);
    }
  }
  const geo = new T3.BufferGeometry();
  geo.setAttribute("drift", new T3.Float32BufferAttribute(drifts, 2));
  geo.setAttribute("position", new T3.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new T3.Float32BufferAttribute(uv, 2));
  geo.setAttribute("color", new T3.Float32BufferAttribute(colors4, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const terrain = new T3.Mesh(geo, materials.terrain);
  terrain.receiveShadow = true;
  scene.add(terrain);
  for (let i = 0; i < 320; i++) {
    const z = rnd() * 46 - 26, x = river(z) + (rnd() < 0.5 ? -1 : 1) * (halfWidth(z) + rnd() * 0.85 - 0.4);
    const scale = 0.09 + rnd() ** 2 * 0.52;
    batch.put("rock", "solid", ["#a69b83", "#c1b494", "#87988b", "#999a8a"][i % 4], x, ground(x, z) + 0.03, z, scale * 1.35, scale * 0.86, scale, [rnd(), rnd() * 6, rnd() * 0.4]);
  }
  for (const lane of lanes) for (let i = 1; i < lane.length; i++) {
    const [x0, z0] = lane[i - 1], [x1, z1] = lane[i], len = Math.hypot(x1 - x0, z1 - z0);
    for (let n = 0; n < len * 3; n++) {
      const t = rnd(), x = x0 + (x1 - x0) * t + (rnd() - 0.5) * 0.8, z = z0 + (z1 - z0) * t + (rnd() - 0.5) * 0.53;
      batch.put("rock", "solid", n % 2 ? "#c3ab84" : "#deca9e", x, ground(x, z) + 0.028, z, 0.1 + rnd() * 0.19, 0.043, 0.09 + rnd() * 0.12, [0, rnd() * 6, 0]);
    }
  }
  const orchard = seeded(24518);
  function tree(x, z, s, poplar = false, variety = -1) {
    if (live && (homes2.some((h) => inLot(x, z, h, s * 1.35)) || inFarm(x, z, s * 1.35) || Math.hypot(x - yard[0], z - yard[1]) < 3 + s)) return;
    const y = ground(x, z), canopy = look.canopy[variety < 0 ? Math.floor(rnd() * look.canopy.length) : variety];
    const bend = (rnd() - 0.5) * 0.57 * s;
    batch.beam([x, y - 0.08, z], [x + bend, y + s * 2.4, z + 0.08], Math.min(0.164, s * 0.18), s * 0.15, "#86674b", null, true);
    for (let n = 0; n < 3; n++) {
      const ang = n * 2.09 + rnd(), lx = x + Math.sin(ang) * s * 0.68, lz = z + Math.cos(ang) * s * 0.64;
      batch.beam([x + bend * 0.7, y + s * 1.2, z], [lx, y + s * 2.34, lz], s * 0.089, s * 0.085, "#8e7152", null, true);
    }
    if (z > -23) {
      for (let j = 0; j < 7; j++) {
        const a = j * 2.39, b = y + s * (1.55 + j * 0.126);
        const r = s * (poplar ? 0.39 : 0.85) * (1 - 0.035 * j);
        const tip = [x + bend + Math.sin(a) * r, b + 0.86 * s, z + Math.cos(a) * r];
        batch.beam([x + bend * 0.8, b, z], tip, 0.067 * s, 0.058 * s, "#775447", null, true);
        for (const d of [-1, 1]) {
          const twig2 = [tip[0] + 0.37 * s * Math.sin(a + d), tip[1] + (0.37 + orchard() * 0.37) * s, tip[2] + 0.32 * s * Math.cos(a + d)];
          batch.beam(tip, twig2, 0.032 * s, 0.029 * s, "#715849", null, true);
        }
        batch.put("crown", "bough", "#eff6ff", tip[0], tip[1] + 0.09 * s, tip[2], 0.54 * s, 0.26 * s, 0.49 * s, [0, a, 0]);
      }
    } else {
      for (let j = 0; j < 3; j++) {
        const a = x + j * 2.09;
        batch.put(
          "distantCrown",
          "bough",
          "#edf4ff",
          x + bend + Math.sin(a) * s * 0.48,
          y + s * (2.37 + 0.31 * j),
          z + Math.cos(a) * s * 0.46,
          s * 0.9,
          s * 0.65,
          s * 0.86
        );
      }
    }
    const far = z < -16;
    const shape = far ? "distantCrown" : "crown";
    const count = far ? 5 : poplar ? 6 : 11;
    for (let n = 0; n < count; n++) {
      let a = n * 2.4 + rnd() * 0.25, rad = poplar ? 0.35 : Math.sqrt(n / count) * 1.02;
      const xx = x + bend + Math.sin(a) * s * rad, zz = z + Math.cos(a) * s * rad;
      const yy = y + s * (poplar ? 2.45 + n * 0.38 : 2.55 + 0.79 * (1 - rad) + 0.34 * rnd());
      const size = s * (0.63 + rnd() * 0.39);
      batch.put(shape, "leaf", canopy, xx, yy, zz, size * (poplar ? 0.65 : 1), size * (poplar ? 1.12 : 0.9), size * (poplar ? 0.69 : 1), [rnd() * 0.2, a, 0]);
      if (!far && z > -11) for (let k = 0; k < 3; k++) {
        const yaw = k * 2.399 + n * 0.63, vy = 0.14 + rnd() * 0.79, vr = Math.sqrt(1 - vy * vy);
        const length = s * (0.11 + rnd() * 0.18);
        batch.put(
          "spray",
          "sprig",
          canopy,
          xx + Math.sin(yaw) * size * vr * 0.94,
          yy + size * vy * 0.85,
          zz + Math.cos(yaw) * size * vr * 0.94,
          length * 1.1,
          length,
          length,
          [0.5 + vy * 0.6, yaw, (rnd() - 0.5) * 1.3]
        );
      }
      if (!far && !poplar && canopy !== look.canopy[2]) for (let j = 0; j < 8; j++) {
        const angle = j * 2.39 + n, dy = orchard() * 1.66 - 0.62, radial = Math.sqrt(Math.max(0, 1 - dy * dy));
        const flowerSize = s * (0.058 + orchard() * 0.078);
        batch.put("bud", "blossom", j % 3 ? "#fff5ee" : "#f194af", xx + size * radial * Math.sin(angle), yy + dy * size * 0.86, zz + size * radial * Math.cos(angle), flowerSize, flowerSize * 0.72, flowerSize);
      }
      if (!far && !poplar && n % 2 === 0) batch.put(shape, "leaf", canopy, xx + size * 0.43, yy + 0.25 * size, zz + 0.25 * size, size * 0.63, size * 0.65, size * 0.67, [0, a, 0]);
    }
  }
  for (const [x, z, s, p] of [[-8, 5, 1.29], [-11, 3.8, 1.41], [-3.4, 6.2, 0.65], [9.1, -1.9, 1.25], [12, 3, 1.21], [10.9, 10.7, 0.67], [-10, -4, 1.32], [-0.2, -4.8, 0.74, 1], [-2, -11.2, 0.95, 1], [-11, -10, 1.25], [-7, -9.6, 0.65, 1], [0.5, -11, 0.9, 1], [12, -9, 1.25], [9, -14, 1.2], [-14, 8, 1.65], [-8, 10, 1.05], [14.9, 13.4, 1.1], [14.9, 15.2, 0.72]]) tree(x, z, s, p);
  for (let i = 0; i < 188; i++) {
    const z = -14 - rnd() * 38, x = (rnd() - 0.5) * 75;
    if (Math.abs(x - river(z)) < halfWidth(z) + 1.2 || z > -20 && x < -2 && x > -14) continue;
    tree(x, z, 0.64 + rnd() * 1.14, rnd() < 0.24);
  }
  for (const p of [
    [-0.85, 8.25, 1.06, false, 0],
    [9.33, 4.33, 1.06, false, 1],
    [5.7, -5.7, 1.22, false, 3],
    [-3.6, -4.6, 0.94, false, 1],
    [6.62, -10.5, 1.18, false, 0],
    [7.6, -2.87, 0.94, false, 2],
    [2, 13, 0.83, false, 1],
    [10.23, 9.38, 1.05, false, 0]
  ]) tree(...p);
  for (let n = 0; n < 180; n++) {
    const z = -25 - rnd() * 29, x = (rnd() - 0.5) * 85;
    if (Math.abs(x - river(z)) < halfWidth(z) + 0.5) continue;
    const h = 2.3 + rnd() * 3.5, y = ground(x, z);
    for (let k = 0; k < 3; k++) {
      const r = h * (0.235 - k * 0.047), length = h * (0.6 - k * 0.086), cy = y + h * (0.37 + k * 0.19);
      batch.put("fir", "fir", "#59886e", x, cy, z, r, length, r * 0.9, [0, n * 0.51, 0]);
      if (z > -35) batch.put("fir", "evergreenSnow", "#eff7ff", x, cy + length * 0.1, z, r * 0.95, length * 0.89, r * 0.86, [0, n * 0.51, 0]);
    }
  }
  function tuft2(x, z, s, colour) {
    const y = ground(x, z);
    for (let n = 0; n < 3; n++) batch.put("tuft", "annual", colour, x + (n - 1) * s * 0.26, y + s * 0.44, z + rnd() * 0.13, s * (0.16 + rnd() * 0.1), s * (0.6 + rnd() * 0.6), s * 0.13, [0, n, -0.3 + n * 0.29]);
  }
  for (let i = 0; i < 1370; i++) {
    const x = rnd() * 43 - 19, z = rnd() * 35 - 17, y = ground(x, z);
    if (y < 0.32 || pathDistance(x, z, live) < 0.71 || live && (inFarm(x, z, 0.35) || Math.hypot(x - yard[0], z - yard[1]) < 2) || homes2.some(([hx, hz, w, , d]) => Math.abs(x - hx) < w * 0.52 && Math.abs(z - hz) < d * 0.55)) continue;
    tuft2(x, z, 0.15 + rnd() * 0.25, i % 3 ? "#8aa750" : "#bac264");
    if (i % 5 === 0) {
      const c2 = look.flower[i % look.flower.length], h = 0.18 + rnd() * 0.18;
      for (let j = 0; j < 4; j++) batch.put("bud", "annual", c2, x + (rnd() - 0.5) * 0.44, y + h + rnd() * 0.09, z + (rnd() - 0.5) * 0.34, 0.056, 0.046, 0.057, [0, rnd() * 3, 0]);
    }
  }
  if (!live) for (let row = 0; row < 15; row++) for (let i = 0; i < 32; i++) {
    const x = -13.6 + row * 0.25 + (rnd() - 0.5) * 0.14, z = 1.2 + i * 0.14 + (rnd() - 0.5) * 0.12, y = ground(x, z), h = 0.39 + rnd() * 0.15;
    batch.put("tuft", "grain", i % 3 ? look.crop : "#ebc764", x, y + h * 0.45, z, 0.13, h, 0.15, [0, rnd(), -0.17]);
    batch.put("rock", "grain", "#e5bd64", x + h * 0.11, y + h * 0.91, z, 0.059, 0.13, 0.06, [0, 0, -0.24]);
  }
  if (live) {
    for (const p of [[-26.9, 1, 1.04, false, 1], [-28, -5, 1.46, false, 0], [-18.3, -4, 0.79, true, 3], [-21, 9, 1.14, false, 3], [-27, -10, 1.2, false, 0]]) tree(...p);
    for (let i = 0; i < 130; i++) {
      const x = -26.5 + orchard() * 7, z = 0.2 + orchard() * 6.7;
      if (!inFarm(x, z, 0.15)) tuft2(x, z, 0.14 + orchard() * 0.27, i % 3 ? "#8aa750" : "#bac264");
    }
  }
  const beds = [[-2, 5.51], [-5.65, 4], [-0.7, 3.8], [2.7, 7.8], [3.1, 10.8], [7.9, 8.2], [8.95, 6.1], [9.2, 9.3], [8.7, 11.8], [-1.2, 7.4], [-7, 6.8]];
  if (live) beds.push([-25.43, 3.98], [-24.97, 5.51], [-22.3, 1.03], [-21.45, 5.69]);
  for (const [bx, bz] of beds) for (let n = 0; n < 31; n++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()), x = bx + Math.cos(a) * r * 0.83, z = bz + Math.sin(a) * r * 0.5;
    const y = ground(x, z), h = 0.2 + rnd() * 0.37;
    if (y < 0.28) continue;
    const c2 = look.flower[n % 4];
    batch.put("bud", "annual", "#75914b", x, y + 0.1, z, 0.12, 0.17, 0.13, [0, a, 0.2]);
    batch.put("box", "annual", "#6a8c4c", x + 0.025, y + h * 0.49, z, 0.017, h, 0.017);
    for (let j = 0; j < 4; j++) batch.put("bud", "annual", c2, x + 0.04 + 0.047 * Math.sin(j * 1.57), y + h, z + 0.047 * Math.cos(j * 1.57), 0.048, 0.033, 0.047);
    batch.put("bud", "annual", "#e5b755", x + 0.04, y + h + 0.021, z, 0.034, 0.031, 0.034);
  }
  for (let i = 0; i < 480; i++) {
    const x = orchard() * 22 - 10, z = orchard() * 18 - 5, y = ground(x, z);
    if (y < 0.3 || inFarm(x, z)) continue;
    const radius = 0.07 + orchard() * 0.11;
    batch.put("bud", "litter", i % 3 ? "#dd7f28" : "#bb4430", x, y + 0.055, z, radius, 0.022, radius * 0.65, [0, i, 0]);
  }
  for (let i = 0; i < 82; i++) {
    const z = rnd() * 37 - 17, x = river(z) + (i % 2 ? 1 : -1) * (halfWidth(z) + 0.16 + rnd() * 0.4);
    for (let n = 0; n < 4; n++) {
      const xx = x + (rnd() - 0.5) * 0.22, zz = z + (rnd() - 0.5) * 0.22, yy = ground(xx, zz), h = 0.5 + rnd() * 0.53;
      batch.beam([xx, yy, zz], [xx + 0.1, yy + h, zz], 0.018, 0.021, "#879754");
      if (n % 2 === 0) batch.put("log", "solid", "#9b7146", xx + 0.095, yy + h - 0.04, zz, 0.038, 0.16, 0.038, [0, 0, -0.1]);
    }
  }
}
var clamp, smooth, river, halfWidth, lanes;
var init_land = __esm({
  "foundation/land.js"() {
    init_paint();
    init_live_layout();
    clamp = (t) => Math.max(0, Math.min(1, t));
    smooth = (t) => {
      t = clamp(t);
      return t * t * (3 - 2 * t);
    };
    river = (z) => 3.6 + 2.35 * Math.sin(z * 0.125 + 0.18) + 0.6 * Math.sin(z * 0.3 - 1);
    halfWidth = (z) => 2.12 + 0.32 * Math.sin(0.18 * z + 0.55);
    lanes = [
      [[-12, 5], [-8.3, 4], [-5.5, 4.8], [-1.3, 4.7], [1.5, 5.3], [3.3, 6.1]],
      [[-7.5, 4.3], [-6.3, 1.8], [-6.4, -1.2], [-6.4, -3.3], [-4.7, -5.7], [-2.8, -6]],
      [[-1.25, 4.7], [-2, 2], [-2.25, -0.6], [-2.1, -3.1], [-3, -5.9]],
      [[8.9, 6.6], [11, 7], [13, 9], [16, 12.5], [21, 13.2]]
    ];
  }
});

// foundation/world-003-camera.js
function createCamera() {
  const clamp4 = (n, a, b) => Math.max(a, Math.min(b, n));
  const state = { x: 0, z: 0, angle: 0, pitch: 0, radius: 1, mode: "touch", manual: false };
  const points = /* @__PURE__ */ new Map();
  let reference = null, base = null;
  function clear() {
    points.clear();
    reference = null;
  }
  function reset() {
    Object.assign(state, { x: 0, z: 0, angle: 0, pitch: 0, radius: 1, manual: false });
    base = null;
    clear();
  }
  function snap() {
    const p = [...points.values()];
    if (!p.length) return null;
    if (p.length === 1) return { ...p[0], n: 1 };
    const dx2 = p[1].x - p[0].x, dy = p[1].y - p[0].y;
    return { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2, d: Math.max(8, Math.hypot(dx2, dy)), a: Math.atan2(dy, dx2), n: 2 };
  }
  function down(id, x, y) {
    if (points.size >= 2 || points.has(id)) return false;
    points.set(id, { x, y });
    reference = snap();
    return true;
  }
  function up2(id) {
    if (points.delete(id)) reference = snap();
  }
  function scale(f) {
    if (Number.isFinite(f) && f > 0) {
      const r = base?.r ?? 30;
      state.radius = clamp4(state.radius * f, 7 / r, 72 / r);
      state.manual = true;
    }
  }
  function rotate(a) {
    state.angle = Math.atan2(Math.sin(state.angle + a), Math.cos(state.angle + a));
    state.manual = true;
  }
  function tilt() {
    const current = clamp4((base?.pitch ?? 0.21) + state.pitch, 0.16, 1.24);
    const next = current < 0.45 ? 0.72 : current < 0.95 ? 1.18 : 0.25;
    state.pitch = next - (base?.pitch ?? 0.21);
    state.manual = true;
  }
  function pan(dx2, dy, ctx) {
    const k = 2 * ctx.radius * Math.tan(ctx.fov * Math.PI / 360) / Math.max(1, ctx.height);
    const a = ctx.angle, vertical = dy / Math.max(0.4, Math.sin(ctx.pitch ?? 0.5));
    state.x += (-dx2 * Math.cos(a) - vertical * Math.sin(a)) * k;
    state.z += (dx2 * Math.sin(a) - vertical * Math.cos(a)) * k;
    if (base) {
      state.x = clamp4(state.x, -95 - base.x, 99 - base.x);
      state.z = clamp4(state.z, -88 - base.z, 65 - base.z);
    } else {
      state.x = clamp4(state.x, -110, 110);
      state.z = clamp4(state.z, -110, 110);
    }
  }
  function move(id, x, y, ctx) {
    if (!points.has(id)) return;
    points.set(id, { x, y });
    const next = snap(), old = reference;
    reference = next;
    if (!old || !next || old.n !== next.n) return;
    pan(next.x - old.x, next.y - old.y, ctx);
    if (next.n === 2 && old.d > 12 && next.d > 12) {
      scale(old.d / next.d);
      rotate(Math.atan2(Math.sin(next.a - old.a), Math.cos(next.a - old.a)));
    }
    state.manual = true;
  }
  function pose(config, portrait) {
    base = { x: config.aim[0] + (portrait ? 0.68 : 0), z: config.aim[2], r: config.r * (portrait ? 1.12 : 1), pitch: config.pitch };
    state.x = clamp4(state.x, -95 - base.x, 99 - base.x);
    state.z = clamp4(state.z, -88 - base.z, 65 - base.z);
    state.radius = clamp4(state.radius, 7 / base.r, 72 / base.r);
    state.pitch = clamp4(state.pitch, 0.16 - base.pitch, 1.24 - base.pitch);
    return { x: base.x + state.x, y: config.aim[1], z: base.z + state.z, angle: config.angle + state.angle, pitch: base.pitch + state.pitch, radius: base.r * state.radius };
  }
  return { state, down, up: up2, move, scale, rotate, tilt, reset, clear, pose, get active() {
    return points.size > 0;
  } };
}
var init_world_003_camera = __esm({
  "foundation/world-003-camera.js"() {
  }
});

// foundation/world-003-grid.js
function offsetAt(i) {
  if (i < 0) return -56 + i * STEP;
  if (i > NX) return 56 + (i - NX) * STEP;
  const u = i / NX * 2 - 1;
  return Math.sign(u) * (Math.abs(u) * 20 + Math.abs(u) ** 3 * 36);
}
function zAt(j) {
  if (j < 0) return 26 - j * STEP;
  if (j > NZ) return -49 - (j - NZ) * STEP;
  const k = j / NZ;
  return 26 - k * (53 + 22 * k);
}
function core(i, j) {
  return i >= 0 && i <= NX && j >= 0 && j <= NZ;
}
var NX, NZ, STEP;
var init_world_003_grid = __esm({
  "foundation/world-003-grid.js"() {
    NX = 128;
    NZ = 142;
    STEP = 2.5;
  }
});

// foundation/woodland.js
import * as T4 from "./vendor/three.module.min.js";
function silhouette(pine, near) {
  const pos2 = [], ns = [], kind = [], idx = [];
  function rings(x, z, rows, sides, layer, seed) {
    const base = pos2.length / 3;
    rows.forEach(([h, r, ny], i) => {
      for (let j = 0; j < sides; j++) {
        const a = j * 6.283185 / sides + seed;
        const skirt = pine && near && layer === 1 && i === 1;
        const f = 1 + 0.09 * sin(3 * a + seed * 3 + i) + (skirt && j % 2 ? 0.13 : 0);
        pos2.push(x + r * f * cos(a), h + r * 0.09 * sin(a * 4 + seed) - (skirt && j % 2 ? r * 0.17 : 0), z + r * f * sin(a));
        const l = Math.sqrt(1 - ny * ny);
        ns.push(l * cos(a), ny, l * sin(a));
        kind.push(layer);
        if (i) {
          const p = base + (i - 1) * sides + j, q2 = base + (i - 1) * sides + (j + 1) % sides;
          idx.push(p, p + sides, q2, q2, p + sides, q2 + sides);
        }
      }
    });
  }
  rings(0, 0, [[-0.13, 0.035, 0], [0.76, 0.013, 0]], near ? 5 : 3, 0, 0);
  if (pine) {
    for (let i = 0; i < (near ? 3 : 2); i++) {
      const y = 0.18 + i * (near ? 0.195 : 0.28), r = 0.269 - i * 0.046;
      rings(0, 0, [[y + 0.048, 2e-3, -0.84], [y, r, -0.12], [y + (near ? 0.45 : 0.54), 2e-3, 0.96]], near ? 12 : 5, 1, i * 1.35);
    }
  } else {
    const blob = (x, y, z, s, r, n, a) => rings(x, z, near ? [[y - r, 1e-3, -1], [y - r * 0.64, s * 0.78, -0.56], [y - r * 0.06, s, -0.05], [y + r * 0.57, s * 0.88, 0.58], [y + r, 2e-3, 1]] : [[y - r, 1e-3, -1], [y - r * 0.4, s * 0.92, -0.38], [y + r * 0.4, s, 0.48], [y + r, 2e-3, 1]], n, 1, a);
    blob(0, 0.708, 0, near ? 0.355 : 0.383, 0.32, near ? 8 : 5, 0.3);
    if (near) for (let k = 0; k < 4; k++) {
      const a = k * 1.571 + 0.4;
      blob(0.215 * cos(a), 0.62 + 0.084 * sin(2.5 * a), 0.223 * sin(a), 0.232, 0.244, 6, a);
    }
  }
  const geo = new T4.BufferGeometry();
  geo.setAttribute("position", new T4.Float32BufferAttribute(pos2, 3));
  geo.setAttribute("normal", new T4.Float32BufferAttribute(ns, 3));
  geo.setAttribute("foliage", new T4.Float32BufferAttribute(kind, 1));
  geo.setIndex(idx);
  return geo;
}
function leaves(pine, weights, brush) {
  const m = new T4.MeshLambertMaterial({ side: T4.DoubleSide });
  m.customProgramCacheKey = () => pine ? "ridge-pine" : "orchard";
  m.onBeforeCompile = (shader) => {
    shader.uniforms.seasonMix = weights;
    shader.uniforms.dabs = { value: brush };
    const c2 = colorCode;
    shader.vertexShader = "uniform vec4 seasonMix; attribute float foliage; varying vec3 treePaint; varying vec3 barkPos;\n" + shader.vertexShader.replace("#include <begin_vertex>", `
      #include <begin_vertex>
      float variant=instanceColor.r;
      float snow=seasonMix.w;
      vec3 spring=mix(${c2("#85c94a")},${c2("#59b564")},variant);
      if(variant>.58)spring=mix(${c2("#ff90b4")},${c2("#fff4ec")},smoothstep(.79,.88,variant));
      vec3 summer=mix(${c2("#33835a")},${c2("#a9c939")},variant);
      vec3 autumn=mix(${c2("#b72922")},${c2("#fa7214")},smoothstep(.04,.61,variant));
      autumn=mix(autumn,${c2("#ffcc32")},smoothstep(.61,.96,variant));
      vec3 frost=mix(${c2("#7391ad")},${c2("#ffffff")},smoothstep(-.4,.28,normal.y));
      ${pine ? `
        spring=mix(${c2("#297b64")},${c2("#75a64c")},variant);
        summer=mix(${c2("#145b54")},${c2("#51854f")},variant);
        autumn=mix(${c2("#325b54")},${c2("#92943e")},variant);
        frost=mix(${c2("#314966")},${c2("#effaff")},smoothstep(-.2,.26,normal.y+position.y*.39-.08));
      ` : `
        if(foliage>.5){
          transformed.xz*=1.0-.33*snow;
          transformed.y=mix(transformed.y,.69+(position.y-.69)*.71,snow);
        }
      `}
      vec3 leaf=spring*seasonMix.x+summer*seasonMix.y+autumn*seasonMix.z+frost*snow;
      treePaint=mix(${c2("#704f3c")},leaf*(.56+.57*position.y+.16*normal.y),foliage);
      barkPos=position*5.0+variant;
    `);
    shader.fragmentShader = "uniform sampler2D dabs; varying vec3 treePaint; varying vec3 barkPos;\n" + shader.fragmentShader.replace("#include <color_fragment>", `
      float dab=texture2D(dabs,barkPos.xy*.52+barkPos.z*vec2(.31,.28)).g;
      diffuseColor.rgb=treePaint*(.72+.96*dab);
    `);
  };
  return m;
}
function woodland(scene, materials, { shore: shore2, trail: trail2, border: border2, clearings: clearings2, height }) {
  const rnd = seeded(610008), cells = /* @__PURE__ */ new Map(), shadeMap = /* @__PURE__ */ new Map(), mix = { value: new T4.Vector4() };
  const cellKey = (x, z) => floor(x / 6) * 500 + floor(z / 6);
  const object = new T4.Object3D();
  const temp = new T4.Color();
  const occupied = /* @__PURE__ */ new Set();
  for (let n = 0; n < 920; n++) {
    const cx = n < 40 ? -36 + cos(n * 2.39) * 19 : rnd() * 292 - 143, cz = n < 40 ? -73 + sin(n * 2.39) * 14 : rnd() * 255 - 137;
    const grove = rnd(), size = 3 + floor(rnd() * 13);
    for (let i = 0; i < size; i++) {
      const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 10;
      const x = n === 0 && i === 0 ? -38 : cx + cos(a) * r, z = n === 0 && i === 0 ? -76 : cz + sin(a) * r, d = border2(x, z), y = height(x, z);
      const key = floor(x / 2.5) * 500 + floor(z / 2.5);
      if (n > 0 && hypot(x + 38, z + 76) < 3.6 || d < 2.6 || occupied.has(key) || y > 15.5 || shore2(x, z) < 1.9 || trail2(x, z) < 2.05) continue;
      if (clearings2.some(([u, v, r2]) => hypot(x - u, z - v) < r2 + 1.5)) continue;
      if (z > -72 && z < -51 && abs(x + 35) < 5.2 || z > 16 && z < 37 && abs(x - 64) < 5 || hypot(x - 67, z - 14) < 9 || hypot(x + 36, z + 59) < 5 || hypot(x - 19, z - 49) < 7) continue;
      if (n > 39 && sin(x * 0.123 + z * 0.15) + cos(z * 0.195 - x * 0.063) < -1.1 && rnd() < 0.94) continue;
      if (abs(y - height(x + 1.3, z)) > 1.45 || abs(y - height(x, z + 1.3)) > 1.45) continue;
      occupied.add(key);
      const fir2 = n > 0 && (y > 7.5 || grove < (z < -58 ? 0.45 : 0.23) || rnd() < 0.13);
      const h = n === 0 && i === 0 ? 6.28 : (fir2 ? 4.7 : 3.3) + rnd() * (fir2 ? 3.9 : 2.55), w = h * (0.8 + 0.36 * rnd());
      const yaw = rnd() * 6.28;
      object.position.set(x, y - 0.07, z);
      object.rotation.y = yaw;
      object.scale.set(w, h, w);
      object.updateMatrix();
      const code = floor(x / 18) * 100 + floor(z / 18);
      if (!cells.has(code)) cells.set(code, { list: [], bounds: new T4.Box3() });
      const tile = cells.get(code);
      tile.list.push({ matrix: object.matrix.clone(), v: n === 0 ? 0.73 : (0.65 * grove + 0.6 * rnd()) % 1, fir: fir2, x, z, close: false });
      tile.bounds.expandByPoint(object.position);
      const id = cellKey(x, z);
      if (!shadeMap.has(id)) shadeMap.set(id, []);
      shadeMap.get(id).push([x + 0.43, z - 0.53, 1 / (w * w * 0.19)]);
    }
  }
  function shade2(x, z) {
    let contact = 1;
    const id = cellKey(x, z);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const stamps = shadeMap.get(id + 500 * i + j);
      if (stamps) for (const [a, b, k] of stamps) {
        const dist = ((x - a) ** 2 + (z - b) ** 2) * k;
        if (dist < 2.1) contact *= 0.42 + 0.58 * smooth2(dist * 0.49);
      }
    }
    return max(0.23, contact);
  }
  const canopy = leaves(false, mix, materials.leaf.map), needles = leaves(true, mix, materials.leaf.map);
  const pools = [0, 1, 2, 3].map((i) => {
    const mesh = new T4.InstancedMesh(silhouette(i > 1, i % 2 === 1), i > 1 ? needles : canopy, occupied.size);
    mesh.instanceMatrix.setUsage(T4.DynamicDrawUsage);
    mesh.setColorAt(0, temp);
    mesh.instanceColor.setUsage(T4.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.layers.set(1);
    mesh.layers.enable(2);
    scene.add(mesh);
    return mesh;
  });
  const frustum = new T4.Frustum(), vp = new T4.Matrix4(), last = new T4.Matrix4();
  const chunks = [...cells.values()];
  for (const t of chunks) {
    t.bounds.expandByScalar(3.2);
    t.bounds.max.y += 7;
  }
  let stamp = -Infinity, stats = {};
  function update(s, camera, now) {
    mix.value.fromArray(s.weights);
    if (now - stamp < 90) return stats;
    stamp = now;
    camera.updateMatrixWorld();
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (last.equals(vp)) return stats;
    last.copy(vp);
    frustum.setFromProjectionMatrix(vp);
    for (const mesh of pools) mesh.count = 0;
    for (const tile of chunks) {
      if (!frustum.intersectsBox(tile.bounds) || tile.bounds.distanceToPoint(camera.position) > 135) continue;
      for (const tree of tile.list) {
        const d = hypot(camera.position.x - tree.x, camera.position.z - tree.z, camera.position.y * 0.86);
        if (d > 133) continue;
        tree.close = d < (tree.close ? 55 : 48);
        const mesh = pools[Number(tree.fir) * 2 + Number(tree.close)], index = mesh.count++;
        mesh.setMatrixAt(index, tree.matrix);
        mesh.setColorAt(index, temp.setRGB(tree.v, 1, 1));
      }
    }
    for (const m of pools) {
      m.visible = !!m.count;
      if (!m.count) continue;
      for (const attr of [m.instanceMatrix, m.instanceColor]) {
        attr.clearUpdateRanges();
        attr.addUpdateRange(0, m.count * attr.itemSize);
        attr.needsUpdate = true;
      }
    }
    const near = pools[1].count + pools[3].count, far = pools[0].count + pools[2].count;
    stats = { near, far, trees: near + far };
    return stats;
  }
  return { shade: shade2, update };
}
var sin, cos, hypot, floor, max, min, abs, smooth2, colorCode;
var init_woodland = __esm({
  "foundation/woodland.js"() {
    init_paint();
    ({ sin, cos, hypot, floor, max, min, abs } = Math);
    smooth2 = (x) => {
      x = max(0, min(1, x));
      return x * x * (3 - 2 * x);
    };
    colorCode = (h) => {
      const c2 = new T4.Color(h);
      return "vec3(" + c2.toArray().map((x) => x.toFixed(5)).join(",") + ")";
    };
  }
});

// foundation/landmarks.js
import * as T5 from "./vendor/three.module.min.js";
function landmarks(scene, materials, { shore: shore2, trail: trail2, height }) {
  const rnd = seeded(18144), groups = [];
  const { sin: sin3, cos: cos3, hypot: hypot3 } = Math;
  function zone(x, z, r) {
    const group = new T5.Group(), batch2 = new Batch(group, materials);
    scene.add(group);
    groups.push({ group, batch: batch2, bounds: new T5.Sphere(new T5.Vector3(x, 4, z), r) });
    return batch2;
  }
  let batch = zone(19, 49, 10);
  const wood = "#a46a42", dark2 = "#704735", rock2 = ["#857b78", "#998b7c", "#aca597", "#9b7c6a"];
  const deck = (t) => 1.14 - 0.53 * t + 0.66 * (1 - t * t);
  for (let i = -13; i <= 13; i++) {
    const t = i / 13, y = deck(t), z = 49 + t * 5.45;
    batch.put("box", "solid", i % 3 ? wood : "#b57b4a", 19, y, z, 2.77, 0.22, 0.41, [0.097 + 0.24 * t, 0, 0]);
  }
  for (const x of [17.71, 20.29]) for (let i = -3; i <= 3; i++) {
    const t = i / 3, y = deck(t), z = 49 + t * 5.2;
    batch.put("log", "solid", dark2, x, (y + 0.25) / 2, z, 0.113, y + 2.17, 0.113);
    batch.put("crown", "drift", "#f4faff", x, y + 1.27, z, 0.16, 0.13, 0.16);
    if (i < 3) for (const h of [0.88, 0.33, -0.28]) {
      batch.beam([x, y + h, z], [x, deck(t + 1 / 3) + h, z + 5.2 / 3], 0.11, 0.12, h > 0 ? wood : dark2);
    }
  }
  batch = zone(67, 14, 16);
  const base = height(67, 14);
  const slate2 = ["#777477", "#878185", "#94867c", "#aca495"];
  for (let n = 0; n < 15; n++) {
    const a = n / 14 * Math.PI, t = Math.cos(a), q2 = Math.sin(a);
    const x = 67 + 5.33 * t + 0.63 * q2, y = base + 7.13 * q2 + 0.48 * t, z = 14 + 0.72 * Math.sin(a * 2);
    const w = 1.6 + rnd() * 0.71 + t * t * 1.25, h = 1.8 + rnd() * 0.56 + t * t;
    batch.put("crown", "solid", slate2[n % 4], x, y, z, w, h, 2.4 + rnd() * 0.5, [0.08, a * 0.12, 0.2 * t]);
    batch.put("rock", "solid", slate2[(n + 1) % 4], x + 0.6 * t, y - 0.12, z + 1.27, w * 0.97, h * 1.14, 1.58, [0.1, a, 0.18 * t]);
    if (n < 3 || n > 11) continue;
    batch.put("crown", "drift", "#f5fbff", x, y + h * 0.81, z, w, 0.53, 2.27);
    batch.put("crown", "annual", "#91a641", x, y + h * 0.8, z + 0.18, w, 0.46, 2.34);
    for (let i = 0; i < 5; i++) {
      const dx2 = x + (rnd() - 0.5) * 2, dy = y + h * 0.72;
      batch.put("tuft", "annual", "#b6c741", dx2, dy + 0.51, z + rnd() * 1.7, 0.67, 0.91, 0.67);
      batch.put("bud", "blossom", "#ffd9e2", dx2, dy + 0.82, z + 0.66, 0.2, 0.16, 0.2);
    }
    if (n % 3 === 0) for (let k = 0; k < 7; k++) {
      batch.put("distantCrown", "leaf", "#c5dba5", x + 0.19 * sin3(k), y + 1.35 - 0.41 * k, z + 2.42, 0.54 - k * 0.041, 0.69, 0.45);
    }
  }
  for (const side of [-1, 1]) for (let j = 0; j < 20; j++) {
    const x = 67 + side * (4 + rnd() * 6), z = 14 + rnd() * 6 - 3, r = 1.15 + rnd() * 1.85;
    batch.put("rock", "solid", rock2[j % 4], x, height(x, z), z, r, r * 1.6, r, [0, j, 0.25]);
  }
  batch = zone(-36, -65, 11);
  for (let i = 0; i < 20; i++) {
    const z = -60.5 - i * 0.409;
    batch.put("box", "solid", i % 3 ? wood : "#be864f", -36, 0.66, z, 2.27 + rnd() * 0.12, 0.16, 0.395);
    batch.put("box", "drift", "#eff7ff", -36, 0.746, z, 2.32, 0.19, 0.41);
  }
  for (const x of [-36.96, -35.04]) for (let i = 0; i < 4; i++) {
    const z = -61.1 - i * 2.35;
    batch.put("log", "solid", dark2, x, -0.18, z, 0.13, 2.93, 0.13);
    batch.put("crown", "drift", "#f1f8ff", x, 1.31, z, 0.17, 0.12, 0.17);
  }
  const rootY = height(-38, -76);
  for (let n = 0; n < 9; n++) {
    const a = n * 2.39, x = -38 + 1.92 * cos3(a), z = -76 + 1.92 * sin3(a), y = rootY + 3.81 + 0.45 * sin3(a * 2.7);
    batch.beam([-38, rootY + 1.85, -76], [x, y, z], 0.104, 0.097, "#77452e", null, true);
    batch.put("crown", "leaf", n % 2 ? "#bbd2a4" : "#e4dfac", x, y, z, 0.94, 1.13, 1.01, [0, a, 0.13]);
    batch.put("crown", "drift", "#f1f8ff", x, y + 0.39, z, 0.81, 0.56, 0.83);
    for (let j = 0; j < 9; j++) {
      const u = a + j * 2.39;
      batch.put("bud", "blossom", j % 2 ? "#fff5ee" : "#f194af", x + 0.93 * cos3(u), y + 0.54 * sin3(3 * u), z + 0.96 * sin3(u), 0.129, 0.117, 0.124);
    }
  }
  const boat = (t, side) => [-33.8 + side * (1 - t * t) * 0.87, 0.53 + 0.26 * t * t, -65.7 + t * 2.18];
  for (let i = 0; i < 12; i++) {
    const t = i / 6 - 1, u = (i + 1) / 6 - 1;
    for (const side of [-1, 1]) {
      const a = boat(t, side), b = boat(u, side);
      batch.beam(a, b, 0.12, 0.13, "#edb552");
      batch.face([a, b, [b[0] - side * 0.21, -0.12, b[2]], [a[0] - side * 0.21, -0.12, a[2]]], [[0, 0], [1, 0], [1, 1], [0, 1]], "solid", "#994536");
    }
  }
  batch.put("box", "solid", "#874425", -33.8, 0.184, -65.7, 1.19, 0.25, 2.58);
  for (let i = -1; i <= 1; i++) batch.put("box", "solid", "#e2a963", -33.8, 0.47, -65.7 + i, 1.56 - 0.28 * i * i, 0.09, 0.43);
  batch.beam([-34.49, 0.62, -64.7], [-33.12, 0.62, -67.35], 0.063, 0.059, "#754230");
  batch.beam([-33.8, 0.78, -63.52], [-35.04, 1.07, -63.45], 0.028, 0.028, "#754230");
  const flowers = ["#fff5ce", "#ffbd40", "#ffa98f", "#bb93ff"];
  for (const [a, b, w, h] of [
    [-36, -74, 24, 17],
    [16, 47, 19, 17],
    [51, 51, 26, 17],
    [69, 10, 14, 21],
    [-45, 51, 27, 19],
    [38, -66, 22, 13],
    [-77, -8, 14, 39],
    [80, -35, 17, 20]
  ]) {
    batch = zone(a, b, hypot3(w, h) + 6);
    for (let i = 0; i < Math.floor(w * h * 1.53); i++) {
      const x = a + (rnd() - 0.5) * 2 * w, z = b + (rnd() - 0.5) * 2 * h, d = shore2(x, z), y = height(x, z), p = trail2(x, z);
      if (z > -51 && z < 28 && x > -54 && x < 63 || hypot3(x - 19, z - 49) < 2.4 || hypot3(x + 35, z + 64) < 3.45 || p < 1.17) continue;
      if (d < -0.73) {
        if (d > -2.7 && rnd() < 0.32) for (let k = 0; k < 4; k++) {
          const r = 0.14 + 0.25 * rnd(), u = x + 0.93 * rnd(), v = z + 0.77 * rnd();
          batch.put("rock", "annual", "#70a442", u, 0.06, v, r, 0.055, r * 0.94);
          if (!k) batch.put("bud", "annual", "#ffdedc", u, 0.16, v, 0.16, 0.18, 0.16);
        }
        continue;
      }
      if (y > 9 && rnd() < 0.8) continue;
      if (d < 0.85 || y > 9) {
        if (rnd() < 0.48 || y > 9) {
          const size = (0.32 + rnd() * 0.73) * (y > 9 ? 1.95 : 1);
          batch.put("rock", "solid", rock2[i % 4], x, y - size * 0.19, z, size, size * 0.91, size * 0.95, [0.15, i, 0.11]);
          if (size > 0.57) batch.put("rock", "drift", "#e6f4ff", x, y + size * 0.28, z, size * 0.91, size * 0.47, size * 0.85);
        } else for (let j = 0; j < 4; j++) {
          const u = x + rnd() * 0.62, v = z + rnd() * 0.45, t = 0.9 + rnd() * 0.92;
          batch.put("tuft", "annual", j % 2 ? "#82a932" : "#92b345", u, 0.27, v, 0.49, t, 0.46, [0, i + j, 0]);
          if (j < 2) {
            batch.put("twig", "solid", "#937339", u, 0.26, v, 0.032, 1.46, 0.032);
            batch.put("twig", "solid", "#824830", u, 0.99, v, 0.081, 0.34, 0.081);
          }
        }
        continue;
      }
      if (y > 9 || rnd() > 0.47) continue;
      if (p > 2.42 && i % 5 === 0) {
        for (let j = 0; j < 4; j++) {
          const u = x + cos3(j * 2.35) * 0.77, v = z + sin3(j * 2.35) * 0.78, r = 0.54 + rnd() * 0.65;
          batch.put("distantCrown", "leaf", ["#bbd2a4", "#e4dfac", "#c5dba5", "#a0d4bd"][j], u, height(u, v) + 0.15, v, r, 0.98 * r, r, [0, i, 0]);
        }
      } else {
        const tint2 = flowers[i % 4];
        for (let j = 0; j < 6; j++) {
          const u = x + rnd() * 1.64 - 0.82, v = z + rnd() * 1.55 - 0.76, l = height(u, v);
          batch.put("tuft", "annual", j % 2 ? "#95b940" : "#649448", u, l + 0.11, v, 0.37, 0.69, 0.32, [0, j, 0]);
          if (j < 3) batch.put("bud", "annual", tint2, u, l + 0.36, v, 0.14, 0.115, 0.14);
          else batch.put("bud", "blossom", "#fff5ef", u, l + 0.36, v, 0.15, 0.13, 0.15);
          if (j % 2) batch.put("bud", "litter", "#ca642a", u, l + 0.067, v, 0.24, 0.046, 0.16, [0, j, 0]);
        }
      }
    }
  }
  for (const zone2 of groups) {
    const { group, batch: batch2, bounds } = zone2;
    batch2.flush({ cast: false, receive: false });
    zone2.box = new T5.Box3().setFromObject(group).expandByScalar(0.65);
    group.traverse((mesh) => {
      if (!mesh.isMesh) return;
      mesh.layers.set(1);
      if (bounds.center.z < -55 && bounds.center.x < 0 && (mesh.material === materials.solid || mesh.material === materials.leaf)) mesh.layers.enable(2);
    });
  }
  return (frustum, eye) => {
    for (const { bounds, group, box: box2 } of groups) group.visible = frustum.intersectsBox(box2) && box2.distanceToPoint(eye) < (bounds.radius > 20 ? 52 : 92);
  };
}
var init_landmarks = __esm({
  "foundation/landmarks.js"() {
    init_paint();
    init_geometry();
  }
});

// foundation/wilds.js
import * as T6 from "./vendor/three.module.min.js";
function trail(x, z) {
  x += 0.47 * sin2(z * 0.44 + x * 0.16);
  z += 0.52 * sin2(x * 0.39 - z * 0.13);
  let d = 25;
  for (const [a, b, u, v, k, x0, x1, z0, z1] of lines) {
    if (x < x0 || x > x1 || z < z0 || z > z1) continue;
    const dx2 = x - a, dz = z - b, t = max2(0, min2(1, (dx2 * u + dz * v) * k));
    d = min2(d, (dx2 - u * t) ** 2 + (dz - v * t) ** 2);
  }
  return Math.sqrt(d);
}
function shore(x, z) {
  const main = abs2(x - river(z)) - halfWidth(z);
  const lakeBed = (hypot2((x + 35 + 0.9 * sin2(z * 0.45)) / 17, (z + 74 + 1.6 * sin2(x * 0.31)) / 12.3) - 1) * 13 + 0.5 * sin2(0.66 * x + z * 0.41);
  const islet = hypot2((x + 38 + 0.57 * sin2(0.93 * z)) * 0.79, z + 76) - 3.65 + 0.37 * cos2(z + x);
  const cove = hypot2(x + 25, z + 83) - 5.8;
  const spit = hypot2((x + 48) * 0.7, z + 81) - 4.5;
  const lake = max2(min2(lakeBed, cove), -islet, -spit);
  const outlet = max2(abs2(z + 68 + 4 * sin2((x + 14) * 0.21) + 1.2 * sin2(x * 0.45)) - 1.67, -36 - x, x - 4);
  const brook = max2(abs2(z - 49 - 4.1 * sin2((x - 19) * 0.18) - 1.4 * sin2((x - 19) * 0.38)) - 1.65, 3 - x, x - 71);
  const pool = hypot2((x - 71) * 0.81, z - 49) - 5.6 + 0.7 * sin2(x * 0.68 + z * 0.46);
  return min2(main, lake, outlet, brook, pool);
}
function border(x, z) {
  return max2(0, abs2(x - river(z)) - 56, z - 26, -49 - z);
}
function terrainHeight(x, z) {
  const d = border(x, z), orig = ground(x, z);
  if (!d) return orig;
  const bank = shore(x, z);
  const ripple = sin2(x * 0.19 + z * 0.12) * 0.54 + 0.35 * cos2(z * 0.24 - x * 0.15) + 0.15 * sin2(x * 0.54 + z * 0.52);
  let y = 2.15 + 1.06 * sin2(0.126 * x + 0.051 * z) + 0.8 * sin2(0.203 * z - 0.06 * x) + 0.67 * ripple;
  y += 4.3 * bell(x, z, -56, 42, 19, 16) + 4.8 * bell(x, z, 38, 34, 19, 9) + 7 * bell(x, z, 64, 3, 14, 9);
  const rock2 = 15 * bell(x, z, -66, -88, 15, 16) + 16 * bell(x, z, -37, -99, 18, 11) + 21 * bell(x, z, 46, -85, 20, 13) + 19 * bell(x, z, 71, -80, 15, 19) + 13 * bell(x, z, 91, 23, 14, 20) + 15 * bell(x, z, -91, -20, 17, 35) + 10 * bell(x, z, -79, 60, 15, 15);
  const ridge = 1 - abs2(sin2(x * 0.35 + 0.08 * z + sin2(z * 0.24) * 0.87));
  y += rock2 * (0.88 + 0.23 * ridge + 0.15 * sin2(x * 0.44 + z * 0.15) + 0.081 * sin2(x * 0.73 - z * 0.38) + 0.06 * cos2(z * 0.68));
  y += 1.3 * bell(x, z, -38, -76, 4, 3);
  y -= 3.9 * bell(x, z, -32, -90, 26, 5);
  const rim = smooth3((max2(abs2(x), abs2(z + 10)) - 103) / 51);
  y += rim * (14 + 4 * sin2(x * 0.107 + z * 0.08) + 4 * cos2(z * 0.14 - x * 0.074) + 2 * ripple + 8 * abs2(sin2(x * 0.08 + z * 0.1)));
  y = max2(0.5, y);
  for (const [a, b, r, h] of clearings) y += (h - y) * smooth3((r + 4 - hypot2(x - a, z - b)) / 5);
  const beach = 0.42 + 0.1 * ripple;
  y = bank < 0 ? max2(-1.3, bank * 0.83) : beach * smooth3(bank / 1.1) + (y - beach) * smooth3((bank - 0.5) / 7);
  return orig + (y - orig) * smooth3(d / 7);
}
function cell(low, high, below) {
  while (high - low > 1) {
    const mid = Math.floor((high + low) * 0.5);
    if (below(mid)) low = mid;
    else high = mid;
  }
  return low;
}
function surface(x, z) {
  const j = cell(firstJ, lastJ, (k) => Z(k) >= z), a = Z(j), b = Z(j + 1), t = (z - a) / (b - a);
  const midA = river(a), midB = river(b), off = x - midA - (midB - midA) * t;
  const i = cell(firstI, lastI, (k) => X(k) <= off), l = X(i), r = X(i + 1), u = (off - l) / (r - l);
  const y1 = terrainHeight(midA + r, a), y2 = terrainHeight(midB + l, b);
  return t + u <= 1 ? terrainHeight(midA + l, a) * (1 - u - t) + y1 * u + y2 * t : terrainHeight(midB + r, b) * (u + t - 1) + y1 * (1 - t) + y2 * (1 - u);
}
function createOuterWorld(scene, materials, look, inner) {
  const source = inner.geometry.attributes, basins = { positions: [], uv: [], indices: [] };
  const tiles = [];
  const town = clusterScenery(scene);
  const strips = [], positions = inner.geometry.attributes.position, pt = new T6.Vector3();
  for (let j = 0; j < NZ; j += 10) {
    const end = min2(j + 10, NZ), box2 = new T6.Box3();
    for (let i = j * (NX + 1); i < (end + 1) * (NX + 1); i++) box2.expandByPoint(pt.fromBufferAttribute(positions, i));
    box2.max.y += 0.42;
    strips.push({ box: box2, first: j * NX * 6, last: end * NX * 6 });
  }
  const flora = woodland(scene, materials, { shore, trail, border, clearings, height: surface });
  function vertex(i, j) {
    const ci = max2(0, min2(NX, i)), cj = max2(0, min2(NZ, j)), k = cj * (NX + 1) + ci;
    const get = (a) => source[a];
    if (core(i, j)) return ["position", "uv", "color", "drift", "normal"].map((a) => Array.from(get(a).array.subarray(k * get(a).itemSize, (k + 1) * get(a).itemSize)));
    const z = Z(j), off = X(i), x = river(z) + off, y = terrainHeight(x, z);
    const d = border(x, z), bank = shore(x, z), fade = smooth3(d / 4.5);
    const h = 0.14;
    normal.set(terrainHeight(x - h, z) - terrainHeight(x + h, z), 2 * h, terrainHeight(x, z - h) - terrainHeight(x, z + h)).normalize();
    const patch = 0.51 + 0.19 * sin2(x * 0.22 + z * 0.37) + 0.15 * sin2(z * 0.53 - x * 0.14) + 0.13 * cos2(z * 0.095 + x * 0.21) + 0.045 * sin2(x * 2 + z);
    const crag = smooth3((y - 7.5) / 6 + (1 - normal.y) * 1.95);
    const path = (1 - smooth3((trail(x, z) - 0.48) / 1.16)) * smooth3(bank / 1.3);
    const contact = flora.shade(x, z) * (1 - 0.39 * bell(x, z, 19, 49, 2.4, 6) - 0.28 * bell(x, z, -36, -62, 1.9, 3) - 0.45 * bell(x, z, 61, 14, 4, 4) - 0.46 * bell(x, z, 73, 14, 4, 4));
    c.copy(shade).lerp(fern, patch).lerp(light, 0.65 * patch);
    c.lerp(stone, crag).lerp(cliff, crag * (0.24 + 0.54 * patch));
    const rim = 0.47 + 0.12 * sin2(z * 1.8 + x) + 0.15 * patch + 0.32 * normal.y;
    c.multiplyScalar(1 - crag * (1 - rim));
    c.lerp(peak, smooth3((y - 16.5 + sin2(x * 1.2) * 0.8 + patch * 3 - (1 - normal.y) * 9) / 2.8));
    c.lerp(sand, 1 - smooth3((bank - 0.32) / 1.45)).lerp(road, path);
    c.multiplyScalar(contact * (0.93 + 0.09 * patch));
    const mix = (a, b) => a + (b - a) * fade;
    const tint2 = [mix(source.color.getX(k), c.r), mix(source.color.getY(k), c.g), mix(source.color.getZ(k), c.b)];
    const snow = (0.14 + 0.16 * patch) * (1 - 0.79 * path) * smooth3((y + 0.05) / 0.55);
    return [[x, y, z], [x * 0.56, z * 0.56], tint2, [mix(source.drift.getX(k), snow), mix(source.drift.getY(k), (1 - 0.72 * path) * contact)], normal.toArray()];
  }
  for (let a = 1; a < XS.length; a++) for (let b = 1; b < ZS.length; b++) {
    let waterIndex = function(k) {
      if (wet.has(k)) return wet.get(k);
      const x = attrs[0][3 * k], z = attrs[0][3 * k + 2], id = basins.positions.length / 3;
      basins.positions.push(x, -z, 0);
      basins.uv.push(0.5 + 0.5 * min2(1, max2(0, 1 + shore(x, z) / 3.2)), 0);
      wet.set(k, id);
      return id;
    };
    const i0 = XS[a - 1], i1 = XS[a], j0 = ZS[b - 1], j1 = ZS[b];
    if (core(i0, j0) && core(i1, j1)) continue;
    const w = i1 - i0 + 1, rows = j1 - j0 + 1, attrs = [[], [], [], [], []], idx = [];
    const wet = /* @__PURE__ */ new Map();
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const v = vertex(i, j);
      for (let n = 0; n < 5; n++) attrs[n].push(...v[n]);
    }
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < w - 1; i++) {
      const k = j * w + i, quad = [k, k + 1, k + w, k + 1, k + w + 1, k + w];
      idx.push(...quad);
      if (quad.some((n) => attrs[0][n * 3 + 1] < 0.14)) for (const n of quad) basins.indices.push(waterIndex(n));
    }
    const geo = new T6.BufferGeometry();
    ["position", "uv", "color", "drift", "normal"].forEach((name, n) => geo.setAttribute(name, new T6.Float32BufferAttribute(attrs[n], n === 1 || n === 3 ? 2 : 3)));
    geo.setIndex(idx);
    geo.computeBoundingBox();
    geo.boundingBox.max.y += 0.42;
    geo.computeBoundingSphere();
    geo.boundingSphere.radius += 0.42;
    const mesh = new T6.Mesh(geo, materials.terrain);
    mesh.layers.set(1);
    mesh.layers.enable(2);
    scene.add(mesh);
    tiles.push(mesh);
  }
  const details = landmarks(scene, materials, { shore, trail, height: surface });
  const vp = new T6.Matrix4(), frustum = new T6.Frustum();
  const update = (s, camera, now, refreshShadows) => {
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    town(frustum, camera.position, !refreshShadows);
    let start = inner.geometry.index.count, end = 0;
    for (const strip of strips) if (frustum.intersectsBox(strip.box)) {
      start = min2(start, strip.first);
      end = max2(end, strip.last);
    }
    inner.visible = end > start;
    inner.geometry.setDrawRange(start, max2(0, end - start));
    for (const t of tiles) t.visible = frustum.intersectsBox(t.geometry.boundingBox);
    details(frustum, camera.position);
    return flora.update(s, camera, now);
  };
  update.basins = basins;
  update.tiles = tiles;
  return update;
}
function clusterScenery(scene) {
  const groups = [], m = new T6.Matrix4(), bounds = new T6.Box3();
  for (const node of [...scene.children]) {
    if (!node.isInstancedMesh || node.count < 120 || !node.instanceColor) continue;
    const cells = /* @__PURE__ */ new Map(), mask = node.layers.mask;
    node.geometry.computeBoundingBox();
    for (let i = 0; i < node.count; i++) {
      node.getMatrixAt(i, m);
      const key = Math.floor(m.elements[12] / 8) * 100 + Math.floor(m.elements[14] / 8);
      let c2 = cells.get(key);
      if (!c2) cells.set(key, c2 = { box: new T6.Box3(), ids: [], on: false });
      c2.box.union(bounds.copy(node.geometry.boundingBox).applyMatrix4(m));
      c2.ids.push(i);
    }
    for (const c2 of cells.values()) c2.box.expandByScalar(0.7);
    const proxy = new T6.InstancedMesh(node.geometry, node.material, node.count);
    proxy.setColorAt(0, new T6.Color());
    proxy.instanceMatrix.setUsage(T6.DynamicDrawUsage);
    proxy.instanceColor.setUsage(T6.DynamicDrawUsage);
    proxy.layers.set(1);
    proxy.receiveShadow = node.receiveShadow;
    proxy.frustumCulled = false;
    proxy.visible = false;
    scene.add(proxy);
    const small = [shapes.tuft, shapes.bud, shapes.spray].includes(node.geometry);
    groups.push({ node, mask, proxy, small, cells: [...cells.values()], version: -1, tint: -1 });
  }
  return (frustum, eye, clip) => {
    for (const g of groups) {
      const { node, mask, proxy, cells } = g;
      node.layers.mask = clip ? (mask & 1) << 3 : mask;
      proxy.visible = false;
      if (!clip || !node.visible) continue;
      let dirty = g.version !== node.instanceMatrix.version || g.tint !== node.instanceColor.version;
      for (const cell2 of cells) {
        const on = frustum.intersectsBox(cell2.box) && (!g.small || cell2.box.distanceToPoint(eye) < 51);
        if (cell2.on !== on) {
          cell2.on = on;
          dirty = true;
        }
      }
      if (dirty) {
        g.version = node.instanceMatrix.version;
        g.tint = node.instanceColor.version;
        let n = 0;
        for (const cell2 of cells) if (cell2.on) for (const i of cell2.ids) {
          proxy.instanceMatrix.copyAt(n, node.instanceMatrix, i);
          proxy.instanceColor.copyAt(n, node.instanceColor, i);
          n++;
        }
        proxy.count = n;
        if (n) for (const attr of [proxy.instanceMatrix, proxy.instanceColor]) {
          attr.clearUpdateRanges();
          attr.addUpdateRange(0, n * attr.itemSize);
          attr.needsUpdate = true;
        }
      }
      proxy.visible = proxy.count > 0;
    }
  };
}
var smooth3, sin2, cos2, hypot2, min2, max2, abs2, exp, bell, clearings, paths, lines, extend, X, Z, XS, ZS, firstI, lastI, firstJ, lastJ, normal, c, colors, shade, light, fern, sand, cliff, stone, peak, road;
var init_wilds = __esm({
  "foundation/wilds.js"() {
    init_land();
    init_world_003_grid();
    init_geometry();
    init_woodland();
    init_landmarks();
    smooth3 = (x) => {
      x = Math.max(0, Math.min(1, x));
      return x * x * (3 - 2 * x);
    };
    ({ sin: sin2, cos: cos2, hypot: hypot2, min: min2, max: max2, abs: abs2, exp } = Math);
    bell = (x, z, a, b, w, h) => exp(-(((x - a) / w) ** 2 + ((z - b) / h) ** 2));
    clearings = [[-26, 54, 8.5, 2.1], [38, -62, 8, 3.3], [81, -10, 9, 3.2]];
    paths = [
      [[-13, 26], [-15, 33], [-23, 39], [-26, 48], [-26, 54], [-34, 60], [-53, 61], [-68, 51], [-76, 25]],
      [[12, 26], [14, 34], [19, 41], [19, 49], [18, 57], [29, 65], [48, 61], [60, 47], [64, 29], [67, 14], [76, 3], [81, -10], [78, -32], [66, -46], [39, -62]],
      [[-15, -49], [-16, -54], [-26, -57], [-38, -57], [-49, -62], [-57, -73], [-57, -86], [-50, -97]],
      [[14, -49], [17, -55], [30, -60], [38, -62], [49, -55], [55, -53]],
      [[-69, -24], [-72, -11], [-76, 5], [-69, 26], [-59, 43], [-53, 61]]
    ];
    lines = [];
    for (const trail2 of paths) for (let i = 1; i < trail2.length; i++) {
      const [x, z] = trail2[i - 1], [a, b] = trail2[i], u = a - x, v = b - z;
      lines.push([x, z, u, v, 1 / (u * u + v * v), min2(a, x) - 5, max2(a, x) + 5, min2(b, z) - 5, max2(b, z) + 5]);
    }
    extend = (t) => t <= 48 ? t * 1.25 : 60 + 2.4 * (t - 48) + 0.43 * (t - 48) ** 2 + 1.23 * max2(t - 56, 0) ** 2;
    X = (i) => i < 0 ? -56 - extend(-i) : i > NX ? 56 + extend(i - NX) : offsetAt(i);
    Z = (j) => j < 0 ? 26 + extend(-j) : j > NZ ? -49 - extend(j - NZ) : zAt(j);
    XS = [-69, -56, -48, -24, 0, 32, 64, 96, 128, 152, 176, 184, 197];
    ZS = [-69, -56, -48, -24, 0, 36, 72, 108, 142, 166, 190, 198, 211];
    firstI = XS[0];
    lastI = XS[XS.length - 1];
    firstJ = ZS[0];
    lastJ = ZS[ZS.length - 1];
    normal = new T6.Vector3();
    c = new T6.Color();
    colors = ["#629549", "#acc554", "#88b74c", "#e4c487", "#b5a68e", "#877e87", "#dae3ee", "#d4aa70"].map((v) => new T6.Color(v));
    [shade, light, fern, sand, cliff, stone, peak, road] = colors;
  }
});

// foundation/seasons.js
function readCalendar(day, fraction = 0, daysPerSeason = 90) {
  const phase = (Math.max(1, day) - 1 + fraction) / daysPerSeason % 4;
  const index = Math.floor(phase);
  const age = phase - index;
  const blend = smooth4((age - 0.67) / 0.33);
  const weights = [0, 0, 0, 0];
  weights[index] = 1 - blend;
  weights[(index + 1) % 4] = blend;
  return { index, age, weights };
}
var seasons, names, clamp2, smooth4, SeasonEngine;
var init_seasons = __esm({
  "foundation/seasons.js"() {
    seasons = ["spring", "summer", "autumn", "winter"];
    names = ["\u0412\u0435\u0441\u043D\u0430", "\u041B\u0435\u0442\u043E", "\u041E\u0441\u0435\u043D\u044C", "\u0417\u0438\u043C\u0430"];
    clamp2 = (x) => Math.max(0, Math.min(1, x));
    smooth4 = (x) => clamp2(x) ** 2 * (3 - 2 * clamp2(x));
    SeasonEngine = class {
      constructor({ daysPerSeason = 90, duration = 3200, mode = "auto" } = {}) {
        this.daysPerSeason = daysPerSeason;
        this.duration = duration;
        this.mode = seasons.includes(mode) ? mode : "auto";
        this.weights = null;
        this.start = null;
        this.previousDate = null;
        this.progress = 1;
      }
      select(mode) {
        if (mode === this.mode || mode !== "auto" && !seasons.includes(mode)) return;
        this.mode = mode;
        this.start = null;
      }
      update({ day, dayFraction = 0 }, now) {
        const { index, age, weights } = readCalendar(day, dayFraction, this.daysPerSeason);
        const selected = seasons.indexOf(this.mode);
        if (selected >= 0) weights.forEach((_, i) => weights[i] = Number(i === selected));
        if (!this.weights) this.weights = weights.slice();
        const date = day + dayFraction;
        if (this.mode === "auto" && this.previousDate !== null && Math.abs(date - this.previousDate) > 1.5) this.start = null;
        this.previousDate = date;
        if (!this.start) {
          this.start = { at: now, weights: this.weights.slice() };
          if (this.start.weights.every((v, i) => v === weights[i])) this.start.at -= this.duration;
        }
        this.progress = clamp2((now - this.start.at) / this.duration);
        const amount = smooth4(this.progress);
        for (let i = 0; i < 4; i++) this.weights[i] = this.start.weights[i] * (1 - amount) + weights[i] * amount;
        const [spring, summer2, autumn, winter] = this.weights;
        const morning = 0.5 + 0.5 * Math.cos((dayFraction - 0.045) * Math.PI * 2);
        return {
          index: selected < 0 ? index : selected,
          age,
          mode: this.mode,
          weights: this.weights,
          spring,
          summer: summer2,
          autumn,
          winter,
          morning,
          progress: this.progress,
          snow: smooth4((winter - 0.08) / 0.88),
          ice: smooth4((winter - 0.24) / 0.76),
          bare: smooth4((winter - 0.04) / 0.72),
          glow: 0.07 + 0.65 * autumn + 1.6 * winter,
          mist: autumn * (0.3 + 0.7 * morning ** 6)
        };
      }
    };
  }
});

// foundation/seasonal-art.js
import * as T7 from "./vendor/three.module.min.js";
function blendColor(target, palette4, weights) {
  target.setRGB(0, 0, 0);
  for (let i = 0; i < 4; i++) target.add(scratch2.copy(palette4[i]).multiplyScalar(weights[i]));
}
var palette, colors2, scratch2;
var init_seasonal_art = __esm({
  "foundation/seasonal-art.js"() {
    init_seasons();
    palette = (...values) => values.map((v) => new T7.Color(v));
    colors2 = {
      zenith: palette("#ffefeb", "#fff6da", "#ffc389", "#8772b6"),
      sky: palette("#fff0ed", "#fff7dc", "#ffd3ab", "#a8beff"),
      bounce: palette("#bad6be", "#cfcc9d", "#c18875", "#7975c9"),
      sunlight: palette("#fff1db", "#ffe7bd", "#ffb467", "#b3ccff"),
      fog: palette("#d1dfed", "#afcfd1", "#e6b694", "#879acd"),
      channel: palette("#469ea6", "#078ead", "#518886", "#285782"),
      shoal: palette("#89d8ce", "#62dac8", "#a6b289", "#7089bb")
    };
    scratch2 = new T7.Color();
  }
});

// foundation/cover.js
import * as T8 from "./vendor/three.module.min.js";
function bindCover(materials) {
  const layers = [];
  const snow = new T8.MeshLambertMaterial({ color: 16777215, side: T8.DoubleSide });
  const plain = new T8.MeshLambertMaterial({ side: T8.DoubleSide });
  const amount = { value: 0 };
  Object.assign(materials, {
    drift: snow,
    bough: snow,
    evergreenSnow: snow,
    blanket: snow,
    annual: plain,
    grain: plain,
    blossom: plain,
    sprig: plain,
    litter: plain,
    fir: materials.spray
  });
  const matrix = new T8.Matrix4(), color = new T8.Color();
  let stamp = "", dirty = true;
  materials.registerSeason = (mesh, role) => {
    if (!snowRoles.has(role) && !growthRoles.has(role)) return;
    if (role === "blanket") {
      mesh.material.onBeforeCompile = (shader) => {
        shader.uniforms.accumulation = amount;
        shader.vertexShader = "uniform float accumulation; varying vec3 roofPoint;\n" + shader.vertexShader.replace(
          "#include <begin_vertex>",
          "vec3 transformed=position; roofPoint=position; transformed.y+=uv.y*accumulation-.003;"
        );
        shader.fragmentShader = "uniform float accumulation; varying vec3 roofPoint;\n" + shader.fragmentShader.replace("#include <clipping_planes_fragment>", `
          #include <clipping_planes_fragment>
          vec2 p=roofPoint.xz*4.3;
          float patchHeight=.5+.24*sin(p.x+.85*sin(p.y))+.18*cos(p.y*1.6)+.075*sin(4.0*p.x+3.0*p.y);
          if(accumulation<.02+patchHeight*.54)discard;
        `);
      };
      mesh.castShadow = false;
      layers.push({ mesh, role });
      dirty = true;
      return;
    }
    const rest = mesh.instanceMatrix.array.slice();
    const kinds = new Uint8Array(mesh.count);
    if (role === "leaf" || role === "sprig") {
      for (let i = 0; i < mesh.count; i++) {
        mesh.getColorAt(i, color);
        kinds[i] = treeIndices.get(color.getHex()) ?? 0;
      }
    }
    mesh.instanceMatrix.setUsage(T8.DynamicDrawUsage);
    mesh.computeBoundingSphere();
    mesh.boundingSphere.radius += 0.35;
    if (["annual", "litter", "blossom", "sprig"].includes(role)) mesh.layers.set(1);
    mesh.castShadow = role === "leaf" || role === "fir" || role === "bough";
    layers.push({ mesh, role, rest, kinds });
    dirty = true;
  };
  const tones = treeColors.map(() => new T8.Color());
  const wheat = new T8.Color(), fir2 = new T8.Color();
  return (s) => {
    amount.value = s.snow;
    const key = s.weights.map((v) => Math.round(v * 100)).join(",");
    if (!dirty && key === stamp) return;
    stamp = key;
    dirty = false;
    treeColors.forEach((cols, i) => blendColor(tones[i], cols, s.weights));
    blendColor(wheat, grain, s.weights);
    blendColor(fir2, needle, s.weights);
    for (const { mesh, role, rest, kinds } of layers) {
      let size = 1;
      switch (role) {
        case "drift":
        case "bough":
        case "evergreenSnow":
        case "blanket":
          size = s.snow;
          break;
        case "blossom":
          size = s.spring;
          break;
        case "annual":
          size = 1 - 0.76 * s.autumn - s.winter;
          break;
        case "grain":
          size = 0.61 * s.spring + s.summer + 0.63 * s.autumn;
          break;
        case "litter":
          size = s.autumn;
          break;
        case "sprig":
        case "leaf":
          size = 1 - s.bare;
          break;
      }
      mesh.visible = size > 0.018;
      if (!mesh.visible || role === "blanket") continue;
      for (let i = 0; i < mesh.count; i++) {
        const j = i * 16;
        matrix.fromArray(rest, j);
        const m = matrix.elements;
        let scale = size;
        if (role === "leaf") {
          const seed = Math.abs(Math.sin(rest[j + 12] * 27 + rest[j + 14] * 13));
          scale = (1 - 0.1 * s.autumn) * (1 - Math.min(1, s.bare * (0.94 + 0.49 * seed)));
          if (scale < 0.025) scale = 1e-3;
          mesh.setColorAt(i, tones[kinds[i]]);
        } else if (role === "sprig") mesh.setColorAt(i, tones[kinds[i]]);
        else if (role === "grain") mesh.setColorAt(i, wheat);
        else if (role === "fir") mesh.setColorAt(i, fir2);
        if (role === "drift" || role === "evergreenSnow") {
          m[1] *= size;
          m[5] *= size;
          m[9] *= size;
          const width = Math.min(1, size * 2.6);
          m[0] *= width;
          m[2] *= width;
          m[8] *= width;
          m[10] *= width;
        } else {
          for (const k of basis) m[k] *= scale;
          if (role === "annual" || role === "grain") m[13] -= 0.19 * (1 - size);
        }
        mesh.setMatrixAt(i, matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (["leaf", "sprig", "grain", "fir"].includes(role)) mesh.instanceColor.needsUpdate = true;
    }
  };
}
function roofSnow(k, x, z, y, sign, cut) {
  const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
  for (let n = 0; n < cut.length - 1; n++) {
    const a = cut[n], b = cut[n + 1], A = sign * x * a, B = sign * x * b;
    const ha = 0.19 + 0.042 * (1 - a), hb = 0.19 + 0.042 * (1 - b);
    const panel = [[A, y(a), -z], [A, y(a), z], [B, y(b), z], [B, y(b), -z]];
    k.face(panel, "blanket", "#f5f8ff", [[0, ha], [1, ha], [1, hb], [0, hb]]);
    for (const edge of [-z, z]) {
      const p2 = [A, y(a), edge], q3 = [B, y(b), edge];
      k.face([p2, q3, [q3[0], q3[1] + 2e-3, q3[2]], [p2[0], p2[1] + 2e-3, p2[2]]], "blanket", "#bccfef", [[0, 0], [1, 0], [1, hb], [0, ha]]);
    }
  }
  const end = sign * x;
  const p = [end, y(1), -z], q2 = [end, y(1), z];
  k.face([p, q2, [q2[0], q2[1] + 2e-3, q2[2]], [p[0], p[1] + 2e-3, p[2]]], "blanket", "#c4d6ef", uv.map(([u, v]) => [u, v * 0.19]));
  for (let i = 0; i <= Math.ceil(z * 4); i++) {
    const f = i / Math.ceil(z * 4);
    k.snow(end, y(1) + 0.026, z * (f * 2 - 1), 0.19, 0.18 + 0.07 * Math.sin(12 * f + sign), 0.37);
  }
  for (const edge of [-z, z]) for (let i = 0; i <= 19; i++) {
    const f = i / 19;
    k.snow(end * f, y(f) + 0.047, edge, 0.192, 0.208 + 0.036 * Math.sin(24 * f + sign), 0.127);
  }
}
var palette2, bloom, foliage, blaze, branches, treeColors, treeIndices, grain, needle, basis, snowRoles, growthRoles;
var init_cover = __esm({
  "foundation/cover.js"() {
    init_paint();
    init_seasonal_art();
    palette2 = (colors4) => colors4.map((v) => new T8.Color(v));
    bloom = ["#ff96b4", "#fff4e8", "#aad567", "#ffb3c6", "#edf8de"];
    foliage = ["#58943b", "#94be3d", "#81ae41", "#439657", "#9fbd39"];
    blaze = ["#c83b22", "#ffaf20", "#ec6520", "#b8312a", "#fb8b1c"];
    branches = ["#766174", "#8c8897", "#857680", "#6e6777", "#858397"];
    treeColors = summer.canopy.map((_, i) => palette2([bloom[i], foliage[i], blaze[i], branches[i]]));
    treeIndices = new Map(summer.canopy.map((v, i) => [new T8.Color(v).getHex(), i]));
    grain = palette2(["#96c056", "#ffca49", "#c68b38", "#a7abc4"]);
    needle = palette2(["#5e986b", "#417f57", "#5a7758", "#a6c4df"]);
    basis = [0, 1, 2, 4, 5, 6, 8, 9, 10];
    snowRoles = /* @__PURE__ */ new Set(["drift", "bough", "evergreenSnow", "blanket"]);
    growthRoles = /* @__PURE__ */ new Set(["leaf", "blossom", "sprig", "annual", "grain", "fir", "litter"]);
  }
});

// foundation/buildings.js
import * as T9 from "./vendor/three.module.min.js";
function kit(batch, frame) {
  return {
    box: (x, y, z, w, h, d, c2, mat = "solid", rot) => batch.put("box", mat, c2, x, y, z, w, h, d, rot, frame),
    rod: (a, b, w, d, c2 = beam, round = false) => batch.beam(a, b, w, d, c2, frame, round),
    disk: (x, y, z, rx, depth, rz, c2, rot) => batch.put("log", "solid", c2, x, y, z, rx, depth, rz, rot, frame),
    face: (pts, mat, c2, uv = quadUV) => batch.face(pts, uv, mat, c2, frame),
    glow: (x, y, z, size) => batch.mat.lightAt(batch.parent, frame, x, y, z, size),
    snow: (x, y, z, sx, sy, sz) => batch.put("crown", "drift", "#f4f8ff", x, y, z, sx, sy, sz, null, frame),
    blob: (x, y, z, sx, sy, sz, c2) => batch.put("rock", "solid", c2, x, y, z, sx, sy, sz, null, frame)
  };
}
function roof(k, w, d, eave, rise, tint2, material = "roof") {
  const x = w / 2 + 0.24, z = d / 2 + 0.25;
  for (const sign of [-1, 1]) {
    const cut = [0, 0.18, 0.64, 1];
    const y = (u) => eave + rise * (1 - u) ** 1.24;
    roofSnow(k, x, z, y, sign, cut);
    for (let i = 0; i < cut.length - 1; i++) {
      const a = cut[i], b = cut[i + 1];
      k.face(
        [[sign * x * a, y(a), -z], [sign * x * a, y(a), z], [sign * x * b, y(b), z], [sign * x * b, y(b), -z]],
        material,
        tint2,
        [[0, 1 - a], [d / 3.5, 1 - a], [d / 3.5, 1 - b], [0, 1 - b]]
      );
      for (const end of [-z, z]) k.rod([sign * x * a, y(a) - 0.035, end], [sign * x * b, y(b) - 0.035, end], 0.105, 0.12, dark);
    }
    k.box(sign * x, eave - 0.07, 0, 0.115, 0.15, 2 * z + 0.12, beam);
  }
  k.rod([0, eave + rise + 0.035, -z - 0.06], [0, eave + rise + 0.035, z + 0.06], 0.105, 0.105, "#9b5039", true);
}
function windowBox(k, x, y, z, w, h, shutter, flowers = true) {
  k.glow(x, y, z + 0.23, w * 2.9);
  k.box(x, y, z, w + 0.14, h + 0.14, 0.12, dark);
  k.box(x, y, z + 0.077, w - 0.09, h - 0.1, 0.055, "#e7b66c", "pane");
  k.box(x, y, z + 0.12, 0.052, h, 0.05, beam);
  k.box(x, y + 0.05, z + 0.12, w, 0.054, 0.05, beam);
  for (const side of [-1, 1]) {
    k.box(x + side * (w * 0.69), y, z + 0.035, w * 0.28, h * 0.94, 0.08, shutter);
    for (let j = 0; j < 4; j++) k.box(x + side * (w * 0.69), y + h * (j / 4 - 0.42), z + 0.082, w * 0.27, 0.035, 0.035, j === 0 ? "#9ca184" : "#638479");
  }
  k.box(x, y - h * 0.55, z + 0.12, w + 0.27, 0.12, 0.25, trim);
  k.snow(x, y - h * 0.41, z + 0.2, w * 0.68, 0.17, 0.22);
  if (flowers) {
    k.box(x, y - h * 0.62, z + 0.18, w * 0.93, 0.17, 0.22, "#946145");
    for (let n = 0; n < 6; n++) {
      const px = x + (n - 2.5) * w / 6.5;
      k.blob(px, y - h * 0.48, z + 0.23, 0.105, 0.095, 0.105, "#5d883e");
      k.blob(px, y - h * 0.41 + 0.035 * Math.sin(n * 5), z + 0.25, 0.065, 0.067, 0.067, n % 3 ? "#d97575" : "#f3c469");
    }
  }
}
function cottage(batch, data, i) {
  const [x, z, w, h, d, ang, tint2, shutter] = data;
  const frame = localFrame(x, ground(x, z) - 0.06, z, ang), k = kit(batch, frame);
  const a = w / 2, b = d / 2, rise = w * (i === 0 ? 0.68 : 0.71), front = b + 0.045;
  k.box(0, 0.35, 0, w + 0.12, 0.94, d + 0.13, "#fff6df", "stone");
  k.box(0, (h + 0.55) / 2, 0, w, h - 0.55, d, i === 2 ? "#b7d0bc" : i === 1 ? "#e7ccaa" : i % 3 === 0 ? "#ffe9c9" : "#fff4d7", "wall");
  for (const zz of [b, -b]) {
    for (const sign of [-1, 1]) {
      const curve = [[0, h + rise - 0.045], [a * 0.4, h + rise * 0.55], [a * 0.72, h + rise * 0.25], [a, h + 0.04]];
      for (let n = 0; n < 3; n++) {
        const [u, uy] = curve[n], [v, vy] = curve[n + 1];
        k.face([[sign * u, h - 0.02, zz], [sign * v, h - 0.02, zz], [sign * v, vy, zz], [sign * u, uy, zz]], "wall", "#f3d9b2");
      }
    }
    for (const xx of [-a, 0, a]) k.box(xx, h * 0.55, zz, 0.14, h * 0.9, 0.14, beam);
    k.box(0, h, zz, w + 0.14, 0.17, 0.16, dark);
    k.box(0, h * 0.53, zz, w + 0.08, 0.14, 0.16, beam);
    k.rod([-a, h + 0.04, zz], [0, h + rise - 0.12, zz], 0.12, 0.14, beam);
    k.rod([0, h + rise - 0.12, zz], [a, h + 0.04, zz], 0.12, 0.14, beam);
    k.box(0, h + rise * 0.44, zz, 0.13, rise * 0.89, 0.14, beam);
    for (const sign of [-1, 1]) {
      k.rod([sign * a * 0.92, h + 0.09, zz], [sign * a * 0.39, h + rise * 0.5, zz], 0.105, 0.13, beam);
      k.rod([sign * a * 0.94, h * 0.57, zz], [sign * a * 0.63, h * 0.93, zz], 0.09, 0.13, trim);
    }
  }
  for (const sign of [-1, 1]) {
    const xx = sign * (a + 0.01);
    k.box(xx, h * 0.53, 0, 0.16, 0.15, d + 0.12, beam);
    k.box(xx, h, 0, 0.17, 0.18, d + 0.15, dark);
    for (const zz of [-b, 0, b]) k.box(xx, h * 0.55, zz, 0.15, h * 0.92, 0.14, beam);
    for (const zz of [-b * 0.52, b * 0.55]) {
      k.box(xx, h * 0.74, zz, 0.15, h * 0.28, d * 0.23, dark);
      k.glow(xx + sign * 0.18, h * 0.74, zz, d * 0.57);
      k.box(xx + sign * 0.09, h * 0.74, zz, 0.06, h * 0.21, d * 0.18, "#cfb575", "pane");
      k.box(xx + sign * 0.13, h * 0.74, zz, 0.06, h * 0.24, 0.06, beam);
    }
  }
  roof(k, w, d, h + 0.06, rise, tint2, i === 2 || i === 5 ? "coolRoof" : "roof");
  windowBox(k, -w * 0.245, h * 0.76, front, w * 0.19, h * 0.31, shutter);
  windowBox(k, w * 0.25, h * 0.76, front, w * 0.19, h * 0.31, shutter);
  const doorX = w * 0.13;
  k.box(doorX, 0.75, front, 0.73, 1.5, 0.15, dark);
  k.box(doorX, 0.7, front + 0.1, 0.56, 1.32, 0.11, shutter);
  for (let n = -1; n <= 1; n++) k.box(doorX + n * 0.15, 0.7, front + 0.165, 0.019, 1.28, 0.01, beam);
  k.blob(doorX + 0.19, 0.7, front + 0.19, 0.045, 0.045, 0.045, ochre);
  k.box(doorX, 0.09, front + 0.27, 0.86, 0.18, 0.56, "#ac9c83");
  k.box(doorX, 0.035, front + 0.56, 1, 0.1, 0.38, "#b9a98c");
  for (const sign of [-1, 1]) {
    k.rod([sign * a * 0.78, h + 0.09, front + 0.025], [sign * a * 0.39, h + rise * 0.45, front + 0.025], 0.105, 0.1, beam);
    k.box(sign * a * 0.62, h * 0.3, front + 8e-3, 0.12, h * 0.47, 0.11, beam);
  }
  const ry = h + rise * 0.44;
  k.disk(0, ry, front + 0.02, w * 0.119, 0.12, w * 0.119, dark, [Math.PI / 2, 0, 0]);
  batch.put("log", "pane", "#ecb971", 0, ry, front + 0.1, w * 0.084, 0.05, w * 0.084, [Math.PI / 2, 0, 0], frame);
  k.glow(0, ry, front + 0.19, w * 0.45);
  k.box(0, ry, front + 0.135, 0.05, w * 0.15, 0.03, beam);
  k.box(0, ry, front + 0.135, w * 0.15, 0.05, 0.03, beam);
  const cy = h + rise * 0.65;
  k.box(-a * 0.57, cy, -b * 0.52, 0.48, rise * 0.93, 0.49, "#faf0da", "stone");
  k.box(-a * 0.57, cy + rise * 0.465, -b * 0.52, 0.59, 0.17, 0.6, "#a06c54");
  k.snow(-a * 0.57, cy + rise * 0.465 + 0.1, -b * 0.52, 0.42, 0.14, 0.41);
  if (i === 0) {
    for (let n = 0; n < 8; n++) {
      const xl = -a - 0.2 + n * 0.32, xr = xl + 0.32;
      k.snow(xl + 0.16, 1.84, front + 0.7, 0.33, 0.15, 0.54);
      const c2 = n % 2 ? "#e6d5aa" : "#658f81";
      k.face([[xl, 2, front], [xr, 2, front], [xr, 1.78, front + 0.47], [xl, 1.78, front + 0.47]], "flag", c2);
      k.face([[xl, 1.78, front + 0.47], [xr, 1.78, front + 0.47], [xr, 1.73, front + 1.05], [xl, 1.73, front + 1.05]], "flag", c2);
      k.face([[xl, 1.74, front + 1.05], [xr, 1.74, front + 1.05], [xr - 0.035, 1.53, front + 1.06], [xl + 0.035, 1.53, front + 1.06]], "flag", c2);
    }
    for (const xx of [-a - 0.18, -a + 2.32]) k.rod([xx, 0, front + 1.03], [xx, 1.77, front + 1.03], 0.07, 0.07, beam);
    k.box(-a + 0.95, 0.46, front + 0.64, 1.7, 0.83, 0.49, beam);
    for (let n = 0; n < 12; n++) k.blob(-a + 0.21 + n % 6 * 0.25, 0.95, front + 0.57 + Math.floor(n / 6) * 0.17, 0.145, 0.12, 0.14, n % 3 ? "#de9a44" : "#b95342");
  }
  return frame;
}
function millYard(batch) {
  const [x, z, w, h, d, yaw] = homes[0], frame = localFrame(x, ground(x, z) - 0.06, z, yaw), k = kit(batch, frame);
  function barrel(x2, z2, scale) {
    const rings = [[0, 0.22], [0.09, 0.255], [0.34, 0.285], [0.57, 0.26], [0.65, 0.225]];
    for (let n = 0; n < 12; n++) {
      const a = n * Math.PI / 6, b = (n + 1) * Math.PI / 6;
      for (let j = 0; j < 4; j++) {
        const [ha, ra] = rings[j], [hb, rb] = rings[j + 1];
        const pt = (a2, r, h2) => [x2 + Math.cos(a2) * r * scale, h2 * scale, z2 + Math.sin(a2) * r * scale];
        k.face([pt(a, ra, ha), pt(b, ra, ha), pt(b, rb, hb), pt(a, rb, hb)], "flag", ["#a76d44", "#bd8953", "#aa774b"][n % 3]);
      }
    }
    for (const [yy, r] of [[0.12, 0.265], [0.52, 0.278]]) k.disk(x2, yy * scale, z2, r * scale, 0.049 * scale, r * scale, "#697470");
    k.disk(x2, 0.65 * scale, z2, 0.228 * scale, 0.03, 0.228 * scale, "#ca9663");
  }
  barrel(1.47, 2.1, 1.12);
  barrel(1.89, 2.5, 0.9);
  k.rod([1.66, 2.81, 1.65], [1.66, 2.81, 2.49], 0.105, 0.105, dark);
  k.rod([1.66, 2.45, 1.65], [1.66, 2.8, 2.1], 0.078, 0.078, trim);
  k.rod([1.66, 2.78, 2.38], [1.66, 2.39, 2.38], 0.035, 0.035, "#59564d");
  k.disk(1.66, 2.12, 2.38, 0.33, 0.13, 0.33, beam, [Math.PI / 2, 0, 0]);
  k.disk(1.66, 2.12, 2.46, 0.275, 0.035, 0.275, "#668b7e", [Math.PI / 2, 0, 0]);
  for (let n = 0; n < 8; n++) {
    const a = n * Math.PI / 4;
    k.rod([1.66, 2.12, 2.49], [1.66 + Math.cos(a) * 0.21, 2.12 + Math.sin(a) * 0.21, 2.49], 0.029, 0.025, "#eec986");
  }
  const dorm = frame.clone().multiply(localFrame(1.1, h + 1.04, -0.48, Math.PI / 2));
  const dk = kit(batch, dorm);
  dk.box(0, 0.35, 0, 1.04, 0.74, 1.06, "#fae2b9", "wall");
  dk.face([[-0.52, 0.7, 0.535], [0.52, 0.7, 0.535], [0, 1.31, 0.535]], "wall", "#ebd2a7", [[0, 0], [1, 0], [0.5, 1]]);
  roof(dk, 1.16, 1.11, 0.75, 0.7, "#e3bea6");
  windowBox(dk, 0, 0.4, 0.55, 0.44, 0.47, "#69958e", false);
  const rnd = seeded(71);
  for (let j = 0; j < 35; j++) {
    const yy = 0.39 + j * 0.073, xx = -w * 0.49 + 0.11 * Math.sin(yy * 4) + 0.04 * rnd(), zz = d * 0.5 + 0.14;
    k.blob(xx, yy, zz, 0.13 + rnd() * 0.12, 0.16, 0.12, "#719448");
    if (j % 3 === 0) k.blob(xx + 0.08, yy + 0.03, zz + 0.088, 0.072, 0.077, 0.064, j % 2 ? "#e7877c" : "#ca666b");
  }
}
function mooring(batch) {
  const z = 2.1, x = river(z) + 0.1, frame = localFrame(x, 0.09, z, -0.52), k = kit(batch, frame);
  const rows = [[-1.3, 0.035, 0.4], [-0.91, 0.37, 0.27], [-0.4, 0.46, 0.24], [0.44, 0.45, 0.24], [0.96, 0.29, 0.3], [1.2, 0.03, 0.41]];
  for (let i = 0; i < rows.length - 1; i++) {
    const [z0, w0, h0] = rows[i], [z1, w1, h1] = rows[i + 1];
    k.face([[-w0 * 0.73, 0.035, z0], [w0 * 0.73, 0.035, z0], [w1 * 0.73, 0.035, z1], [-w1 * 0.73, 0.035, z1]], "flag", "#856049");
    for (const sign of [-1, 1]) {
      k.face([[sign * w0 * 0.72, 0.025, z0], [sign * w1 * 0.72, 0.025, z1], [sign * w1, h1, z1], [sign * w0, h0, z0]], "flag", i % 3 ? "#a8784f" : "#a97e56");
      k.rod([sign * w0, h0, z0], [sign * w1, h1, z1], 0.055, 0.052, "#d0a272");
    }
  }
  for (const z2 of [-0.54, 0.41]) k.box(0, 0.205, z2, 0.78, 0.075, 0.22, "#cd9c69");
  k.rod([-0.31, 0.29, -0.63], [0.39, 0.31, 0.73], 0.045, 0.05, beam);
  k.blob(0.42, 0.3, 0.8, 0.095, 0.03, 0.29, "#cca06e");
  const zz = 1.94, xx = river(zz) - halfWidth(zz) - 0.01;
  for (let n = 0; n < 7; n++) batch.put("box", "solid", n % 2 ? trim : beam, xx + n * 0.18, 0.55, zz, 0.164, 0.1, 1, null);
  for (const n of [0, 1]) batch.put("log", "solid", dark, xx + 1.03, 0.22, zz + (n - 0.5) * 0.81, 0.071, 0.98, 0.071);
}
function clockTower(batch) {
  const x = -7.2, z = -10.3, y = ground(x, z), frame = localFrame(x, y, z, 0.18), k = kit(batch, frame);
  const w = 2.15, h = 6.9;
  k.box(0, h / 2, 0, w, h, w, "#fff7e2", "stone");
  for (const yy of [0.36, 4.5, 6.45, 6.9]) k.box(0, yy, 0, w + 0.23, 0.18, w + 0.23, yy > 6 ? dark : "#c6b29a");
  for (const side of [-1, 1]) for (const zz of [-1, 1]) {
    k.box(side * 1.01, 2.2, zz * 1.01, 0.36, 4.45, 0.36, "#e3cfab", "stone");
    k.box(side * 1.01, 5.69, zz * 1.01, 0.18, 2.24, 0.18, trim);
  }
  for (let face = 0; face < 4; face++) {
    const f = frame.clone().multiply(new T9.Matrix4().makeRotationY(face * Math.PI / 2)), c2 = kit(batch, f);
    c2.box(0, 5.66, 1.09, 1.16, 1.56, 0.11, dark);
    c2.disk(0, 5.95, 1.18, 0.49, 0.09, 0.49, "#d2a65f", [Math.PI / 2, 0, 0]);
    batch.put("log", "pane", "#fae2ad", 0, 5.95, 1.24, 0.38, 0.04, 0.38, [Math.PI / 2, 0, 0], f);
    c2.glow(0, 5.95, 1.36, 2.2);
    c2.rod([0, 5.95, 1.27], [0.02, 6.22, 1.27], 0.047, 0.04, dark);
    c2.rod([0, 5.95, 1.27], [-0.19, 5.87, 1.27], 0.053, 0.04, dark);
    for (let n = 0; n < 4; n++) c2.box((n - 1.5) * 0.24, 5.15, 1.17, 0.13, 0.36, 0.07, beam);
    c2.box(0, 3.22, 1.09, 0.32, 0.88, 0.1, dark);
  }
  const rings = [[6.96, 1.53], [7.38, 0.98], [8.65, 0.43], [9.48, 0.13], [9.77, 0.02]];
  for (let j = 0; j < rings.length - 1; j++) {
    const [y0, r0] = rings[j], [y1, r1] = rings[j + 1];
    const square = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]];
    const a = square(r0), b = square(r1);
    for (let n = 0; n < 4; n++) {
      const m = (n + 1) % 4;
      k.face([[a[n][0], y0, a[n][1]], [a[m][0], y0, a[m][1]], [b[m][0], y1, b[m][1]], [b[n][0], y1, b[n][1]]], "flag", [slate, "#528d89", "#387273", "#729592"][n]);
      k.rod([a[n][0], y0, a[n][1]], [b[n][0], y1, b[n][1]], 0.045, 0.045, "#9eac8a");
    }
  }
  for (let n = 0; n < 4; n++) {
    const angle = n * Math.PI / 2;
    const cap = kit(batch, frame.clone().multiply(new T9.Matrix4().makeRotationY(angle)));
    for (let i = 0; i < 10; i++) cap.snow(-1.36 + i * 0.3, 7.035, 1.44, 0.32, 0.19, 0.28);
    cap.face([[-1.53, 6.96, 1.53], [1.53, 6.96, 1.53], [0.98, 7.38, 0.98], [-0.98, 7.38, 0.98]], "blanket", "#f3f6ff", [[0, 0.19], [1, 0.19], [1, 0.13], [0, 0.13]]);
    cap.face([[-0.98, 7.38, 0.98], [0.98, 7.38, 0.98], [0.43, 8.65, 0.43], [-0.43, 8.65, 0.43]], "blanket", "#e3edff", [[0, 0.13], [1, 0.13], [1, 0.08], [0, 0.08]]);
  }
  k.rod([0, 9.52, 0], [0, 10.43, 0], 0.075, 0.075, "#aa8048", true);
  k.blob(0, 9.79, 0, 0.16, 0.2, 0.16, "#e8b363");
  k.face([[0, 10.37, 0], [0.69, 10.2, -0.16], [0.27, 10.07, -0.1], [0, 10.01, 0]], "flag", "#c65d4a");
}
function bridge(batch, z) {
  const x = river(z), span = halfWidth(z) + 1.55, thick = 1.38;
  const k = kit(batch, localFrame(x, 0, z, -0.11));
  function ring(t, r) {
    return [Math.cos(t) * r, 0.01 + 1.43 * Math.sin(t) * (r / (span - 0.78))];
  }
  const cuts = 19;
  for (let n = 0; n < cuts; n++) {
    const t0 = n * Math.PI / cuts, t1 = (n + 1) * Math.PI / cuts;
    const a = ring(t0, span - 0.78), b = ring(t1, span - 0.78), c2 = ring(t1, span), d = ring(t0, span);
    const top = (x2) => 1.14 + 1 * Math.cos(x2 / span * Math.PI * 0.5);
    for (const side of [-1, 1]) {
      const zz = side * thick * 0.5, pt = ([x2, y]) => [x2, y, zz];
      const archPoint = ([xx, yy]) => [xx, yy, zz + side * 0.021];
      k.face([archPoint(a), archPoint(b), archPoint(c2), archPoint(d)], "flag", ["#c6b99b", "#b2a78c", "#dacbad", "#bdb19a"][n % 4]);
      k.face([pt(d), pt(c2), [c2[0], top(c2[0]), zz], [d[0], top(d[0]), zz]], "stone", "#fff2d6");
      k.rod([d[0], top(d[0]) + 0.19, zz], [c2[0], top(c2[0]) + 0.19, zz], 0.27, 0.23, "#aa9f83");
      k.snow((d[0] + c2[0]) / 2, (top(d[0]) + top(c2[0])) / 2 + 0.42, zz, Math.abs(d[0] - c2[0]) * 0.78 + 0.1, 0.14, 0.21);
      k.rod([d[0], top(d[0]) + 0.37, zz], [c2[0], top(c2[0]) + 0.37, zz], 0.105, 0.3, "#ddcba4");
    }
    k.face([[a[0], a[1], -0.69], [b[0], b[1], -0.69], [b[0], b[1], 0.69], [a[0], a[1], 0.69]], "flag", "#918573");
    k.face([[d[0], top(d[0]), -0.7], [c2[0], top(c2[0]), -0.7], [c2[0], top(c2[0]), 0.7], [d[0], top(d[0]), 0.7]], "stone", "#ead8b8");
  }
  for (const side of [-1, 1]) {
    const inner = span * side, outer = (span + 1.43) * side;
    const endY = ground(x + outer * Math.cos(-0.11), z - outer * Math.sin(-0.11)) + 0.075;
    k.face([[inner, 1.14, -0.69], [outer, endY, -0.69], [outer, endY, 0.69], [inner, 1.14, 0.69]], "stone", "#e6ceaa");
    for (const zz of [-0.69, 0.69]) k.face([[inner, 0.15, zz], [outer, endY - 0.1, zz], [outer, endY, zz], [inner, 1.14, zz]], "stone", "#e5d1b3");
  }
  for (const s of [-1, 1]) for (const zz of [-0.7, 0.7]) {
    k.box(s * span, 0.79, zz, 0.46, 1.76, 0.46, "#fff1d2", "stone");
    if (zz < 0) {
      const x2 = s * span;
      k.box(x2, 2.07, zz, 0.1, 0.84, 0.1, dark);
      k.box(x2, 2.39, zz, 0.33, 0.09, 0.33, beam);
      k.box(x2, 2.61, zz, 0.22, 0.39, 0.22, "#eca951", "pane");
      for (const side of [-0.125, 0.125]) k.box(x2 + side, 2.62, zz + 0.12, 0.03, 0.43, 0.04, dark);
      k.box(x2, 2.84, zz, 0.39, 0.11, 0.39, dark);
      k.snow(x2, 2.89, zz, 0.28, 0.118, 0.28);
      k.glow(x2, 2.61, zz + 0.18, 2.1);
    }
    k.snow(s * span, 1.79, zz, 0.42, 0.16, 0.41);
    k.box(s * span, 1.72, zz, 0.56, 0.14, 0.56, "#c5b495");
  }
}
function settlement(scene, batch, materials, live = false) {
  if (!live) homes.forEach((h2, i) => cottage(batch, h2, i));
  clockTower(batch);
  millYard(batch);
  mooring(batch);
  bridge(batch, 6.25);
  const [x, z, w, h, d, yaw] = homes[0];
  const wheelMount = new T9.Group();
  wheelMount.position.set(x, ground(x, z) - 0.06, z);
  wheelMount.rotation.y = yaw;
  scene.add(wheelMount);
  const wheel = new T9.Group();
  wheel.position.set(w / 2 + 0.48, 1.14, 0.02);
  wheelMount.add(wheel);
  const wb = new Batch(wheel, materials), wk = kit(wb, localFrame(0, 0, 0)), r = 1.59;
  wk.disk(0, 0, 0, 0.22, 1.15, 0.22, trim, [0, 0, Math.PI / 2]);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * 2 * Math.PI, b = (i + 1) / 16 * 2 * Math.PI, y = Math.cos(a) * r, z2 = Math.sin(a) * r;
    for (const xx of [-0.34, 0.34]) {
      wk.rod([xx, y, z2], [xx, Math.cos(b) * r, Math.sin(b) * r], 0.14, 0.14, i % 3 ? beam : trim);
      if (i % 2 === 0) wk.rod([xx, 0, 0], [xx, y, z2], 0.085, 0.1, trim);
    }
    wk.box(0, y, z2, 0.88, 0.115, 0.32, i % 3 ? "#9b6645" : "#b48054", "solid", [a, 0, 0]);
  }
  wb.flush();
  const rnd = seeded(700);
  if (!live) for (let i = 0; i < 21; i++) {
    const xx = -12 + i * 0.72, zz = -6.1 + 0.44 * Math.sin(i * 0.27), yy = ground(xx, zz);
    batch.put("box", "solid", beam, xx, yy + 0.4, zz, 0.1, 0.81, 0.14, [0, 0, (rnd() - 0.5) * 0.1]);
    if (i > 0) for (const lift of [0.27, 0.56]) batch.beam([xx - 0.72, ground(xx - 0.72, zz) + lift, zz], [xx, yy + lift, zz], 0.07, 0.1, trim);
  }
  return wheel;
}
function housingLayer(scene, materials) {
  const groups = [];
  return (count) => {
    let n = Math.max(0, Math.min(liveHomes.length, Math.floor(count)));
    for (let i = 0; i < n; i++) {
      if (!groups[i]) {
        let group = new T9.Group(), batch = new Batch(group, materials);
        cottage(batch, liveHomes[i], i);
        batch.flush();
        scene.add(group);
        groups[i] = group;
      }
      groups[i].visible = true;
    }
    for (let i = n; i < groups.length; i++) groups[i].visible = false;
    return n;
  };
}
var dark, beam, trim, ochre, slate, quadUV, homes, liveHomes;
var init_buildings = __esm({
  "foundation/buildings.js"() {
    init_cover();
    init_geometry();
    init_land();
    init_paint();
    init_live_layout();
    dark = "#614438";
    beam = "#8c5c40";
    trim = "#b67c50";
    ochre = "#e1bb79";
    slate = "#467b7d";
    quadUV = [[0, 0], [1, 0], [1, 1], [0, 1]];
    homes = [
      // x, z, width, eave height, depth, yaw, roof tint, shutter color
      [0.4, 1.3, 4.1, 3.55, 3.15, -0.14, "#fff2dc", "#488783"],
      [-4.6, 2.4, 2.7, 2.4, 2.55, 0.42, "#e8c3ad", "#749055"],
      [-4.4, -2, 2.8, 2.95, 2.5, -0.35, "#ffd9ad", "#4d827d"],
      [-9.1, -0.4, 3.2, 2.45, 3.4, 0.15, "#edc3a9", "#7c9a83"],
      [-8, -6.8, 3, 2.7, 2.7, 0.64, "#ffd7bc", "#6f9290"],
      [-1.6, -7.2, 2.3, 2.65, 2.4, -0.23, "#f8cbac", "#799288"],
      [-7.9, -15, 2.6, 2.65, 2.3, 0.3, "#e9c2ba", "#588b7b"],
      [-12.1, -8.7, 2.7, 2, 2.7, -0.34, "#f0cbb2", "#678983"]
    ];
    liveHomes = homes.concat(extraHomes);
  }
});

// foundation/vendor/Reflector.js
import {
  Color as Color7,
  Matrix4 as Matrix45,
  Mesh as Mesh4,
  PerspectiveCamera,
  Plane,
  ShaderMaterial,
  UniformsUtils,
  Vector3 as Vector34,
  Vector4 as Vector43,
  WebGLRenderTarget,
  UnsignedByteType
} from "./vendor/three.module.min.js";
var Reflector;
var init_Reflector = __esm({
  "foundation/vendor/Reflector.js"() {
    Reflector = class _Reflector extends Mesh4 {
      /**
       * Constructs a new reflector.
       *
       * @param {BufferGeometry} geometry - The reflector's geometry.
       * @param {Reflector~Options} [options] - The configuration options.
       */
      constructor(geometry, options = {}) {
        super(geometry);
        this.isReflector = true;
        this.type = "Reflector";
        this.forceUpdate = false;
        this.camera = new PerspectiveCamera();
        const scope = this;
        const color = options.color !== void 0 ? new Color7(options.color) : new Color7(8355711);
        const textureWidth = options.textureWidth || 512;
        const textureHeight = options.textureHeight || 512;
        const clipBias = options.clipBias || 0;
        const shader = options.shader || _Reflector.ReflectorShader;
        const multisample = options.multisample !== void 0 ? options.multisample : 4;
        const reflectorPlane = new Plane();
        const normal2 = new Vector34();
        const reflectorWorldPosition = new Vector34();
        const cameraWorldPosition = new Vector34();
        const rotationMatrix = new Matrix45();
        const lookAtPosition = new Vector34(0, 0, -1);
        const clipPlane = new Vector43();
        const view = new Vector34();
        const target = new Vector34();
        const q2 = new Vector43();
        const textureMatrix = new Matrix45();
        const virtualCamera = this.camera;
        const renderTarget = new WebGLRenderTarget(textureWidth, textureHeight, { samples: multisample, type: UnsignedByteType });
        const material = new ShaderMaterial({
          name: shader.name !== void 0 ? shader.name : "unspecified",
          uniforms: UniformsUtils.clone(shader.uniforms),
          fragmentShader: shader.fragmentShader,
          vertexShader: shader.vertexShader
        });
        material.uniforms["tDiffuse"].value = renderTarget.texture;
        material.uniforms["color"].value = color;
        material.uniforms["textureMatrix"].value = textureMatrix;
        this.material = material;
        this.onBeforeRender = function(renderer, scene, camera) {
          reflectorWorldPosition.setFromMatrixPosition(scope.matrixWorld);
          cameraWorldPosition.setFromMatrixPosition(camera.matrixWorld);
          rotationMatrix.extractRotation(scope.matrixWorld);
          normal2.set(0, 0, 1);
          normal2.applyMatrix4(rotationMatrix);
          view.subVectors(reflectorWorldPosition, cameraWorldPosition);
          const isFacingAway = view.dot(normal2) > 0;
          if (isFacingAway === true && this.forceUpdate === false) return;
          view.reflect(normal2).negate();
          view.add(reflectorWorldPosition);
          rotationMatrix.extractRotation(camera.matrixWorld);
          lookAtPosition.set(0, 0, -1);
          lookAtPosition.applyMatrix4(rotationMatrix);
          lookAtPosition.add(cameraWorldPosition);
          target.subVectors(reflectorWorldPosition, lookAtPosition);
          target.reflect(normal2).negate();
          target.add(reflectorWorldPosition);
          virtualCamera.position.copy(view);
          virtualCamera.up.set(0, 1, 0);
          virtualCamera.up.applyMatrix4(rotationMatrix);
          virtualCamera.up.reflect(normal2);
          virtualCamera.lookAt(target);
          virtualCamera.far = camera.far;
          virtualCamera.updateMatrixWorld();
          virtualCamera.projectionMatrix.copy(camera.projectionMatrix);
          textureMatrix.set(
            0.5,
            0,
            0,
            0.5,
            0,
            0.5,
            0,
            0.5,
            0,
            0,
            0.5,
            0.5,
            0,
            0,
            0,
            1
          );
          textureMatrix.multiply(virtualCamera.projectionMatrix);
          textureMatrix.multiply(virtualCamera.matrixWorldInverse);
          textureMatrix.multiply(scope.matrixWorld);
          reflectorPlane.setFromNormalAndCoplanarPoint(normal2, reflectorWorldPosition);
          reflectorPlane.applyMatrix4(virtualCamera.matrixWorldInverse);
          clipPlane.set(reflectorPlane.normal.x, reflectorPlane.normal.y, reflectorPlane.normal.z, reflectorPlane.constant);
          const projectionMatrix = virtualCamera.projectionMatrix;
          q2.x = (Math.sign(clipPlane.x) + projectionMatrix.elements[8]) / projectionMatrix.elements[0];
          q2.y = (Math.sign(clipPlane.y) + projectionMatrix.elements[9]) / projectionMatrix.elements[5];
          q2.z = -1;
          q2.w = (1 + projectionMatrix.elements[10]) / projectionMatrix.elements[14];
          clipPlane.multiplyScalar(2 / clipPlane.dot(q2));
          projectionMatrix.elements[2] = clipPlane.x;
          projectionMatrix.elements[6] = clipPlane.y;
          projectionMatrix.elements[10] = clipPlane.z + 1 - clipBias;
          projectionMatrix.elements[14] = clipPlane.w;
          scope.visible = false;
          const currentRenderTarget = renderer.getRenderTarget();
          const currentXrEnabled = renderer.xr.enabled;
          const currentShadowAutoUpdate = renderer.shadowMap.autoUpdate;
          renderer.xr.enabled = false;
          renderer.shadowMap.autoUpdate = false;
          renderer.setRenderTarget(renderTarget);
          renderer.state.buffers.depth.setMask(true);
          if (renderer.autoClear === false) renderer.clear();
          renderer.render(scene, virtualCamera);
          renderer.xr.enabled = currentXrEnabled;
          renderer.shadowMap.autoUpdate = currentShadowAutoUpdate;
          renderer.setRenderTarget(currentRenderTarget);
          const viewport = camera.viewport;
          if (viewport !== void 0) {
            renderer.state.viewport(viewport);
          }
          scope.visible = true;
          this.forceUpdate = false;
        };
        this.getRenderTarget = function() {
          return renderTarget;
        };
        this.dispose = function() {
          renderTarget.dispose();
          scope.material.dispose();
        };
      }
    };
    Reflector.ReflectorShader = {
      name: "ReflectorShader",
      uniforms: {
        "color": {
          value: null
        },
        "tDiffuse": {
          value: null
        },
        "textureMatrix": {
          value: null
        }
      },
      vertexShader: (
        /* glsl */
        `
		uniform mat4 textureMatrix;
		varying vec4 vUv;

		#include <common>
		#include <logdepthbuf_pars_vertex>

		void main() {

			vUv = textureMatrix * vec4( position, 1.0 );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

			#include <logdepthbuf_vertex>

		}`
      ),
      fragmentShader: (
        /* glsl */
        `
		uniform vec3 color;
		uniform sampler2D tDiffuse;
		varying vec4 vUv;

		#include <logdepthbuf_pars_fragment>

		float blendOverlay( float base, float blend ) {

			return( base < 0.5 ? ( 2.0 * base * blend ) : ( 1.0 - 2.0 * ( 1.0 - base ) * ( 1.0 - blend ) ) );

		}

		vec3 blendOverlay( vec3 base, vec3 blend ) {

			return vec3( blendOverlay( base.r, blend.r ), blendOverlay( base.g, blend.g ), blendOverlay( base.b, blend.b ) );

		}

		void main() {

			#include <logdepthbuf_fragment>

			vec4 base = texture2DProj( tDiffuse, vUv );
			gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`
      )
    };
  }
});

// foundation/world-005-water.js
import * as T10 from "./vendor/three.module.min.js";
function makeWater(scene, look, basins) {
  const positions = [], indices = [], uv = [];
  for (let i = 0; i <= 150; i++) {
    const z = -49 + i * 0.5, mid = river(z), r = halfWidth(z) + 0.85;
    for (const u2 of [-1, 0, 1]) {
      positions.push(mid + u2 * r, -z, 0);
      uv.push((u2 + 1) * 0.5, i / 150);
    }
    if (i < 150) {
      const j = i * 3;
      indices.push(j, j + 3, j + 1, j + 1, j + 3, j + 4, j + 1, j + 4, j + 2, j + 2, j + 4, j + 5);
    }
  }
  const shift = positions.length / 3;
  for (const v of basins.positions) positions.push(v);
  for (const v of basins.uv) uv.push(v);
  for (const v of basins.indices) indices.push(v + shift);
  const geometry = new T10.BufferGeometry();
  geometry.setAttribute("position", new T10.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new T10.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  const shader = {
    name: "Seasonal river",
    uniforms: { mirror: { value: 0 }, haze: { value: new T10.Color() }, density: { value: 0.012 }, ice: { value: 0 }, color: { value: null }, textureMatrix: { value: null }, tDiffuse: { value: null }, time: { value: 0 }, deep: { value: new T10.Color(look.channel) }, shoal: { value: new T10.Color(look.shallow) } },
    vertexShader: `
      uniform mat4 textureMatrix; varying vec4 reflected; varying vec2 world; varying float edge;
      void main(){reflected=textureMatrix*vec4(position,1.);world=vec2(position.x,-position.y);edge=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      uniform float mirror,density; uniform vec3 haze; uniform float ice; uniform sampler2D tDiffuse; uniform float time; uniform vec3 deep,shoal;
      varying vec4 reflected;varying vec2 world;varying float edge;
      float hash(vec2 p){return fract(sin(dot(p,vec2(71.37,19.11)))*1193.72);}
      void main(){
        float wave=sin(world.y*3.0+world.x*1.4-time*.97+sin(world.x*3.0));
        float bank=abs(edge*2.-1.);
        vec2 st=reflected.xy/max(.001,reflected.w)+vec2(wave*.003,sin(world.y*5.2+time*.87)*.0027);
        vec3 sky=mix(vec3(.047,.45,.52),haze,.18+.07*wave);
        vec3 refl=mix(sky,texture2D(tDiffuse,clamp(st,.002,.998)).rgb,mirror);
        vec3 base=mix(deep,shoal,smoothstep(.15,.83,bank)*.75+.07*wave);
        float underBridge=(1.-smoothstep(.4,1.43,abs(world.y-6.25)))*.32;
        underBridge+=.45*(1.-smoothstep(1.,1.98,abs(world.x-19.)))*(1.-smoothstep(4.5,6.1,abs(world.y-49.)));
        underBridge+=.41*(1.-smoothstep(.85,1.65,abs(world.x+36.)))*(1.-smoothstep(3.,4.9,abs(world.y+64.)));
        vec3 color=mix(base,refl,.31+.11*(1.-bank))*(1.-underBridge);
        vec2 strips=vec2(world.x*1.8+sin(world.y*1.4)*.43,world.y*8.-time*.72);
        float strobe=hash(floor(strips));
        float stroke=smoothstep(.55,.95,strobe)*smoothstep(.15,.4,fract(strips.x))*(1.-smoothstep(.6,.98,fract(strips.x)))*(1.-smoothstep(.06,.30,abs(fract(strips.y)-.5)));
        float shore=1.-smoothstep(.012,.046,abs(bank-(.84+wave*.031)));
        color=mix(color,vec3(.69,.90,.76),stroke*.23+shore*.41);
        // Ice advances from the sheltered banks. Keep a ribbon of open current.
        float lake=1.-smoothstep(13.,20.,length((world-vec2(-35.,-74.))*vec2(.9,1.)));
        float shelf=bank+.36*lake*ice+.046*sin(world.y*1.9+sin(world.x*3.1))+.021*sin(world.y*5.7+world.x*4.);
        float freeze=smoothstep(1.17,1.22,shelf+ice*.94);
        float rim=smoothstep(1.13,1.17,shelf+ice*.94)*(1.-freeze);
        vec2 p=world*vec2(2.4,1.6);
        float seam=abs(sin(p.x+sin(p.y*.82)*.54)+.46*cos(1.9*p.y));
        vec3 crystal=mix(vec3(.095,.185,.355),vec3(.405,.565,.85),bank*.75+.10*sin(p.y*.68));
        crystal+=.065*(1.-smoothstep(.002,.021,seam));
        color=mix(color,crystal*(1.-underBridge*.65),freeze)+rim*.19;
        float fog=density*gl_FragCoord.z/gl_FragCoord.w;
        gl_FragColor=vec4(mix(color,haze,1.-exp(-fog*fog)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  };
  const mesh = new Reflector(geometry, { shader, textureWidth: 384, textureHeight: 384, clipBias: 1e-3, multisample: 0 });
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.025;
  const reflect = mesh.onBeforeRender.bind(mesh);
  let last = -Infinity;
  mesh.userData.reflectionInterval = 220;
  const previousCamera = new T10.Vector3(Infinity, Infinity, Infinity);
  let previousAspect = 0, lastLayer = -1;
  const u = mesh.material.uniforms;
  mesh.userData.focus = (target, camera, fog) => {
    mesh.userData.reflected = false;
    mesh.userData.draws = 0;
    u.haze.value.copy(fog.color);
    u.density.value = fog.density;
    mesh.camera.layers.set(target.x < -15 && target.z < -51 ? 2 : 0);
    if (mesh.camera.layers.isEnabled(0)) mesh.camera.layers.enable(3);
    const d = Math.min(Math.abs(target.x - river(target.z)), Math.max(0, Math.hypot(target.x + 35, target.z + 74) - 16));
    const a = Math.abs(camera.position.y - target.y) / camera.position.distanceTo(target);
    u.mirror.value = (1 - T10.MathUtils.smoothstep(a, 0.39, 0.64)) * (1 - T10.MathUtils.smoothstep(d, 9, 23));
  };
  mesh.onBeforeRender = (renderer, scene2, camera) => {
    if (u.mirror.value < 0.01) return;
    const t = performance.now();
    const moved = previousCamera.distanceToSquared(camera.position) > 0.025 || previousAspect !== camera.aspect;
    const interval = mesh.userData.reflectionInterval;
    if (mesh.camera.layers.mask !== lastLayer || t - last > interval && (moved || t - last > Math.max(1200, interval))) {
      lastLayer = mesh.camera.layers.mask;
      last = t;
      previousCamera.copy(camera.position);
      previousAspect = camera.aspect;
      const draws = renderer.info.render.calls;
      reflect(renderer, scene2, camera);
      mesh.userData.reflected = true;
      mesh.userData.draws = renderer.info.render.calls - draws;
    }
  };
  scene.add(mesh);
  return mesh;
}
var init_world_005_water = __esm({
  "foundation/world-005-water.js"() {
    init_Reflector();
    init_land();
  }
});

// foundation/people.js
import * as T11 from "./vendor/three.module.min.js";
function street(p) {
  const u = T11.MathUtils.clamp((p.x - 75) / 450, 0, 1), x = -11.6 + u * 13.9;
  return [x, 4.52 + 0.42 * Math.sin(x * 0.72) + T11.MathUtils.clamp((p.y - 240) / 260, -0.45, 0.45)];
}
function residentLayer(scene, materials, live = false, lots = []) {
  const capacity = live ? 64 : limit, nav = live ? navGrid(lots, ground, river, halfWidth) : null;
  let prevTime = null;
  const previous = /* @__PURE__ */ new Map(), tmp = new T11.Object3D(), frame = new T11.Object3D(), colour = new T11.Color(), groups = {};
  for (const [shape, maxParts] of [["log", 2], ["rock", 5], ["box", live ? 7 : 4]]) {
    const mesh = new T11.InstancedMesh(shapes[shape], materials.solid, capacity * maxParts);
    mesh.count = 0;
    mesh.instanceMatrix.setUsage(T11.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    scene.add(mesh);
    groups[shape] = mesh;
  }
  function part(shape, c2, x, y, z, w, h, d, pitch = 0) {
    tmp.position.set(x, y, z);
    tmp.scale.set(w, h, d);
    tmp.rotation.set(pitch, 0, 0);
    tmp.updateMatrix();
    tmp.matrix.premultiply(frame.matrix);
    const mesh = groups[shape], index = mesh.count++;
    mesh.setMatrixAt(index, tmp.matrix);
    mesh.setColorAt(index, colour.set(c2));
  }
  return (people, t, phase = "day", count = lots.length, farmCount = 1, snow = 0) => {
    Object.values(groups).forEach((m) => m.count = 0);
    const ids = /* @__PURE__ */ new Set();
    const dt = prevTime === null ? 0 : Math.min(0.4, Math.max(0, t - prevTime));
    prevTime = t;
    let drawn = 0;
    for (const p of people.slice(0, capacity)) {
      ids.add(p.id);
      let x, z, yaw, moving;
      if (live) {
        let target = targetFor(p, lots.slice(0, count), phase, farmCount), key = target.join(":") + ":" + phase, old = previous.get(p.id);
        if (!old) {
          let start = nav.pts[nav.closest(...target)];
          old = { x: start.x, z: start.z, yaw: 0, key: "", path: [], i: 0 };
        }
        if (old.key !== key) {
          old.key = key;
          old.path = nav.route([old.x, old.z], target);
          old.i = 0;
        }
        moving = advance(old, dt) > 1e-5;
        x = old.x;
        z = old.z;
        yaw = old.yaw;
        previous.set(p.id, old);
        if (p.inside && old.i >= old.path.length) {
          continue;
        }
      } else {
        [x, z] = street(p);
        let old = previous.get(p.id);
        moving = old && Math.hypot(old.x - x, old.z - z) > 28e-5;
        yaw = moving ? Math.atan2(x - old.x, z - old.z) : old?.yaw ?? 0;
        previous.set(p.id, { x, z, yaw });
        if (p.inside) continue;
      }
      drawn++;
      const step = moving ? Math.sin(t * 7.4 + p.id) : 0, coat = coats[Math.abs(p.id) % coats.length];
      frame.position.set(x, ground(x, z) + 0.035 + Math.abs(step) * 0.018 + snow * 0.09, z);
      frame.rotation.y = yaw;
      frame.scale.setScalar(live && p.age < 18 ? 0.62 : 0.85);
      frame.updateMatrix();
      part("log", coat, 0, 0.49, 0, 0.146, 0.36, 0.13);
      part("rock", "#e3ad84", 0, 0.78, 0, 0.124, 0.153, 0.115);
      part("rock", "#715242", 0, 0.87, -8e-3, 0.131, 0.086, 0.124);
      if (p.id % 3 === 0) {
        part("log", "#cead65", 0, 0.88, 0, 0.177, 0.034, 0.17);
        part("rock", "#c39955", 0, 0.925, 0, 0.121, 0.068, 0.12);
      }
      for (const sign of [-1, 1]) {
        const working = live && !moving && phase === "day" && (p.activity ?? p.plan) === "work" && p.age >= 18;
        const swing = working && sign === 1 ? Math.sin(t * 4 + p.id) * 0.8 : sign * step;
        part("box", coat, sign * 0.15, 0.5, -swing * 0.045, 0.077, 0.24, 0.077, swing * 0.39);
        part("box", "#675c53", sign * 0.068, 0.215, swing * 0.055, 0.09, 0.26, 0.09, -swing * 0.43);
        part("rock", "#654a38", sign * 0.068, 0.072, 0.036 + swing * 0.105, 0.069, 0.056, 0.104);
      }
      if (live && !moving && phase === "day" && (p.activity ?? p.plan) === "work" && p.age >= 18 && ["\u0444\u0435\u0440\u043C\u0435\u0440", "\u043B\u0435\u0441\u043E\u0440\u0443\u0431", "\u0441\u0442\u0440\u043E\u0438\u0442\u0435\u043B\u044C"].includes(p.job)) {
        let swing = Math.sin(t * 4 + p.id) * 0.8;
        part("box", "#936b43", 0.18, 0.44, 0.17, 0.035, 0.43, 0.035, swing);
        part("box", "#9ca49a", 0.18, 0.64, 0.17, 0.15, 0.06, 0.055, swing);
      }
    }
    for (const id of previous.keys()) if (!ids.has(id)) previous.delete(id);
    for (const mesh of Object.values(groups)) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    return drawn;
  };
}
var limit, coats;
var init_people = __esm({
  "foundation/people.js"() {
    init_geometry();
    init_land();
    init_live_layout();
    limit = 12;
    coats = ["#88739b", "#be704e", "#82955c", "#51888a", "#cb954b", "#797ea1"];
  }
});

// foundation/economy-view.js
import * as T12 from "./vendor/three.module.min.js";
function economyLayer(scene, materials, look) {
  const fields = [], stacks = { food: [], wood: [] };
  function field(i) {
    const [x2, z2, w2, d2] = farmLots[i], group = new T12.Group(), b2 = new Batch(group, materials), rnd = seeded(912 + i * 51);
    const p2 = (X2, Z2) => [X2, ground(X2, Z2) + 0.035, Z2];
    for (let row = 0; row < 5; row++) {
      let X2 = x2 - w2 / 2 + row * w2 / 5;
      for (let j = 0; j < 8; j++) {
        let Z2 = z2 - d2 / 2 + j * d2 / 8, xx = X2 + w2 / 10, zz = Z2 + d2 / 16;
        b2.face([p2(X2, Z2), p2(X2 + w2 / 5, Z2), p2(X2 + w2 / 5, Z2 + d2 / 8), p2(X2, Z2 + d2 / 8)], [[0, 0], [1, 0], [1, 1], [0, 1]], "flag", row % 2 ? "#9b7954" : "#ae895b");
        let h = 0.27 + rnd() * 0.23, yy2 = ground(xx, zz);
        for (let n = 0; n < 4; n++) {
          const cx = xx + (n % 2 - 0.5) * 0.24, cz = zz + (Math.floor(n / 2) - 0.5) * 0.2;
          b2.put("tuft", "grain", look.crop, cx, yy2 + h * 0.53, cz, 0.17, h * 1.4, 0.15, [0, rnd() * 6, -0.13]);
          b2.put("rock", "grain", "#f3cb62", cx + 0.035, yy2 + h * 1.16, cz, 0.055, 0.16, 0.062, [0, 0, -0.17]);
        }
        b2.put("tuft", "grain", j % 3 ? look.crop : "#ebc764", xx, yy2 + h * 0.45, zz, 0.13, h, 0.15, [0, rnd(), -0.17]);
        b2.put("rock", "grain", "#e5bd64", xx + h * 0.11, yy2 + h * 0.91, zz, 0.059, 0.13, 0.06, [0, 0, -0.24]);
      }
    }
    b2.flush();
    scene.add(group);
    return group;
  }
  const [x, z, w, d] = yard, b = new Batch(scene, materials);
  const p = (X2, Z2) => [X2, ground(X2, Z2) + 0.04, Z2];
  b.face([p(x - w / 2, z - d / 2), p(x + w / 2, z - d / 2), p(x + w / 2, z + d / 2), p(x - w / 2, z + d / 2)], [[0, 0], [1, 0], [1, 1], [0, 1]], "flag", "#c2a57d");
  const yy = ground(x, z);
  b.put("box", "solid", "#946744", x, yy + 0.56, z - 0.65, 1.35, 0.15, 0.45);
  for (let side of [-1, 1]) b.put("box", "solid", "#76543d", x + side * 0.52, yy + 0.28, z - 0.65, 0.13, 0.56, 0.3);
  b.flush();
  for (let kind of ["food", "wood"]) for (let i = 0; i < 8; i++) {
    let group = new T12.Group(), b2 = new Batch(group, materials), X2 = x + (kind === "food" ? -0.72 : 0.72) + (i % 2 - 0.5) * 0.37, Z2 = z + 0.18 + Math.floor(i / 2) % 2 * 0.38, Y = ground(X2, Z2) + 0.18 + Math.floor(i / 4) * 0.36;
    if (kind === "food") {
      b2.put("box", "solid", "#ae8050", X2, Y, Z2, 0.32, 0.34, 0.32);
      b2.put("box", "solid", "#76543d", X2, Y + 0.11, Z2, 0.35, 0.045, 0.35);
      b2.put("box", "solid", "#76543d", X2, Y - 0.11, Z2, 0.35, 0.045, 0.35);
    } else {
      for (let j = 0; j < 3; j++) b2.put("log", "solid", "#8e6945", X2 + (j - 1) * 0.095, Y, Z2, 0.065, 0.37, 0.065, [Math.PI / 2, 0, 0]);
    }
    b2.flush();
    group.visible = false;
    scene.add(group);
    stacks[kind].push(group);
  }
  let previous = "";
  return (s) => {
    let n = Math.max(0, Math.min(farmLots.length, Math.floor(s.farms) || 0)), food = Math.max(0, Math.min(8, Math.ceil((Number(s.food) || 0) / 40))), wood = Math.max(0, Math.min(8, Math.ceil((Number(s.wood) || 0) / 25))), key = [n, food, wood].join(":");
    if (key === previous) return { changed: false, farms: n, food, wood };
    previous = key;
    for (let i = 0; i < n; i++) {
      if (!fields[i]) fields[i] = field(i);
      fields[i].visible = true;
    }
    for (let i = n; i < fields.length; i++) fields[i].visible = false;
    for (let [kind, count] of [["food", food], ["wood", wood]]) stacks[kind].forEach((g, i) => g.visible = i < count);
    return { changed: true, farms: n, food, wood };
  };
}
var init_economy_view = __esm({
  "foundation/economy-view.js"() {
    init_geometry();
    init_land();
    init_live_layout();
    init_paint();
  }
});

// foundation/perf-001-weather.js
import * as T13 from "./vendor/three.module.min.js";
function weather(scene, capacity = 1050) {
  const random = seeded(16793);
  const plane = new T13.PlaneGeometry(1, 1);
  const geometry = new T13.InstancedBufferGeometry();
  geometry.index = plane.index;
  geometry.setAttribute("position", plane.attributes.position);
  geometry.setAttribute("uv", plane.attributes.uv);
  const seeds = new Float32Array(capacity * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = random();
  geometry.setAttribute("seed", new T13.InstancedBufferAttribute(seeds, 4));
  const uniforms = {
    windTime: { value: 0 },
    weights: { value: new T13.Vector4() },
    origin: { value: new T13.Vector3() }
  };
  const shader = new T13.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute vec4 seed;
      uniform float windTime;
      uniform vec4 weights;
      uniform vec3 origin;
      varying vec2 local;
      varying float alpha;
      varying vec3 pigment;
      void main(){
        float winter=weights.w;
        float fall=weights.z;
        float phase=seed.x*48.0+seed.w*12.0;
        float t=windTime*(.52+seed.w*.56);
        float altitude=fract(seed.y-t*.071);
        float flutter=phase+t*2.6;
        vec3 center=origin+vec3((seed.x-.5)*34.,altitude*14.-1.,(seed.z-.46)*31.);
        center.x+=1.02*sin(flutter*.49)+sin(altitude*6.28+phase)*1.3;
        center.z+=.77*cos(flutter*.7);
        vec4 eye=modelViewMatrix*vec4(center,1.);
        float distanceFade=smoothstep(3.,11.,-eye.z)*(1.-smoothstep(37.,53.,-eye.z));
        float fade=smoothstep(.03,.13,altitude)*(1.-smoothstep(.88,1.,altitude));
        float density=dot(weights,vec4(.48,.095,.44,.94));
        alpha=fade*distanceFade*smoothstep(seed.w-.15,seed.w+.01,density);
        float spin=flutter*.83;
        vec2 point=position.xy;
        point.x*=mix(.45+.55*abs(cos(flutter)),1.,winter);
        point=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*point;
        float diameter=dot(weights,vec4(.155,.085,.20,.094))*(.66+seed.y*.66);
        eye.xy+=point*diameter;
        gl_Position=projectionMatrix*eye;
        vec3 petal=mix(vec3(1.,.28,.47),vec3(1.,.86,.85),seed.z);
        vec3 autumn=mix(vec3(.79,.064,.012),vec3(1.,.56,.04),seed.x);
        pigment=weights.x*petal+weights.y*vec3(1.,.92,.38)+fall*autumn+winter*vec3(.93,.98,1.);
        local=uv*2.-1.;
      }`,
    fragmentShader: `
      varying vec2 local;
      varying vec3 pigment;
      varying float alpha;
      uniform vec4 weights;
      void main(){
        float d=length(local);
        float leaf=abs(local.x)*1.20+abs(local.y)*.91+.135*cos(11.*local.y);
        float petal=length(local*vec2(1.38,.95))+.12*local.y;
        d=mix(d,petal,weights.x);
        float shape=mix(d,leaf,weights.z);
        float opacity=1.-smoothstep(.48+weights.z*.25,1.,shape);
        gl_FragColor=vec4(pigment,alpha*opacity*.94);
        #include <colorspace_fragment>
      }`
  });
  const flakes = new T13.Mesh(geometry, shader);
  flakes.frustumCulled = false;
  flakes.renderOrder = 4;
  scene.add(flakes);
  flakes.layers.set(1);
  return (season, time, target, compact) => {
    geometry.instanceCount = Math.floor(capacity * (typeof compact === "number" ? Math.max(0, Math.min(1, compact)) : compact ? 0.68 : 1));
    uniforms.windTime.value = time;
    uniforms.weights.value.fromArray(season.weights);
    uniforms.origin.value.set(target.x + 2, 0, target.z + 5);
  };
}
function lanternLight(scene, materials) {
  const locations = [];
  const texCanvas = document.createElement("canvas");
  texCanvas.width = texCanvas.height = 64;
  const g = texCanvas.getContext("2d"), gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [t, a] of [[0, 1], [0.13, 0.77], [0.36, 0.32], [0.7, 0.065], [1, 0]]) gradient.addColorStop(t, "rgba(255,255,255," + a + ")");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 64, 64);
  const mat = new T13.MeshBasicMaterial({
    map: new T13.CanvasTexture(texCanvas),
    color: "#ff9037",
    transparent: true,
    blending: T13.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
  const halos = new T13.InstancedMesh(new T13.PlaneGeometry(1, 1), mat, 160);
  halos.frustumCulled = false;
  halos.count = 0;
  halos.layers.set(1);
  scene.add(halos);
  materials.lightAt = (parent, frame, x, y, z, size) => {
    if (locations.length >= halos.instanceMatrix.count) return;
    const point = new T13.Vector3(x, y, z);
    if (frame) point.applyMatrix4(frame);
    locations.push({ parent, point, size });
  };
  const pivot = new T13.Object3D();
  return (season, camera) => {
    mat.opacity = 0.48 * season.winter + 0.17 * season.autumn;
    halos.visible = mat.opacity > 5e-3;
    if (!halos.visible) return;
    pivot.quaternion.copy(camera.quaternion);
    halos.count = 0;
    for (const light2 of locations) {
      if (!light2.parent.visible) continue;
      pivot.position.copy(light2.point);
      pivot.scale.setScalar(light2.size);
      pivot.updateMatrix();
      halos.setMatrixAt(halos.count++, pivot.matrix);
    }
    halos.instanceMatrix.needsUpdate = true;
  };
}
var init_perf_001_weather = __esm({
  "foundation/perf-001-weather.js"() {
    init_paint();
  }
});

// foundation/perf-002-seasonal-art.js
import * as T14 from "./vendor/three.module.min.js";
function blendColor2(target, palette4, weights) {
  target.setRGB(0, 0, 0);
  for (let i = 0; i < 4; i++) target.add(scratch3.copy(palette4[i]).multiplyScalar(weights[i]));
}
function weighted(weights, a, b, c2, d) {
  return weights[0] * a + weights[1] * b + weights[2] * c2 + weights[3] * d;
}
function seasonalArt({ renderer, scene, sky, sun, hemi, materials, water, root }) {
  const u = { seasonWeights: { value: new T14.Vector4() }, cover: { value: 0 } };
  const choice = root.querySelector(".season");
  const label = choice.options[0];
  let shadowKey = -1, lastShadow = -Infinity;
  const terrain = materials.terrain;
  terrain.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = "uniform float cover; attribute vec2 drift; varying vec2 snowBed;\n" + shader.vertexShader.replace("#include <begin_vertex>", `
      vec3 transformed=position;
      snowBed=drift;
      transformed.y+=cover*drift.x;
    `);
    shader.fragmentShader = "uniform vec4 seasonWeights; uniform float cover; varying vec2 snowBed;\n" + shader.fragmentShader.replace("#include <map_fragment>", `
      vec3 brush=texture2D(map,vMapUv).rgb;
      float dab=dot(brush,vec3(.30,.58,.12));
      diffuseColor.rgb*=mix(vec3(.81),vec3(1.40),dab);
    `).replace("#include <color_fragment>", `
      #include <color_fragment>
      vec3 base=diffuseColor.rgb;
      float grass=smoothstep(-.05,.10,base.g-base.r);
      float wet=(1.-grass)*seasonWeights.z*smoothstep(.14,.55,dab);
      base=mix(base,base*.57+vec3(.024,.037,.06),wet);
      vec3 springGrass=base*vec3(.92,1.15,1.05)+vec3(.025,.025,.02);
      vec3 fall=base*mix(vec3(.75,.53,.47),vec3(1.57,.72,.44),grass);
      vec3 winter=vec3(.78,.86,.98)*(.73+.24*dab+.12*snowBed.y);
      float driftMask=smoothstep(.03,.85,cover*1.28+snowBed.x*.72+.10*(dab-.7)-.14);
      diffuseColor.rgb=mix(base,springGrass,seasonWeights.x);
      diffuseColor.rgb=mix(diffuseColor.rgb,fall,seasonWeights.z);
      diffuseColor.rgb=mix(diffuseColor.rgb,winter,driftMask*(.73+.27*snowBed.y));
    `);
  };
  const leaf = materials.leaf;
  leaf.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", `
      vec3 dab=texture2D(map,vMapUv).rgb;
      float brush=dot(dab,vec3(.30,.56,.14));
      diffuseColor.rgb*=.64+1.13*brush;
    `);
  };
  const skyMat = sky.material;
  skyMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.fragmentShader = "uniform vec4 seasonWeights;\n" + shader.fragmentShader.replace("#include <map_fragment>", `
      #include <map_fragment>
      vec3 base=diffuseColor.rgb;
      float value=dot(base,vec3(.2,.65,.15));
      float twilight=smoothstep(.37,.69,vMapUv.y);
      vec3 dusk=mix(vec3(.43,.32,.55),vec3(.033,.065,.19),twilight);
      dusk+=vec3(.14,.12,.17)*smoothstep(.28,.83,value);
      vec3 sunrise=mix(vec3(.45,.34,.34),vec3(1.,.80,.49),smoothstep(.10,.78,value));
      diffuseColor.rgb=mix(base,sunrise,seasonWeights.z*.76);
      diffuseColor.rgb=mix(diffuseColor.rgb,dusk,seasonWeights.w*.9);
    `);
  };
  return (s) => {
    const w = s.weights;
    u.seasonWeights.value.fromArray(w);
    u.cover.value = s.snow;
    blendColor2(skyMat.color, colors3.zenith, w);
    blendColor2(scene.fog.color, colors3.fog, w);
    scene.background.copy(scene.fog.color);
    scene.fog.density = weighted(w, 0.014, 0.012, 0.014, 0.015) + s.mist * 7e-3;
    blendColor2(sun.color, colors3.sunlight, w);
    blendColor2(hemi.color, colors3.sky, w);
    blendColor2(hemi.groundColor, colors3.bounce, w);
    sun.intensity = weighted(w, 1.87, 2.38, 1.95, 1.35);
    hemi.intensity = weighted(w, 1.55, 1.38, 1.26, 0.98);
    renderer.toneMappingExposure = weighted(w, 1.1, 1.06, 1.14, 1.02);
    materials.pane.emissive.set("#ff7015");
    materials.pane.emissiveIntensity = s.glow * 1.72;
    materials.pane.color.setRGB(1, 1 - 0.6 * s.winter, 1 - 0.87 * s.winter);
    const river2 = water.material.uniforms;
    blendColor2(river2.deep.value, colors3.channel, w);
    blendColor2(river2.shoal.value, colors3.shoal, w);
    river2.ice.value = s.ice;
    const key = Math.round(weighted(w, 0, 11, 22, 33));
    const now = performance.now();
    const refresh = water.userData.shadowInterval ?? 410;
    if (shadowKey !== key && (s.progress === 1 || now - lastShadow >= refresh)) {
      lastShadow = now;
      shadowKey = key;
      sun.position.set(weighted(w, -12, -15, -24, -17), weighted(w, 18, 26, 13, 16), weighted(w, 20, 16, 12, 10));
      renderer.shadowMap.needsUpdate = true;
    }
    const display = "\u0410\u0432\u0442\u043E \xB7 " + names[s.index];
    if (s.mode === "auto" && label.text !== display) label.text = display;
    if (s.mode !== "auto" && label.text !== "\u041F\u043E \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044E") label.text = "\u041F\u043E \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044E";
    if (root.dataset.season !== choice.value) root.dataset.season = choice.value;
    const done = String(s.progress === 1);
    if (root.dataset.settled !== done) root.dataset.settled = done;
  };
}
var palette3, colors3, scratch3;
var init_perf_002_seasonal_art = __esm({
  "foundation/perf-002-seasonal-art.js"() {
    init_seasons();
    palette3 = (...values) => values.map((v) => new T14.Color(v));
    colors3 = {
      zenith: palette3("#ffefeb", "#fff6da", "#ffc389", "#8772b6"),
      sky: palette3("#fff0ed", "#fff7dc", "#ffd3ab", "#a8beff"),
      bounce: palette3("#bad6be", "#cfcc9d", "#c18875", "#7975c9"),
      sunlight: palette3("#fff1db", "#ffe7bd", "#ffb467", "#b3ccff"),
      fog: palette3("#d1dfed", "#afcfd1", "#e6b694", "#879acd"),
      channel: palette3("#469ea6", "#078ead", "#518886", "#285782"),
      shoal: palette3("#89d8ce", "#62dac8", "#a6b289", "#7089bb")
    };
    scratch3 = new T14.Color();
  }
});

// foundation/perf-002-governor.js
function makeGovernor(start = 2, locked = false) {
  let level = start, samples = [], startTime = null, bad = 0, good = 0, last = null, warm = 0;
  function reset() {
    samples = [];
    startTime = null;
    bad = good = 0;
    last = null;
    warm = 0;
  }
  function observe(now) {
    if (last === null) {
      last = now;
      startTime = now;
      return null;
    }
    const gap = now - last;
    last = now;
    if (gap <= 0 || gap > 2e3) {
      reset();
      last = now;
      startTime = now;
      return null;
    }
    samples.push(gap);
    if (now - startTime < 1e3) return null;
    const n = samples.length, elapsed = samples.reduce((a, b) => a + b, 0), ordered = samples.slice().sort((a, b) => a - b);
    const mean = elapsed / n, p90 = ordered[Math.ceil(n * 0.9) - 1];
    samples = [];
    startTime = now;
    warm++;
    const previous = level;
    if (warm > 2 && !locked) {
      if (mean > 38 || p90 > 48) {
        bad++;
        good = 0;
      } else if (mean <= 35.5 && p90 <= 39) {
        good++;
        bad = 0;
      } else {
        good = bad = 0;
      }
      if (bad >= 2 && level > 0) {
        level--;
        bad = good = 0;
      } else if (good >= 12 && level < 3) {
        level++;
        bad = good = 0;
      }
    }
    return { fps: 1e3 / mean, p90, mean, level, changed: previous !== level, samples: n };
  }
  return { observe, reset, get level() {
    return level;
  } };
}
var profiles;
var init_perf_002_governor = __esm({
  "foundation/perf-002-governor.js"() {
    profiles = [
      {
        "name": "Clear / Eco",
        "cap": 1.5,
        "reflection": 2200,
        "particles": 0.28,
        "shadow": 850
      },
      {
        "name": "Clear",
        "cap": 1.5,
        "reflection": 1600,
        "particles": 0.45,
        "shadow": 650
      },
      {
        "name": "Sharp",
        "cap": 1.75,
        "reflection": 1100,
        "particles": 0.68,
        "shadow": 410
      },
      {
        "name": "Ultra",
        "cap": 2,
        "reflection": 650,
        "particles": 1,
        "shadow": 250
      }
    ];
  }
});

// foundation/world-005-valley.js
var world_005_valley_exports = {};
__export(world_005_valley_exports, {
  startValley: () => startValley
});
import * as T15 from "./vendor/three.module.min.js";
function clearance(eye, aim) {
  if (!border(eye.x, eye.z) && !border(aim.x, aim.z)) return;
  const dx2 = eye.x - aim.x, dz = eye.z - aim.z;
  const length = Math.hypot(dx2, dz);
  eye.y = Math.max(eye.y, surface(eye.x, eye.z) + 1.55);
  if (eye.y - aim.y > length * 1.35) return;
  const steps = Math.max(4, Math.ceil(length / 1.6));
  for (let i = steps - 1; i >= steps * 0.22; i--) {
    const t = i / steps, x = aim.x + dx2 * t, z = aim.z + dz * t;
    const floor2 = surface(x, z) + 0.37 + t * 1.43;
    eye.y = Math.max(eye.y, aim.y + (floor2 - aim.y) / t);
  }
}
function smoke(scene) {
  const img = document.createElement("canvas");
  img.width = img.height = 64;
  const g = img.getContext("2d"), grad = g.createRadialGradient(32, 32, 1, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,244,218,.75)");
  grad.addColorStop(0.52, "rgba(253,242,219,.52)");
  grad.addColorStop(1, "rgba(239,231,211,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new T15.CanvasTexture(img), cloud = [];
  for (let n = 0; n < 6; n++) {
    const m = new T15.SpriteMaterial({ map: tex, color: 16773335, transparent: true, opacity: 0.22, depthWrite: false, rotation: n * 1.7 });
    const p = new T15.Sprite(m);
    scene.add(p);
    cloud.push(p);
  }
  return (t) => cloud.forEach((p, i) => {
    const u = (t * 0.15 + i / 6) % 1;
    p.position.set(-0.56 + u * 1.65, 7.23 + u * 2.15, 0.35 + 0.23 * Math.sin(u * 4 + i * 0.06));
    p.scale.setScalar(0.34 + u * 0.87);
    p.material.opacity = 0.27 * (1 - u) * Math.min(u * 16, 1);
  });
}
function swallows(scene, materials) {
  const birds = [];
  for (let i = 0; i < 5; i++) {
    const group = new T15.Group(), wings = [];
    for (const sign of [-1, 1]) {
      const wing = new T15.Group(), b = new Batch(wing, materials);
      b.face([[0, 0, 0], [sign * 0.26, 0.13, -0.09], [sign * 0.52, 0.06, -0.18], [sign * 0.18, 0.04, 0.055]], [[0, 0], [1, 0], [1, 1], [0, 1]], "flag", "#495c61");
      b.flush({ cast: false });
      group.add(wing);
      wings.push(wing);
    }
    scene.add(group);
    birds.push({ group, wings });
  }
  return (t, winter) => birds.forEach(({ group, wings }, i) => {
    group.scale.setScalar(1 - winter);
    group.visible = winter < 0.98;
    const a = t * 0.072 + i * 0.2;
    group.position.set(-2 + Math.cos(a) * 7, 9.8 + Math.sin(a * 2 + i) * 0.37 + i * 0.21, -15 + Math.sin(a) * 3 + i * 0.6);
    group.rotation.y = -a;
    wings.forEach((w, j) => w.rotation.z = (j ? 1 : -1) * Math.sin(t * 4.8 + i) * 0.31);
  });
}
async function startValley(read, live = false) {
  const cottages = { name: "\u0416\u0438\u043B\u043E\u0439 \u043A\u0432\u0430\u0440\u0442\u0430\u043B", aim: [-3.1, 2.1, 1.8], angle: -0.38, pitch: 0.23, r: 16 };
  const firstPlot = { name: "\u041F\u043E\u043B\u044F \u0438 \u043C\u0430\u0441\u0442\u0435\u0440\u0441\u043A\u0430\u044F", aim: [-22.8, 1.25, 3.7], angle: -0.82, pitch: 0.218, r: 10.8 };
  const cameraViews = live ? views.concat([{ name: "\u0416\u0438\u043B\u043E\u0439 \u043A\u0432\u0430\u0440\u0442\u0430\u043B", aim: [-10, 3, -11], angle: 0.42, pitch: 0.42, r: 29 }, { name: "\u041F\u043E\u043B\u044F \u0438 \u043C\u0430\u0441\u0442\u0435\u0440\u0441\u043A\u0430\u044F", aim: [-20, 1, -4], angle: 0.24, pitch: 0.52, r: 24 }]) : views;
  cameraViews.push(
    { name: "\u041E\u0437\u0435\u0440\u043E \u041B\u0443\u043D\u043D\u043E\u0435", aim: [-36.9, 1.97, -70.6], angle: 0.16, pitch: 0.396, r: 21.7 },
    { name: "\u041A\u0430\u043C\u0435\u043D\u043D\u044B\u0435 \u0432\u0440\u0430\u0442\u0430", aim: [67, 6.6, 14], angle: -0.22, pitch: 0.27, r: 27 },
    { name: "\u0417\u0443\u0431\u0446\u044B \u0432\u0435\u043B\u0438\u043A\u0430\u043D\u0430", aim: [49, 10, -70], angle: -0.59, pitch: 0.255, r: 61 },
    { name: "\u0421\u0435\u0432\u0435\u0440\u043D\u044B\u0439 \u043B\u0435\u0441", aim: [-36, 4, -68], angle: 0.42, pitch: 0.8, r: 44 },
    { name: "\u042E\u0436\u043D\u0430\u044F \u0434\u043E\u043B\u0438\u043D\u0430", aim: [14, 2, 48], angle: 0.42, pitch: 0.72, r: 45 },
    { name: "\u0421 \u0432\u044B\u0441\u043E\u0442\u044B \u043F\u0442\u0438\u0447\u044C\u0435\u0433\u043E \u043F\u043E\u043B\u0451\u0442\u0430", aim: [-5, 1.8, -7], angle: 0.42, pitch: 1.04, r: 65 }
  );
  const root = document.querySelector("#valley");
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "\u0418\u0432\u043E\u0432\u044B\u0439 \u0411\u0440\u043E\u0434, \u0442\u0440\u0451\u0445\u043C\u0435\u0440\u043D\u0430\u044F \u043F\u0430\u043D\u043E\u0440\u0430\u043C\u0430");
  root.prepend(canvas);
  const notice = root.querySelector(".notice");
  const params = new URLSearchParams(location.search);
  const mobile = matchMedia("(pointer: coarse)").matches;
  const fixed = params.get("quality");
  const fixedIndex = { min: 0, low: 1, balanced: 2, high: 3 }[fixed];
  const governor = makeGovernor(Number.isInteger(fixedIndex) ? fixedIndex : mobile ? 1 : 3, Number.isInteger(fixedIndex));
  let profile = profiles[governor.level];
  const renderer = new T15.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "default" });
  renderer.info.autoReset = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T15.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.outputColorSpace = T15.SRGBColorSpace;
  renderer.toneMapping = T15.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  const scene = new T15.Scene();
  scene.background = new T15.Color("#badad9");
  scene.fog = new T15.FogExp2(summer.haze, 0.0132);
  const skyTexture = await new T15.TextureLoader().loadAsync(new URL("horizon.webp", import.meta.url).href);
  skyTexture.colorSpace = T15.SRGBColorSpace;
  skyTexture.wrapS = T15.MirroredRepeatWrapping;
  const horizon = new T15.CylinderGeometry(92, 92, 162, 64, 1, true);
  const uv = horizon.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, 0.626 + (0.5 - uv.getX(i)) * 2.25, 0.5 + (uv.getY(i) - 0.5) * 162 / 87);
  }
  const sky = new T15.Mesh(horizon, new T15.MeshBasicMaterial({ map: skyTexture, fog: false, toneMapped: false, side: T15.BackSide }));
  sky.position.y = 21;
  sky.material.depthWrite = false;
  sky.renderOrder = -100;
  scene.add(sky);
  const hemi = new T15.HemisphereLight(summer.skyLight, summer.bounce, 1.39), sun = new T15.DirectionalLight(summer.sun, 2.12);
  scene.add(hemi, sun, sun.target);
  for (const node of [hemi, sun, sky]) node.layers.enable(2);
  sun.position.set(-15, 24, 16);
  sun.target.position.set(-1, 0, -1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 21, bottom: -21, near: 1, far: 78 });
  sun.shadow.normalBias = 0.023;
  sun.shadow.bias = -22e-5;
  const materials = await paintBox(), batch = new Batch(scene, materials);
  const updateCover = bindCover(materials);
  const lights = lanternLight(scene, materials), wind = weather(scene);
  landscape(scene, batch, materials, summer, live ? liveHomes : homes, live);
  const wheel = settlement(scene, batch, materials, live), housing = live ? housingLayer(scene, materials) : null;
  let houseCount = -1;
  batch.flush();
  const inner = scene.children.find((o) => o.isMesh && o.material === materials.terrain);
  if (!inner) throw Error("Missing core terrain");
  const outerWorld = createOuterWorld(scene, materials, summer, inner);
  const economy = live ? economyLayer(scene, materials, summer) : null;
  const water = makeWater(scene, summer, outerWorld.basins), inhabitants = residentLayer(scene, materials, live, liveHomes), steam = smoke(scene), birds = swallows(scene, materials);
  const engine = new SeasonEngine({ mode: params.get("season") });
  const select = root.querySelector(".season");
  select.value = engine.mode;
  select.onchange = () => {
    engine.select(select.value);
    root.dataset.settled = "false";
  };
  const paintSeason = seasonalArt({ renderer, scene, sky, sun, hemi, materials, water, root });
  const camera = new T15.PerspectiveCamera(42, 1, 0.25, 320);
  camera.layers.enable(1);
  const target = new T15.Vector3(), desired = new T15.Vector3(), eye = new T15.Vector3();
  let view = 0, first = true, last = -Infinity;
  const navigation = createCamera();
  let inputPose = { radius: 30, fov: 49, height: 844, angle: 0.48, pitch: 0.21 };
  let frames = 0, w = 0, h = 0, stopped = false, pixelCap = profile.cap;
  water.userData.reflectionInterval = profile.reflection;
  water.userData.shadowInterval = profile.shadow;
  const hud = document.createElement("output");
  hud.style.cssText = "position:absolute;z-index:5;right:12px;bottom:100px;background:#10221ce0;color:white;padding:7px 10px;border-radius:8px;font:12px/1.5 monospace;white-space:pre-line;pointer-events:none";
  hud.hidden = !params.has("metrics");
  root.append(hud);
  document.addEventListener("visibilitychange", () => {
    last = -Infinity;
    governor.reset();
  });
  const metrics = new URLSearchParams(location.search).has("metrics");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const viewLabel = root.querySelector(".view"), dayLabel = root.querySelector(".day");
  function choose(n) {
    view = (n + cameraViews.length) % cameraViews.length;
    navigation.reset();
    viewLabel.textContent = cameraViews[view].name;
  }
  root.querySelector(".prev").onclick = () => choose(view - 1);
  root.querySelector(".next").onclick = () => choose(view + 1);
  const destination = { lake: "\u041E\u0437\u0435\u0440\u043E \u041B\u0443\u043D\u043D\u043E\u0435", gate: "\u041A\u0430\u043C\u0435\u043D\u043D\u044B\u0435 \u0432\u0440\u0430\u0442\u0430", ridge: "\u0417\u0443\u0431\u0446\u044B \u0432\u0435\u043B\u0438\u043A\u0430\u043D\u0430", south: "\u042E\u0436\u043D\u0430\u044F \u0434\u043E\u043B\u0438\u043D\u0430", north: "\u0421\u0435\u0432\u0435\u0440\u043D\u044B\u0439 \u043B\u0435\u0441" };
  choose(Math.max(0, cameraViews.findIndex((v) => v.name === destination[params.get("view")])));
  const controls = document.createElement("div");
  controls.style.cssText = "position:absolute;z-index:3;right:max(12px,env(safe-area-inset-right));top:calc(max(18px,env(safe-area-inset-top)) + 55px);display:flex;flex-direction:column;align-items:flex-end;gap:6px";
  const button = (label, fn) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.style.cssText = "padding:0 12px;min-height:44px";
    b.onclick = fn;
    controls.append(b);
    return b;
  };
  button("\u041D\u0430\u043A\u043B\u043E\u043D", () => navigation.tilt());
  button("\u041E\u0431\u0437\u043E\u0440 \u0441\u0432\u0435\u0440\u0445\u0443", () => choose(cameraViews.length - 1));
  button("\u041A \u043F\u043E\u0441\u0435\u043B\u0435\u043D\u0438\u044E", () => choose(0));
  root.append(controls);
  root.style.userSelect = "none";
  root.style.webkitUserSelect = "none";
  root.style.webkitTouchCallout = "none";
  canvas.style.touchAction = "none";
  canvas.style.webkitTouchCallout = "none";
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.onpointerdown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    if (navigation.down(e.pointerId, e.clientX, e.clientY)) canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (e.cancelable) e.preventDefault();
    navigation.move(e.pointerId, e.clientX, e.clientY, inputPose);
  };
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = (e) => navigation.up(e.pointerId);
  document.addEventListener("visibilitychange", () => navigation.clear());
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    navigation.scale(Math.exp(clamp3(e.deltaY, -150, 150) * 2e-3));
  }, { passive: false });
  const fail = () => {
    stopped = true;
    root.dataset.status = "lost";
    notice.hidden = false;
    notice.textContent = "\u0413\u0440\u0430\u0444\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442 \u043F\u043E\u0442\u0435\u0440\u044F\u043D. \u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u043A\u043E\u043B\u043E\u043D\u0438\u044E \u0438\u043B\u0438 \u043E\u0431\u043D\u043E\u0432\u0438\u0442\u0435 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443.";
  };
  canvas.addEventListener("webglcontextlost", fail);
  function frame(now) {
    if (stopped) return;
    requestAnimationFrame(frame);
    if (document.hidden) {
      last = -Infinity;
      return;
    }
    if (now - last < 32) return;
    const dt = Number.isFinite(last) ? Math.min((now - last) / 1e3, 0.2) : 1 / 30;
    last = now;
    const sampled = governor.observe(now);
    if (sampled?.changed) {
      profile = profiles[governor.level];
      if (pixelCap !== profile.cap) {
        pixelCap = profile.cap;
        w = 0;
      }
      water.userData.reflectionInterval = profile.reflection;
      water.userData.shadowInterval = profile.shadow;
    }
    const width = root.clientWidth, height = root.clientHeight;
    if (width <= 0 || height <= 0) return;
    if (w !== width || h !== height) {
      w = width;
      h = height;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelCap, Math.sqrt(24e5 / (w * h))));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = camera.aspect < 0.82 ? 49 : camera.aspect < 1.4 ? 42 : 36;
      camera.updateProjectionMatrix();
    }
    const s = read(), t = s.time, portrait = camera.aspect < 0.82;
    const config = view === 3 && s.houses < 6 ? cottages : view === 4 && s.farms < 4 ? firstPlot : cameraViews[view];
    const season = engine.update(s, now);
    paintSeason(season);
    const altitude = clamp3((camera.position.y - 14) / 41, 0, 1);
    scene.fog.density *= 1 - 0.39 * altitude - 0.13 * season.mist;
    if (live && s.houses !== houseCount) {
      houseCount = housing(s.houses);
      renderer.shadowMap.needsUpdate = true;
    }
    if (live && economy(s).changed) renderer.shadowMap.needsUpdate = true;
    updateCover(season);
    const pose = navigation.pose(config, portrait);
    const focusFloor = border(pose.x, pose.z) ? surface(pose.x, pose.z) : terrainHeight(pose.x, pose.z);
    desired.set(pose.x, Math.max(pose.y, focusFloor + 0.9), pose.z);
    const r = pose.radius, angle = pose.angle + (reduced || params.has("still") || navigation.state.manual ? 0 : Math.sin(t * 0.055) * 0.015), pitch = pose.pitch;
    eye.set(Math.sin(angle) * Math.cos(pitch) * r, Math.sin(pitch) * r, Math.cos(angle) * Math.cos(pitch) * r).add(desired);
    if (!border(eye.x, eye.z)) eye.y = Math.max(eye.y, terrainHeight(eye.x, eye.z) + 1.4);
    clearance(eye, desired);
    inputPose = { radius: r, fov: camera.fov, height: h, angle, pitch };
    const blend = first || reduced ? 1 : 1 - Math.exp(-dt * (navigation.active ? 22 : navigation.state.manual ? 11 : 3.6));
    camera.position.lerp(eye, blend);
    target.lerp(desired, blend);
    if (blend < 1) {
      const { x, z } = camera.position;
      camera.position.y = Math.max(camera.position.y, (border(x, z) ? surface(x, z) : terrainHeight(x, z)) + 1.4);
    }
    camera.lookAt(target);
    const skyDistance = Math.hypot(camera.position.x, camera.position.z), shift = skyDistance > 30 ? 1 - 30 / skyDistance : 0;
    sky.position.x = camera.position.x * shift;
    sky.position.z = camera.position.z * shift;
    const outer = outerWorld(season, camera, now, renderer.shadowMap.needsUpdate);
    water.userData.focus(target, camera, scene.fog);
    wind(season, t, target, profile.particles);
    lights(season, camera);
    wheel.rotation.x = -t * 0.42;
    water.material.uniforms.time.value = t;
    steam(t);
    birds(t, season.winter);
    const drawn = inhabitants(s.people, t, s.phase, houseCount, s.farms, season.snow);
    if (live) {
      const el = root.querySelector(".live-stats"), msg = "\u0416\u0438\u0442\u0435\u043B\u0438 " + s.people.length + " \xB7 \u0414\u043E\u043C\u0430 " + houseCount + " \xB7 \u041F\u043E\u043B\u044F " + s.farms + "\n\u0415\u0434\u0430 " + Math.round(s.food) + " \xB7 \u0414\u0435\u0440\u0435\u0432\u043E " + Math.round(s.wood) + " \xB7 " + s.clock + "\n\u041D\u0430 \u0443\u043B\u0438\u0446\u0435 " + drawn + " \xB7 " + s.weather;
      if (el.textContent !== msg) el.textContent = msg;
      const pause = root.querySelector(".live-pause"), speed = root.querySelector(".live-speed");
      const symbol = s.paused ? "\u25B6" : "\u2161";
      if (pause.textContent !== symbol) pause.textContent = symbol;
      if (speed.textContent !== "\xD7" + s.speed) speed.textContent = "\xD7" + s.speed;
    }
    if (dayLabel.textContent !== "\u0414\u0435\u043D\u044C " + s.day) dayLabel.textContent = "\u0414\u0435\u043D\u044C " + s.day;
    renderer.info.reset();
    renderer.render(scene, camera);
    if (first) {
      first = false;
      notice.hidden = true;
      root.dataset.status = "ready";
    }
    frames++;
    if (sampled && !hud.hidden) hud.textContent = sampled.fps.toFixed(1) + " FPS \xB7 P90 " + sampled.p90.toFixed(0) + " ms\n" + profile.name + " \xB7 DPR " + renderer.getPixelRatio().toFixed(2) + " \xB7 AA " + (renderer.getContext().getContextAttributes()?.antialias ? "on" : "off") + "\n" + renderer.info.render.calls + " draws \xB7 " + Math.round(renderer.info.render.triangles / 1e3) + "k tris";
    if (metrics) canvas.dispatchEvent(new CustomEvent("lwe-frame", { detail: {
      time: performance.now(),
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      season: season.index,
      mix: season.weights.slice(),
      ratio: renderer.getPixelRatio(),
      camera: camera.position.toArray(),
      target: target.toArray(),
      cameraRadius: r,
      cameraMode: navigation.state.mode,
      outerNear: outer.near,
      outerFar: outer.far,
      outerTrees: outer.trees,
      reflection: water.userData.reflected,
      reflectDraws: water.userData.draws,
      landmark: config.name,
      simulationTime: t,
      snow: season.snow,
      ice: season.ice,
      quality: profile.name,
      fps: sampled?.fps ?? null,
      p90: sampled?.p90 ?? null,
      day: s.day,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      programs: renderer.info.programs.length,
      residents: drawn,
      houses: live ? houseCount : 8,
      farms: live ? s.farms : 1,
      frame: frames
    }, bubbles: true }));
  }
  requestAnimationFrame(frame);
}
var views, clamp3;
var init_world_005_valley = __esm({
  "foundation/world-005-valley.js"() {
    init_paint();
    init_geometry();
    init_land();
    init_world_003_camera();
    init_wilds();
    init_buildings();
    init_world_005_water();
    init_people();
    init_economy_view();
    init_perf_001_weather();
    init_cover();
    init_seasons();
    init_perf_002_seasonal_art();
    init_perf_002_governor();
    views = [
      { name: "\u041F\u0430\u043D\u043E\u0440\u0430\u043C\u0430", aim: [-0.78, 3.55, -1.65], angle: 0.48, pitch: 0.21, r: 30.3 },
      { name: "\u0412\u043E\u0434\u044F\u043D\u0430\u044F \u043C\u0435\u043B\u044C\u043D\u0438\u0446\u0430", aim: [0.4, 2.55, 1.3], angle: 0.76, pitch: 0.155, r: 14.4 },
      { name: "\u041A\u0430\u043C\u0435\u043D\u043D\u044B\u0439 \u043C\u043E\u0441\u0442", aim: [3.05, 2.1, 2.7], angle: 0.25, pitch: 0.195, r: 19.2 }
    ];
    clamp3 = T15.MathUtils.clamp;
  }
});

// foundation/world-005-entry.js
async function mountValley(read, actions = {}) {
  const live = new URLSearchParams(location.search).get("live") !== "0";
  const root = document.createElement("section");
  root.id = "valley";
  root.setAttribute("aria-label", "\u0418\u0432\u043E\u0432\u044B\u0439 \u0411\u0440\u043E\u0434");
  root.innerHTML = `<div class="veil"></div><nav><a href="?v=093"><span class="back" aria-hidden="true">\u2039</span> \u041A\u043E\u043B\u043E\u043D\u0438\u044F</a><select class="season" aria-label="\u0412\u0440\u0435\u043C\u044F \u0433\u043E\u0434\u0430"><option value="auto">\u041F\u043E \u043A\u0430\u043B\u0435\u043D\u0434\u0430\u0440\u044E</option><option value="spring">\u0412\u0435\u0441\u043D\u0430</option><option value="summer">\u041B\u0435\u0442\u043E</option><option value="autumn">\u041E\u0441\u0435\u043D\u044C</option><option value="winter">\u0417\u0438\u043C\u0430</option></select><span class="day"></span></nav>
    <footer><div><div class="view" aria-live="polite"></div><h1>\u0418\u0432\u043E\u0432\u044B\u0439 \u0411\u0440\u043E\u0434</h1></div><div class="controls">
    <button class="prev" aria-label="\u041F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0438\u0439 \u0440\u0430\u043A\u0443\u0440\u0441">\u2039</button><button class="next" aria-label="\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u0440\u0430\u043A\u0443\u0440\u0441">\u203A</button></div></footer>
    <div role="status" class="notice">\u041E\u0442\u043A\u0440\u044B\u0432\u0430\u0435\u043C \u0434\u043E\u043B\u0438\u043D\u0443\u2026</div>`;
  root.querySelector("a").href = document.querySelector('meta[name="lwe-home"]')?.content || "?v=093";
  if (live) {
    const panel = document.createElement("details");
    panel.className = "live-panel";
    panel.innerHTML = '<summary>\u041F\u043E\u0441\u0435\u043B\u0435\u043D\u0438\u0435</summary><div class="live-stats"></div><div class="live-actions"><button class="live-pause" aria-label="\u041F\u0430\u0443\u0437\u0430">\u2161</button><button class="live-speed" aria-label="\u0421\u043A\u043E\u0440\u043E\u0441\u0442\u044C">\xD71</button><button class="live-step" aria-label="\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u0434\u0435\u043D\u044C">+ \u0434\u0435\u043D\u044C</button></div><small>\u041F\u0440\u043E\u0431\u043D\u044B\u0439 \u0440\u0435\u0436\u0438\u043C \xB7 \u0431\u0435\u0437 \u0437\u0430\u043F\u0438\u0441\u0438 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F</small>';
    root.append(panel);
    panel.querySelector(".live-pause").onclick = actions.pause;
    panel.querySelector(".live-speed").onclick = actions.speed;
    panel.querySelector(".live-step").onclick = actions.step;
  }
  document.body.append(root);
  try {
    const { startValley: startValley2 } = await Promise.resolve().then(() => (init_world_005_valley(), world_005_valley_exports));
    await startValley2(read, live);
  } catch (e) {
    root.dataset.status = "fallback";
    root.querySelector(".notice").textContent = "\u041F\u0430\u043D\u043E\u0440\u0430\u043C\u0430 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430. " + (new URLSearchParams(location.search).has("metrics") ? "\u041E\u0448\u0438\u0431\u043A\u0430: " + String(e?.message ?? e).slice(0, 200) + ". " : "") + "\u041A\u043D\u043E\u043F\u043A\u0430 \xAB\u041A\u043E\u043B\u043E\u043D\u0438\u044F\xBB \u043E\u0442\u043A\u0440\u043E\u0435\u0442 \u0431\u0430\u0437\u043E\u0432\u0443\u044E \u0432\u0435\u0440\u0441\u0438\u044E.";
    console.error(e);
  }
}
export {
  mountValley
};
