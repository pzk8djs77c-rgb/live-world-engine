// world019/seasons.js
// LIVE WORLD ENGINE — MASTER-019B.2
// Complete 4-Season Visual Realization (Spring blossoms, Summer fireflies,
// Autumn falling leaves, Winter snowflakes + Positioned Festive Garlands with setMatrixAt/setColorAt).

import * as T from '../../foundation/vendor/three.module.min.js';
import { CARAVAN_ROUTES_019 } from './biomes.js';
import { expansionHeight019 } from './math.js';

const { sin, cos, PI } = Math;
const lcg = seed => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);

export function createSeasonController019(scene, U, { legacyHeightFn = null } = {}) {
  const rand = lcg(19044);
  const group = new T.Group();
  group.name = 'world019-seasons';
  scene.add(group);

  const disposables = { geos: [], mats: [] };
  const dummy = new T.Object3D();
  const col = new T.Color();

  // 1. WINTER: Positioned Festive Garlands draped along all 7 Caravan Waystations (56 bulbs)
  const bulbGeo = new T.SphereGeometry(0.16, 6, 6);
  const bulbMat = new T.MeshBasicMaterial({ color: 0xffffff });
  disposables.geos.push(bulbGeo);
  disposables.mats.push(bulbMat);

  const garlandPositions = [];
  const festiveColors = [0xffd166, 0xff6b57, 0x70e8c8, 0xffb733];
  for (const route of CARAVAN_ROUTES_019) {
    const ws = route.waystation;
    if (!ws) continue;
    const wy = expansionHeight019(ws.x, ws.z, legacyHeightFn);
    for (let k = 0; k < 8; k++) {
      const f = k / 7 - 0.5;
      const [[x,z],[a,b]]=route.points, yaw=Math.atan2(a-x,b-z);
      const gx=ws.x+f*3.4*cos(yaw)+1.25*sin(yaw);
      const gz=ws.z-f*3.4*sin(yaw)+1.25*cos(yaw);
      const gy = wy + 2.55 - (1 - (f * 2) ** 2) * 0.35;
      garlandPositions.push({ x: gx, y: gy, z: gz, color: festiveColors[k % festiveColors.length] });
    }
  }
  const festive = new T.InstancedMesh(bulbGeo, bulbMat, garlandPositions.length);
  festive.name = 'world019-winter-garlands';
  garlandPositions.forEach((p, i) => {
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    festive.setMatrixAt(i, dummy.matrix);
    col.setHex(p.color);
    festive.setColorAt(i, col);
  });
  festive.instanceMatrix.needsUpdate = true;
  if (festive.instanceColor) festive.instanceColor.needsUpdate = true;
  festive.visible = false;
  group.add(festive);

  // 2. SPRING: Blooming Blossom Clusters (84 instances around waystations)
  const blossomGeo = new T.DodecahedronGeometry(0.24, 0);
  const blossomMat = new T.MeshLambertMaterial({ color: 0xffffff });
  disposables.geos.push(blossomGeo);
  disposables.mats.push(blossomMat);

  const blossomPalette = [0xffb7c5, 0xffe484, 0xf2a6ff, 0xfff5d6];
  const blossomCount = 84;
  const blossoms = new T.InstancedMesh(blossomGeo, blossomMat, blossomCount);
  blossoms.name = 'world019-spring-blossoms';
  let bIdx = 0;
  for (const route of CARAVAN_ROUTES_019) {
    const ws = route.waystation;
    if (!ws) continue;
    for (let k = 0; k < 12 && bIdx < blossomCount; k++) {
      const a = rand() * PI * 2, r = 4.6 + rand() * 5.0;
      const bx = ws.x + cos(a) * r, bz = ws.z + sin(a) * r;
      const by = expansionHeight019(bx, bz, legacyHeightFn) + 0.16;
      dummy.position.set(bx, by, bz);
      dummy.scale.setScalar(0.7 + rand() * 0.7);
      dummy.updateMatrix();
      blossoms.setMatrixAt(bIdx, dummy.matrix);
      col.setHex(blossomPalette[bIdx % blossomPalette.length]);
      blossoms.setColorAt(bIdx, col);
      bIdx++;
    }
  }
  blossoms.instanceMatrix.needsUpdate = true;
  if (blossoms.instanceColor) blossoms.instanceColor.needsUpdate = true;
  blossoms.visible = false;
  group.add(blossoms);

  // 3. Camera-Local Seasonal Particle Cloud (Spring petals / Summer fireflies / Autumn leaves / Winter snow)
  const particleCount = 120;
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (rand() - 0.5) * 44;
    pPos[i * 3 + 1] = rand() * 14;
    pPos[i * 3 + 2] = (rand() - 0.5) * 44;
  }
  const pGeo = new T.BufferGeometry();
  pGeo.setAttribute('position', new T.BufferAttribute(pPos, 3));
  const pMat = new T.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0.8, depthWrite: false });
  disposables.geos.push(pGeo);
  disposables.mats.push(pMat);
  const particles = new T.Points(pGeo, pMat);
  particles.name = 'world019-season-particles';
  particles.frustumCulled = false;
  group.add(particles);

  function update(season, night = 0, eye = null) {
    const spring = season?.spring ?? 0;
    const autumn = season?.autumn ?? 0;
    const snow = season?.snow ?? 0;

    const mode = snow > 0.35 ? 'winter' : autumn > 0.35 ? 'autumn' : spring > 0.35 ? 'spring' : 'summer';
    festive.visible = mode === 'winter';
    blossoms.visible = mode === 'spring';

    particles.visible=!!eye && (eye.position.x < -284.05 || eye.position.x>258.7 || eye.position.z < -159.25 || eye.position.z>460.2);
    if (eye) {
      particles.position.set(eye.position.x, Math.max(0, eye.position.y - 6), eye.position.z);
    }
    if (mode === 'winter') {
      pMat.color.setHex(0xe8f4ff);
      pMat.opacity = 0.85;
    } else if (mode === 'autumn') {
      pMat.color.setHex(0xd98a36);
      pMat.opacity = 0.78;
    } else if (mode === 'summer') {
      pMat.color.setHex(0xffe066);
      pMat.opacity = 0.25 + night * 0.65;
    } else {
      pMat.color.setHex(0xffc9d9);
      pMat.opacity = 0.65;
    }

    return {
      mode,
      garlandCount: garlandPositions.length,
      blossomCount: bIdx,
      festiveVisible: festive.visible,
      blossomsVisible: blossoms.visible,
      particlesVisible: particles.visible
    };
  }

  function dispose() {
    group.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
    scene.remove(group);
    disposables.geos.forEach(g => g.dispose());
    disposables.mats.forEach(m => m.dispose());
  }

  return { update, dispose, garlandPositions };
}
