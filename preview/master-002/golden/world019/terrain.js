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
import {XX,ZZ,sample,streaming,predictor,coverage} from './lattice020.js'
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

  const streamed=full&&streaming,tiles=[],advance=predictor()
  const slice=(a,cuts)=>cuts.slice(1).map((b,i)=>a.filter(x=>x>=cuts[i]&&x<=b))
  const xsByCell=slice(XX,TERRAIN_X_CUTS),zsByCell=slice(ZZ,TERRAIN_Z_CUTS)
  for(let ix=0;ix<=maxXIdx;ix++)for(let iz=0;iz<=maxZIdx;iz++){
    if(isCoreCell(ix,iz))continue
    const xs=xsByCell[ix],zs=zsByCell[iz]
    tiles.push({ix,iz,xs,zs,key:ix+','+iz,edge(p){
      return hypot(max(0,xs[0]-p.x,p.x-xs.at(-1)),max(0,zs[0]-p.z,p.z-zs.at(-1)))
    }})
  }
  const cover=streamed?coverage(scene,mat,tiles,sample,true):null
  const queue=[],cache=new Map()
  let tick=0,partial=null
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

  function buildChunk(ix, iz, prepared) {
    const xs=xsByCell[ix],zs=zsByCell[iz]
    const g=new T.PlaneGeometry(1,1,xs.length-1,zs.length-1)
    const pos=g.attributes.position,gridY=prepared||new Float32Array(pos.count)
    const col = new Float32Array(pos.count * 3);
    if(full)col.fill(1)
    let k=0
    for(const z of zs)for(const x of xs){
      const py=prepared?gridY[k]:gridY[k]=sample(x,z)
      pos.setXYZ(k,x,py,z)
      if(!full){
        color.setHex(py > 15 ? 0x706978 : py > 8.5 ? 0x567256 : 0x386b56)
        color.toArray(col,k*3)
      }
      k++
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
    tick++;queue.length=0;cover?.reset()
    const ahead=streamed&&span?advance(focus):null
    let cancelled=0,restored=0
    for(const tile of tiles){
      const {ix,iz,key,edge}=tile
      const d=span?edge(focus):edge(eye.position)
      const visible=span?d<radius:desiredLod(ix,iz,ex,ez)
      const pre=goal&&span?edge(goal):Infinity
      const predicted=ahead?edge(ahead):Infinity
      const wanted=visible||pre<45||predicted<radius
      const rec=chunks.get(key)
      if(!wanted){
        if(tile.pending)cancelled++
        tile.pending=false;tile.waiting=false
        if(rec){
          scene.remove(rec.mesh);chunks.delete(key)
          if(streamed){rec.tick=tick;cache.set(key,rec)}
          else release(rec)
        }
        continue
      }
      if(!rec&&!cache.has(key)){
        tile.dist=streamed?Math.min(d,pre<45?pre+24:Infinity,predicted+8):d
        tile.visible=visible;tile.pending=true;tile.distance=d
        queue.push(tile)
      }else{
        const item=rec||cache.get(key)
        if(!rec){restored++;cache.delete(key);chunks.set(key,item);scene.add(item.mesh)}
        item.mesh.visible=!!visible||!streamed
        if(!full&&woods&&focus){
          const zoom=Math.min(110,eye.position.distanceTo(focus))
          for(const o of item.mesh.children){
            const q=o.boundingSphere,d=hypot(q.center.x-focus.x,q.center.z-focus.z)-q.radius
            o.visible=d<(o.userData.meadow?29:37+zoom*.43)&&(!o.userData.meadow||zoom<70)
          }
        }
      }
    }
    queue.sort((a,b)=>a.dist-b.dist)
    let builtThisFrame=0,budget=2100,covered=0
    if(partial&&!partial.tile.pending)partial=null
    for(const tile of queue){
      if(builtThisFrame>=maxChunksPerFrame)break
      const {xs,zs,ix,iz,key}=tile
      let ready
      if(streamed){
        // Keep only one partial tile. Newly visible nearby cells can preempt
        // a speculative job, but jitter at a boundary must not starve it.
        if(partial&&partial.tile!==tile){
          if(partial.tile.dist<=tile.dist+6)continue
          partial=null
        }
        partial??={tile,k:0,data:new Float32Array(xs.length*zs.length)}
        const stop=Math.min(partial.data.length,partial.k+budget)
        budget-=stop-partial.k
        for(let k=partial.k;k<stop;k++)partial.data[k]=sample(xs[k%xs.length],zs[Math.floor(k/xs.length)])
        partial.k=stop
        if(stop<partial.data.length)break
        ready=partial.data;partial=null
      }
      const mesh=buildChunk(ix,iz,ready)
      mesh.visible=!!tile.visible||!streamed
      if(tile.waiting&&tile.distance>38)cover?.refine(tile,mesh.geometry)
      scene.add(mesh);tile.pending=false;tile.waiting=false
      if(woods)mesh.children.forEach(o=>o.visible=false)
      chunks.set(key,{mesh});builtThisFrame++
    }
    if(cover){
      for(const tile of queue)if(tile.pending&&tile.visible){
        tile.waiting=true;covered++;cover.include(tile)
      }
      cover.finish()
    }
    let released=0
    for(const [key,rec] of cache){
      if(cache.size<=10&&(tick-rec.tick<=30||released>=2))break
      release(rec);cache.delete(key);released++
    }
    const split=measured?performance.now():0
    const canopy=full?woods.update(eye,focus):null
    return {
      ...canopy,
      pendingUnload:streamed?cache.size:null,covered,cancelled,restored,released,
      terrainMs:measured?split-start:null,
      groveMs:measured&&full?performance.now()-split:null,
      activeChunks: chunks.size,
      builtThisFrame,
      pendingChunks: max(0, queue.length - builtThisFrame)
    };
  }

  function release(rec){
    cover?.cancel(rec.mesh.geometry)
    for(const o of rec.mesh.children)o.dispose?.()
    rec.mesh.geometry.dispose()
  }
  function dispose() {
    for(const rec of cache.values())release(rec)
    cache.clear();cover?.dispose();partial=null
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
