// world019/terrain.js
// LIVE WORLD ENGINE — MASTER-019B.2
// Non-Overlapping Rectilinear Outer-Ring Terrain Streamer with LOD Edge Stitching
// & Per-Frame Chunk Creation Budget (maxChunksPerFrame).

import * as T from '../../foundation/vendor/three.module.min.js';
import {
  TERRAIN_X_CUTS,
  TERRAIN_Z_CUTS,
  isCoreCell,
  coreOutsideDistance,
  expansionHeight019,
  stitchEdgeHeights
} from './math.js';

export {
  TERRAIN_X_CUTS,
  TERRAIN_Z_CUTS,
  isCoreCell,
  coreOutsideDistance,
  expansionHeight019,
  stitchEdgeHeights
};

import {groves} from '../continuity/groves.js'
import {laneClearance} from '../paths021/lanes.js'
import {woodland,mottled,onOuterTrail} from '../paths021/woods.js'
import {XX,ZZ,sample} from './lattice020.js'
const { hypot, max } = Math;

export function createTerrainStreamer019(scene, U, { legacyHeightFn = null, maxChunksPerFrame = 2 } = {}) {
  const mat = new T.MeshLambertMaterial({ vertexColors: true });
  const full=U?.nature021c
  const woods=full?groves(scene,mat):U?.roaming?woodland():null
  if(full){
    U.pathSeason=woods.season
    scene.userData.outerTrail=(x,z)=>coreOutsideDistance(x,z)>0||(!(x>-165&&x<73&&z>-82&&z<365)&&laneClearance(x,z)<1.24)
    scene.userData.continuity=true
  }else if(woods){scene.userData.outerTrail=onOuterTrail;U.pathSeason=woods.season;mottled(mat,woods.season)}
  const chunks = new Map();
  const color = new T.Color();
  const maxXIdx = TERRAIN_X_CUTS.length - 2;
  const maxZIdx = TERRAIN_Z_CUTS.length - 2;

  function cellCenter(ix, iz) {
    return [
      (TERRAIN_X_CUTS[ix] + TERRAIN_X_CUTS[ix + 1]) * 0.5,
      (TERRAIN_Z_CUTS[iz] + TERRAIN_Z_CUTS[iz + 1]) * 0.5
    ];
  }

  function desiredLod(ix, iz, ex, ez) {
    if (ix < 0 || ix > maxXIdx || iz < 0 || iz > maxZIdx || isCoreCell(ix, iz)) return 0;
    const [mx, mz] = cellCenter(ix, iz);
    const d = hypot(mx - ex, mz - ez);
    return d>170?0:1;
  }

  function buildChunk(ix, iz, seg, mask) {
    const x0 = TERRAIN_X_CUTS[ix], x1 = TERRAIN_X_CUTS[ix + 1];
    const z0 = TERRAIN_Z_CUTS[iz], z1 = TERRAIN_Z_CUTS[iz + 1];
    const xs=XX.filter(x=>x>=x0&&x<=x1),zs=ZZ.filter(z=>z>=z0&&z<=z1)
    const g=new T.PlaneGeometry(1,1,xs.length-1,zs.length-1)
    const pos=g.attributes.position,gridY=new Float32Array(pos.count)
    let k=0
    for(const z of zs)for(const x of xs){
      pos.setXYZ(k,x,0,z)
      gridY[k++]=sample(x,z)
    }
    const col = new Float32Array(pos.count * 3);
    for (let k = 0; k < pos.count; k++) {
      const py = gridY[k];
      pos.setY(k, py);
      color.setHex(py > 15 ? 0x706978 : py > 8.5 ? 0x567256 : 0x386b56);
      col[k * 3] = full?1:color.r; col[k * 3 + 1] = color.g; col[k * 3 + 2] = color.b;
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();

    const mesh = new T.Mesh(g, mat);
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    mesh.name = `world019-terrain-${ix}_${iz}`;
    woods?.populate?.(mesh,xs,zs,gridY)
    return mesh;
  }

  function update(eye,season,focus) {
    const measured=!!scene.userData.profile021c,start=measured?performance.now():0
    if(woods&&season)woods.season.value.fromArray(season.weights)
    const ex = eye.position.x, ez = eye.position.z;
    const span=full&&focus?eye.position.distanceTo(focus):0
    const radius=Math.min(265,Math.max(67,span*Math.max(.78,.44*eye.aspect)+49))
    const goal=scene.userData.previewTarget
    const active = new Set();
    const pending = [];

    for (let ix = 0; ix <= maxXIdx; ix++) {
      for (let iz = 0; iz <= maxZIdx; iz++) {
        const gap=p=>hypot(max(0,TERRAIN_X_CUTS[ix]-p.x,p.x-TERRAIN_X_CUTS[ix+1]),
                          max(0,TERRAIN_Z_CUTS[iz]-p.z,p.z-TERRAIN_Z_CUTS[iz+1]))
        const distance=span?gap(focus):Infinity
        const lod=span?Number(!isCoreCell(ix,iz)&&(distance<radius||(goal&&gap(goal)<45))):desiredLod(ix, iz, ex, ez);
        if (!lod) continue;
        const key = `${ix},${iz}`;
        active.add(key);

        const mask=0;
        const rec = chunks.get(key);
        if(!full&&woods&&rec&&focus){
          const span=Math.min(110,eye.position.distanceTo(focus))
          for(const o of rec.mesh.children){
            const q=o.boundingSphere,d=hypot(q.center.x-focus.x,q.center.z-focus.z)-q.radius
            o.visible=d<(o.userData.meadow?29:37+span*.43)&&(!o.userData.meadow||span<70)
          }
        }
        if (!rec || rec.lod !== lod || rec.mask !== mask) {
          const [mx, mz] = cellCenter(ix, iz);
          pending.push({key,ix,iz,lod,mask,dist:span?distance:hypot(
            max(0,TERRAIN_X_CUTS[ix]-ex,ex-TERRAIN_X_CUTS[ix+1]),
            max(0,TERRAIN_Z_CUTS[iz]-ez,ez-TERRAIN_Z_CUTS[iz+1]))});
        }
      }
    }

    pending.sort((a, b) => a.dist - b.dist);
    let builtThisFrame = 0;
    for (const job of pending) {
      if (builtThisFrame >= maxChunksPerFrame) break;
      const old = chunks.get(job.key);
      if (old) {
        scene.remove(old.mesh);
        old.mesh.geometry.dispose();
      }
      const mesh = buildChunk(job.ix, job.iz, job.lod, job.mask);
      scene.add(mesh);
      if(woods)mesh.children.forEach(o=>o.visible=false)
      chunks.set(job.key, { mesh, lod: job.lod, mask: job.mask });
      builtThisFrame++;
    }

    for (const [key, rec] of chunks.entries()) {
      if (!active.has(key)) {
        scene.remove(rec.mesh);
        rec.mesh.children.forEach(o=>o.dispose());rec.mesh.geometry.dispose();
        chunks.delete(key);
      }
    }

    const split=measured?performance.now():0
    const canopy=full?woods.update(eye,focus):null
    return {
      ...canopy,
      pendingUnload:null,
      terrainMs:measured?split-start:null,
      groveMs:measured&&full?performance.now()-split:null,
      activeChunks: chunks.size,
      builtThisFrame,
      pendingChunks: max(0, pending.length - builtThisFrame)
    };
  }

  function dispose() {
    for (const rec of chunks.values()) {
      scene.remove(rec.mesh);
      rec.mesh.children.forEach(o=>o.dispose());rec.mesh.geometry.dispose();
    }
    chunks.clear();
    if(full){delete scene.userData.continuity;delete scene.userData.canopy021c}
    if(woods)delete scene.userData.outerTrail;woods?.dispose();mat.dispose();
  }

  return { update, dispose };
}
