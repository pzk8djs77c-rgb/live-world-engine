// world019/magic_forest.js
// LIVE WORLD ENGINE — MASTER-019B.2
// Dedicated Magic Forest: Ancient Multi-Lobe Trees, Glowing Mushrooms,
// Real Abandoned Gothic Ruins, Visible Winding Forest Trails (innerTrails) & Animated Wisps.

import * as T from '../../foundation/vendor/three.module.min.js';
import { BIOMES_019 } from './biomes.js';
import { expansionHeight019 } from './math.js';

const { sin, cos, hypot, PI } = Math;
const lcg = seed => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);

export function createMagicForest019(scene, U, placement, legacyHeightFn = null) {
  const biome = BIOMES_019.magic_forest;
  const [cx, cz] = biome.center;
  const rand = lcg(19001);
  const group = new T.Group();
  group.name = 'world019-magic-forest';
  scene.add(group);

  const disposables = { geos: [], mats: [] };

  // 1. Abandoned Gothic Stone Ruins at ruinsCenter (registered BEFORE trees so zero overlap)
  const [rx, rz] = biome.ruinsCenter;
  const ry = expansionHeight019(rx, rz, legacyHeightFn);
  placement.register('mf_abandoned_ruins', rx, rz, biome.ruinsRadius, 'magic_ruins');

  const ruinsMat = new T.MeshLambertMaterial({ color: 0x6b7578 });
  const mossMat = new T.MeshLambertMaterial({ color: 0x3f6e52 });
  const runeGlowMat = new T.MeshBasicMaterial({ color: 0x5afdd4 });
  disposables.mats.push(ruinsMat, mossMat, runeGlowMat);

  const ruinsGroup = new T.Group();
  ruinsGroup.name = 'world019-magic-ruins';
  ruinsGroup.position.set(rx, ry, rz);

  const dais1 = new T.CylinderGeometry(5.2, 5.8, 0.55, 10);
  const dais2 = new T.CylinderGeometry(3.6, 4.1, 0.45, 10);
  const altarGeo = new T.BoxGeometry(1.6, 1.1, 1.1);
  const runeGeo = new T.OctahedronGeometry(0.42, 0);
  const colGeo = new T.CylinderGeometry(0.42, 0.50, 4.2, 8);
  const archSpanGeo = new T.BoxGeometry(8.6, 0.55, 0.75);
  disposables.geos.push(dais1, dais2, altarGeo, runeGeo, colGeo, archSpanGeo);

  const mD1 = new T.Mesh(dais1, ruinsMat); mD1.position.y = 0.25;
  const mD2 = new T.Mesh(dais2, mossMat); mD2.position.y = 0.72;
  const mAlt = new T.Mesh(altarGeo, ruinsMat); mAlt.position.y = 1.45;
  const mRune = new T.Mesh(runeGeo, runeGlowMat); mRune.position.y = 2.45;
  ruinsGroup.add(mD1, mD2, mAlt, mRune);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2;
    const colMesh = new T.Mesh(colGeo, ruinsMat);
    const broken = i === 2 || i === 5;
    colMesh.scale.y = broken ? 0.52 : 1.0;
    colMesh.position.set(cos(a) * 8.2, broken ? 1.05 : 2.1, sin(a) * 8.2);
    ruinsGroup.add(colMesh);
  }
  for (const ang of [PI/6, 7*PI/6]) {
    const lintel = new T.Mesh(archSpanGeo, ruinsMat);
    lintel.position.set(cos(ang) * 7.1, 4.25, sin(ang) * 7.1);
    lintel.rotation.y = -ang + PI * 0.5;
    ruinsGroup.add(lintel);
  }
  group.add(ruinsGroup);

  // 2. Visible Winding Forest Trails (stepping-stone ribbons along biome.innerTrails)
  const stoneGeo = new T.CylinderGeometry(0.65, 0.78, 0.14, 7);
  const trailMat = new T.MeshLambertMaterial({ color: 0x7b8884 });
  disposables.geos.push(stoneGeo);
  disposables.mats.push(trailMat);

  const trailStones = [];
  for (const tr of biome.innerTrails) {
    for (let i = 1; i < tr.points.length; i++) {
      const [ax, az] = tr.points[i - 1], [bx, bz] = tr.points[i];
      const steps = Math.max(3, Math.ceil(hypot(bx - ax, bz - az) / 2.2));
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const x = ax + (bx - ax) * t + (rand() - 0.5) * 0.45;
        const z = az + (bz - az) * t + (rand() - 0.5) * 0.45;
        trailStones.push({ x, z, y: expansionHeight019(x, z, legacyHeightFn) + 0.05, r: 0.75 + rand() * 0.45 });
      }
    }
  }
  const trailMesh = new T.InstancedMesh(stoneGeo, trailMat, trailStones.length);
  const dummy = new T.Object3D();
  trailStones.forEach((st, i) => {
    dummy.position.set(st.x, st.y, st.z);
    dummy.rotation.set(0, rand() * PI * 2, 0);
    dummy.scale.set(st.r, 1, st.r * 0.85);
    dummy.updateMatrix();
    trailMesh.setMatrixAt(i, dummy.matrix);
  });
  trailMesh.instanceMatrix.needsUpdate = true;
  trailMesh.name = 'world019-magic-trails';
  group.add(trailMesh);

  // 3. Ancient Massive Trees
  const trunkGeo = new T.CylinderGeometry(0.44, 1.05, 6.4, 7);
  trunkGeo.translate(0, 3.1, 0);
  const crownGeo = new T.DodecahedronGeometry(3.3, 1);
  crownGeo.scale(1.18, 0.76, 1.18);
  crownGeo.translate(0, 6.9, 0);
  const trunkMat = new T.MeshLambertMaterial({ color: 0x47353c });
  const crownMat = new T.MeshLambertMaterial({ color: 0x2d7a68 });
  disposables.geos.push(trunkGeo, crownGeo);
  disposables.mats.push(trunkMat, crownMat);

  const treePts = [];
  for (let i = 0; i < 610; i++) {
    const a = rand() * PI * 2;
    const r = 14 + rand() * (biome.radius - 20);
    const x = cx + cos(a) * r, z = cz + sin(a) * r;
    if (!placement.canPlace(x, z, 3.6)) continue;
    placement.register(`mf_tree_${i}`, x, z, 3.4, 'ancient_tree');
    treePts.push({ x, z, s: 0.85 + rand() * 0.75, yaw: rand() * PI * 2 });
  }

  const trunks = new T.InstancedMesh(trunkGeo, trunkMat, Math.max(1, treePts.length));
  const crowns = new T.InstancedMesh(crownGeo, crownMat, Math.max(1, treePts.length));
  const col = new T.Color();
  const canopyPalette = [0x246b5c, 0x2f7d67, 0x3b6c78, 0x458062];

  treePts.forEach((p, i) => {
    const y = expansionHeight019(p.x, p.z, legacyHeightFn) - 0.3;
    dummy.position.set(p.x, y, p.z);
    dummy.rotation.set(0, p.yaw, 0);
    dummy.scale.set(p.s, p.s * (0.9 + (i % 3) * 0.12), p.s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    crowns.setMatrixAt(i, dummy.matrix);
    col.setHex(canopyPalette[i % canopyPalette.length]);
    crowns.setColorAt(i, col);
  });
  trunks.count = treePts.length;
  crowns.count = treePts.length;
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  group.add(trunks, crowns);

  // 4. Glowing Mushrooms & Enchanted Flora
  const capGeo = new T.ConeGeometry(0.45, 0.35, 7);
  capGeo.translate(0, 0.42, 0);
  const glowMat = new T.MeshBasicMaterial({ color: 0x5afdd4 });
  disposables.geos.push(capGeo);
  disposables.mats.push(glowMat);

  const mushCount = 140;
  const mushrooms = new T.InstancedMesh(capGeo, glowMat, mushCount);
  for (let i = 0; i < mushCount; i++) {
    const a = rand() * PI * 2, r = 6 + rand() * (biome.radius - 14);
    const x = cx + cos(a) * r, z = cz + sin(a) * r;
    const y = expansionHeight019(x, z, legacyHeightFn);
    dummy.position.set(x, y, z);
    dummy.rotation.set((rand() - 0.5) * 0.25, rand() * PI * 2, (rand() - 0.5) * 0.25);
    dummy.scale.setScalar(0.5 + rand() * 0.9);
    dummy.updateMatrix();
    mushrooms.setMatrixAt(i, dummy.matrix);
  }
  mushrooms.instanceMatrix.needsUpdate = true;
  group.add(mushrooms);

  // 5. Magical Forest Wisps (GPU Points)
  const wispPos = new Float32Array(90 * 3);
  for (let i = 0; i < 90; i++) {
    const a = rand() * PI * 2, r = rand() * (biome.radius * 0.82);
    const x = cx + cos(a) * r, z = cz + sin(a) * r;
    wispPos[i * 3] = x;
    wispPos[i * 3 + 1] = expansionHeight019(x, z, legacyHeightFn) + 1.2 + rand() * 3.5;
    wispPos[i * 3 + 2] = z;
  }
  const wispGeo = new T.BufferGeometry();
  wispGeo.setAttribute('position', new T.BufferAttribute(wispPos, 3));
  const wispMat = new T.PointsMaterial({ color: 0x7affea, size: 0.45, transparent: true, opacity: 0.85, depthWrite: false });
  disposables.geos.push(wispGeo);
  disposables.mats.push(wispMat);
  const wisps = new T.Points(wispGeo, wispMat);
  group.add(wisps);

  const cAutumn = new T.Color(0xc98a3b);
  const cWinter = new T.Color(0xa8c9d9);

  const matrices=trunks.instanceMatrix.array.slice()
  const occluded=new Set()
  function update(eye, season, night, time = 0,focus=null) {
    const d = hypot(eye.position.x - cx, eye.position.z - cz);
    group.visible = d < biome.radius + 140;
    if (!group.visible) return;
    if(focus){
      const dx=focus.x-eye.position.x,dz=focus.z-eye.position.z
      for(let i=0;i<treePts.length;i++){
        const {x,z,s}=treePts[i]
        const t=Math.max(0,Math.min(1,((x-eye.position.x)*dx+(z-eye.position.z)*dz)/(dx*dx+dz*dz||1)))
        const y=eye.position.y+(focus.y-eye.position.y)*t
        const hide=y<matrices[16*i+13]+11*s &&
          hypot(x-eye.position.x-t*dx,z-eye.position.z-t*dz)<5.5*s
        if(occluded.has(i)===hide)continue
        if(hide)occluded.add(i);else occluded.delete(i)
        dummy.matrix.fromArray(matrices,16*i)
        if(hide)dummy.matrix.elements[13]-=60
        for(const m of [trunks,crowns]){m.setMatrixAt(i,dummy.matrix);m.instanceMatrix.needsUpdate=true}
      }
    }
    wispMat.opacity = 0.25 + night * 0.70;
    mRune.position.y = 2.45 + sin(time * 2.0) * 0.22;
    mRune.rotation.y = time * 0.9;
    if (season) {
      crownMat.color.setHex(0x2d7a68)
        .lerp(cAutumn, (season.autumn || 0) * 0.65)
        .lerp(cWinter, (season.snow || 0) * 0.72);
    }
  }

  function dispose() {
    group.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
    scene.remove(group);
    disposables.geos.forEach(g => g.dispose());
    disposables.mats.forEach(m => m.dispose());
  }

  return {
    group,
    update,
    dispose,
    treeCount: treePts.length,
    trailStoneCount: trailStones.length,
    hasRuins: true
  };
}
