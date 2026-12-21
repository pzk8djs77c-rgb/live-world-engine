// creatureart019/adapter.js
// LIVE WORLD ENGINE — MASTER-019D
// Read-Only MASTER-019C.1 Integration Adapter with 3-Level LOD, Model Pools & Resource Cleanup.

import * as T from '../foundation/vendor/three.module.min.js';
import { normalizeCreatureSnapshot, selectLodLevel } from './spec.js';
import { ResourcePool019D } from './materials.js';
import { buildDragonModel, buildWerewolfModel, buildVampireModel } from './models_hero.js';
import { buildUndeadModel, buildKnightModel, buildMageModel } from './models_folk.js';
import {
  buildForestSpiritModel,
  createFireflyBatch,
  buildFairyAnimalModel,
  buildHiddenCreatureModel
} from './models_forest.js';
import { ParticlePool019D, animateCreatureInstance } from './animator.js';
import { CreatureAudio019D } from './audio.js';

const { hypot, sin } = Math;

export function createCreatureArt019(scene, { maxFireflies = 128, maxParticles = 160 } = {}) {
  const pool = new ResourcePool019D();
  const rootGroup = new T.Group();
  rootGroup.name = 'creatureart019_root';
  scene.add(rootGroup);

  const fireflies = createFireflyBatch(pool, maxFireflies);
  rootGroup.add(fireflies);

  const particles = new ParticlePool019D(rootGroup, pool, maxParticles);
  const audio = new CreatureAudio019D({ maxVoices: 6 });

  const activeModels = new Map();
  const dummy = new T.Object3D();
  const tmpCol = new T.Color();

  function buildByKind(kind, id) {
    if (kind === 'dragon') return buildDragonModel(pool, id);
    if (kind === 'werewolf') return buildWerewolfModel(pool, id);
    if (kind === 'vampire') return buildVampireModel(pool, id);
    if (kind === 'undead') return buildUndeadModel(pool, id);
    if (kind === 'knight') return buildKnightModel(pool, id);
    if (kind === 'mage') return buildMageModel(pool, id);
    if (kind === 'fairy_animal') return buildFairyAnimalModel(pool, id);
    if (kind === 'hidden_creature') return buildHiddenCreatureModel(pool, id);
    return buildForestSpiritModel(pool, id);
  }

  function applyLod(entry, lod) {
    entry.lod = lod;
    entry.model.root.visible = lod < 3;
    // LOD1/LOD2 simplify subtle secondary details without sudden popping
    const p = entry.model.parts;
    if (p.hoard) p.hoard.visible = lod <= 1 && p.hoard.visible;
    if (p.book) p.book.visible = lod === 0 && p.book.visible;
  }

  // Consumes MASTER-019C.1 creature snapshots in read-only mode
  function update(creatures = [], eye = null, dt = 0.016, time = 0, forcedLod = null) {
    const ex = eye?.position?.x ?? 0;
    const ez = eye?.position?.z ?? 0;
    const seen = new Set();
    let fireflyCount = 0;
    let renderedCount = 0;

    for (let i = 0; i < creatures.length; i++) {
      const snap = normalizeCreatureSnapshot(creatures[i]);
      if (!snap.visible || snap.inside) continue;

      if (snap.kind === 'firefly') {
        if (fireflyCount < maxFireflies) {
          const glow = 0.65 + sin(time * 4.0 + snap.glowPhase) * 0.35;
          dummy.position.set(snap.position[0], snap.position[1] + 0.6, snap.position[2]);
          dummy.scale.setScalar(0.75 + glow * 0.55);
          dummy.updateMatrix();
          fireflies.setMatrixAt(fireflyCount, dummy.matrix);
          tmpCol.setHex(snap.glow > 0.7 ? 0x7affea : 0xffe875);
          fireflies.setColorAt(fireflyCount, tmpCol);
          fireflyCount++;
        }
        continue;
      }

      seen.add(snap.id);
      let entry = activeModels.get(snap.id);
      if (!entry || entry.kind !== snap.kind) {
        if (entry) rootGroup.remove(entry.model.root);
        const model = buildByKind(snap.kind, snap.id);
        rootGroup.add(model.root);
        entry = { id: snap.id, kind: snap.kind, model, lod: 0, initialized: false };
        activeModels.set(snap.id, entry);
      }

      const dist = hypot(snap.position[0] - ex, snap.position[2] - ez);
      const lod = forcedLod !== null ? forcedLod : selectLodLevel(dist, entry.lod);
      applyLod(entry, lod);
      if (lod < 3) {
        animateCreatureInstance(entry, snap, dt, time, lod === 0 ? particles : null);
        renderedCount++;
      }
    }

    // Hide stale entries not in current frame
    for (const [id, entry] of activeModels.entries()) {
      if (!seen.has(id)) entry.model.root.visible = false;
    }

    fireflies.count = fireflyCount;
    fireflies.instanceMatrix.needsUpdate = true;
    if (fireflies.instanceColor) fireflies.instanceColor.needsUpdate = true;
    const activeParticles = particles.update(dt);

    return {
      renderedModels: renderedCount,
      fireflies: fireflyCount,
      activeParticles,
      pool: pool.stats()
    };
  }

  function dispose() {
    particles.dispose(rootGroup);
    audio.dispose();
    scene.remove(rootGroup);
    activeModels.clear();
    pool.dispose();
  }

  return { update, dispose, audio, rootGroup };
}
