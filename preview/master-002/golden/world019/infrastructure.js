// world019/infrastructure.js
// LIVE WORLD ENGINE — MASTER-019B.2
// Visible 3D Caravan Roads with Curbs, Angled Signposts & Real Caravan Waystation Stops.

import {mottled} from '../paths021/woods.js'
import {createRoads} from '../paths021/roads.js'
import * as T from '../../foundation/vendor/three.module.min.js';
import { CARAVAN_ROUTES_019,spurs020 } from './biomes.js';
import { expansionHeight019 } from './math.js';

const { hypot, atan2, cos, sin } = Math;

export function createInfrastructure019(scene, U, placement, legacyHeightFn = null) {
  if(U?.roads021c)return createRoads(scene,U,placement,legacyHeightFn)
  const group = new T.Group();
  group.name = 'world019-infrastructure';
  scene.add(group);

  const disposables = { geos: [], mats: [] };
  const roadMat = new T.MeshLambertMaterial({
    vertexColors: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2
  });
  if(U?.pathSeason)mottled(roadMat,U.pathSeason,true)
  const woodMat = new T.MeshLambertMaterial({ color: 0x6b442a });
  const roofMat = new T.MeshLambertMaterial({ color: 0x8f4336 });
  const crateMat = new T.MeshLambertMaterial({ color: 0xa67848 });
  const glowMat = new T.MeshBasicMaterial({ color: 0xffb84d });
  disposables.mats.push(roadMat, woodMat, roofMat, crateMat, glowMat);

  // 1. Visible 3D Road Ribbons along every caravan route
  const rPos = [], rCol = [], rIdx = [];
  const cCenter = new T.Color(0xc2a174);
  const cEdge = new T.Color(0x8a755c);

  for (const route of [...CARAVAN_ROUTES_019,...spurs020]) {
    if(U?.castle021&&route.points[0][0]===-435&&route.points[0][1]===130)continue
    const hw = route.width * 0.5;
    const pts = [];
    for (let i = 1; i < route.points.length; i++) {
      const [ax, az] = route.points[i - 1], [bx, bz] = route.points[i];
      const steps = Math.max(2, Math.ceil(hypot(bx - ax, bz - az) / .8));
      for (let s = (i === 1 ? 0 : 1); s <= steps; s++) {
        const t = s / steps;
        pts.push([ax + (bx - ax) * t, az + (bz - az) * t]);
      }
    }

    const base = rPos.length / 3;
    for (let i = 0; i < pts.length; i++) {
      const [x, z] = pts[i];
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(pts.length - 1, i + 1)];
      const dx = next[0] - prev[0], dz = next[1] - prev[1];
      const len = hypot(dx, dz) || 1;
      const nx = -dz / len, nz = dx / len;

      const offsets = [-hw, 0, hw];
      for (let k = 0; k < 3; k++) {
        const vx = x + nx * offsets[k];
        const vz = z + nz * offsets[k];
        const vy = expansionHeight019(vx, vz, legacyHeightFn) + (k === 1 ? 0.08 : 0.03);
        const col = k === 1 ? cCenter : cEdge;
        rPos.push(vx, vy, vz);
        rCol.push(col.r, col.g, col.b);
      }
      if (i > 0) {
        const p0 = base + (i - 1) * 3;
        const c0 = base + i * 3;
        rIdx.push(p0, p0 + 1, c0, p0 + 1, c0 + 1, c0);
        rIdx.push(p0 + 1, p0 + 2, c0 + 1, p0 + 2, c0 + 2, c0 + 1);
      }
    }
  }

  const roadGeo = new T.BufferGeometry();
  roadGeo.setAttribute('position', new T.Float32BufferAttribute(rPos, 3));
  roadGeo.setAttribute('color', new T.Float32BufferAttribute(rCol, 3));
  roadGeo.setIndex(rIdx);
  roadGeo.computeVertexNormals();
  roadGeo.computeBoundingSphere();
  disposables.geos.push(roadGeo);
  const roadMesh = new T.Mesh(roadGeo, roadMat);
  roadMesh.receiveShadow = true;
  roadMesh.name = 'world019-caravan-roads';
  group.add(roadMesh);

  // 2. Signposts at route junctions + Real Caravan Waystations
  const postGeo = new T.CylinderGeometry(0.08, 0.10, 2.3, 6);
  postGeo.translate(0, 1.15, 0);
  const boardGeo = new T.BoxGeometry(0.95, 0.24, 0.07);
  const shelterPostGeo = new T.CylinderGeometry(0.11, 0.13, 2.5, 6);
  shelterPostGeo.translate(0, 1.25, 0);
  const awningGeo = new T.BoxGeometry(3.6, 0.16, 2.6);
  const crateGeo = new T.BoxGeometry(0.75, 0.70, 0.75);
  const lanternGeo = new T.OctahedronGeometry(0.18, 0);
  disposables.geos.push(postGeo, boardGeo, shelterPostGeo, awningGeo, crateGeo, lanternGeo);

  const waystations = [];
  const signposts = [];

  for (const route of CARAVAN_ROUTES_019) {
    const [sx, sz] = route.points[0];
    const [nx, nz] = route.points[1];
    const yaw = atan2(nx - sx, nz - sz);
    const px = sx + 8*sin(yaw) - cos(yaw) * (route.width * 0.5 + 1.1);
    const pz = sz + 8*cos(yaw) + sin(yaw) * (route.width * 0.5 + 1.1);
    const py = expansionHeight019(px, pz, legacyHeightFn);

    const signGrp = new T.Group();
    signGrp.position.set(px, py, pz);
    const post = new T.Mesh(postGeo, woodMat);
    const board = new T.Mesh(boardGeo, crateMat);
    board.position.set(0, 1.95, 0);
    board.rotation.y = yaw;
    signGrp.add(post, board);
    group.add(signGrp);
    placement.register(route.id,px,pz,.45,"sign");
    signposts.push({ routeId: route.id, x: px, z: pz });

    const ws = route.waystation;
    if (ws && placement.canPlace(ws.x, ws.z, ws.radius, { minRoadClearance: 1.0 })) {
      placement.register(ws.id, ws.x, ws.z, ws.radius, 'waystation');
      const wy = expansionHeight019(ws.x, ws.z, legacyHeightFn);
      const wsGrp = new T.Group();
      wsGrp.name = `world019-${ws.id}`;
      wsGrp.position.set(ws.x, wy, ws.z);
      wsGrp.rotation.y = yaw;

      for (const ox of [-1.5, 1.5]) {
        for (const oz of [-1.0, 1.0]) {
          const sp = new T.Mesh(shelterPostGeo, woodMat);
          sp.position.set(ox, 0, oz);
          wsGrp.add(sp);
        }
      }
      const awning = new T.Mesh(awningGeo, roofMat);
      awning.position.set(0, 2.55, 0);
      awning.rotation.x = 0.14;
      wsGrp.add(awning);

      const c1 = new T.Mesh(crateGeo, crateMat);
      c1.position.set(-0.9, 0.35, -0.3);
      const c2 = new T.Mesh(crateGeo, crateMat);
      c2.position.set(-0.1, 0.35, -0.45);
      c2.rotation.y = 0.35;
      const lantern = new T.Mesh(lanternGeo, glowMat);
      lantern.position.set(1.5, 2.25, 1.0);
      wsGrp.add(c1, c2, lantern);

      group.add(wsGrp);
      waystations.push({ id: ws.id, x: ws.x, y: wy, z: ws.z, group: wsGrp });
    }
  }

  function update(eye) {
    const ex = eye.position.x, ez = eye.position.z;
    for (const w of waystations) {
      w.group.visible = hypot(w.x - ex, w.z - ez) < 170;
    }
    return { roadSegments: rIdx.length / 6, waystations: waystations.length, signposts: signposts.length };
  }

  function dispose() {
    scene.remove(group);
    disposables.geos.forEach(g => g.dispose());
    disposables.mats.forEach(m => m.dispose());
  }

  return { group, update, dispose, waystations, signposts };
}
