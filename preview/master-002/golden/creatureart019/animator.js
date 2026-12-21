// creatureart019/animator.js
// LIVE WORLD ENGINE — MASTER-019D
// Smooth Animation State Machine, Motion Interpolation & Pooled Particle Emitter (InstancedMesh).

import * as T from '../../foundation/vendor/three.module.min.js';
import {
  phaseOffsetForId,
  werewolfMorphWeights,
  vampireSwarmBlend,
  undeadEmergenceOffset
} from './spec.js';

const { sin, cos, atan2, PI } = Math;

export class ParticlePool019D {
  constructor(scene, pool, maxParticles = 160) {
    this.max = maxParticles;
    this.life = new Float32Array(maxParticles);
    this.pos = new Float32Array(maxParticles * 3);
    this.vel = new Float32Array(maxParticles * 3);
    this.colors = new Float32Array(maxParticles * 3);
    this.cursor = 0;

    const geo = pool.geo('pt_orb', () => new T.OctahedronGeometry(0.11, 0));
    const mat = pool.emissive(0xffffff, 0.88);
    this.mesh = new T.InstancedMesh(geo, mat, maxParticles);
    this.mesh.name = 'creatureart019_particles';
    this.mesh.frustumCulled = false;
    this.dummy = new T.Object3D();
    this.tmpCol = new T.Color();
    scene.add(this.mesh);
  }

  emit(x, y, z, vx, vy, vz, hex, ttl = 1.2) {
    const i = this.cursor++ % this.max;
    this.life[i] = ttl;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.tmpCol.setHex(hex);
    this.colors[i * 3] = this.tmpCol.r;
    this.colors[i * 3 + 1] = this.tmpCol.g;
    this.colors[i * 3 + 2] = this.tmpCol.b;
  }

  update(dt) {
    let active = 0;
    for (let i = 0; i < this.max; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      if (this.life[i] <= 0) continue;
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      this.dummy.position.set(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]);
      const s = Math.max(0.1, Math.min(1.2, this.life[i]));
      this.dummy.scale.setScalar(s);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(active, this.dummy.matrix);
      this.tmpCol.setRGB(this.colors[i * 3], this.colors[i * 3 + 1], this.colors[i * 3 + 2]);
      this.mesh.setColorAt(active, this.tmpCol);
      active++;
    }
    this.mesh.count = active;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    return active;
  }

  dispose(scene) {
    scene.remove(this.mesh); this.mesh.dispose();
  }
}

const actions={sleeping:'sleep',waking:'wake',flying:'fly',landing:'land',taking_off:'takeoff',
 exiting_cave:'walk',entering_cave:'walk',hunting:'hunt',stalking:'walk',returning:'walk',
 training:'train',patrolling:'patrol',escorting:'walk',responding:'run',roaming:'walk',
 howling:'howl',wandering:'walk',procession:'walk',walking:'walk',studying:'read',
 traveling_to_gathering:'gather',playing:'bound',vanished:'hide',resting:'rest'}
export function animateCreatureInstance(entry, snap, dt, time, particles) {
  const { root, parts } = entry.model;
  const offset = entry.phaseOffset ?? (entry.phaseOffset = phaseOffsetForId(snap.id, snap.kind));
  const ph = time + offset;

  // Smooth motion interpolation between logic updates (never mutates snap)
  const alpha = 1 - Math.exp(-Math.min(0.1, dt) * 12);
  if (!entry.initialized) {
    root.position.set(snap.position[0], snap.position[1], snap.position[2]);
    root.rotation.y = snap.direction;
    entry.initialized = true;
  } else {
    root.position.x += (snap.position[0] - root.position.x) * alpha;
    root.position.y += (snap.position[1] - root.position.y) * alpha;
    root.position.z += (snap.position[2] - root.position.z) * alpha;
    const dYaw = atan2(sin(snap.direction - root.rotation.y), cos(snap.direction - root.rotation.y));
    root.rotation.y += dYaw * alpha;
  }

  const st = actions[snap.state]??snap.state;

  if (snap.kind === 'dragon') {
    const isSleep = st === 'sleep';
    const isFly = st === 'fly' || st === 'takeoff' || st === 'land';
    parts.hoard.visible = isSleep && !snap.inside;
    const targetY = isSleep ? 0.72 : isFly ? 2.8 + sin(ph * 3.2) * 0.45 : 1.35;
    parts.body.position.y += (targetY - parts.body.position.y) * alpha;
    const breath = sin(ph * (isSleep ? 1.4 : 2.6));
    parts.body.scale.set(1 + breath * 0.03, 1 + breath * 0.04, 1);
    parts.neck.rotation.x = isSleep ? 0.55 : isFly ? -0.18 : 0.05 + sin(ph * 1.8) * 0.08;
    parts.head.rotation.y = isSleep ? 0.42 : sin(ph * 1.1) * 0.22;
    parts.jaw.rotation.x = st === 'wake' || isFly ? 0.25 + Math.abs(sin(ph * 3)) * 0.18 : 0.04;
    const flap = isFly ? sin(ph * 5.2) * 0.85 : isSleep ? -0.45 : sin(ph * 1.6) * 0.12;
    parts.wings[0].rotation.z = flap;
    parts.wings[1].rotation.z = -flap;
    parts.tail.forEach((seg, idx) => {
      seg.rotation.y = sin(ph * (isSleep ? 0.9 : 2.4) - idx * 0.6) * (isSleep ? 0.14 : 0.28);
    });
    if (particles && Math.sin(ph * 7.1) > 0.92) {
      particles.emit(
        root.position.x, root.position.y + parts.body.position.y + 0.8, root.position.z + 1.8,
        (sin(ph) * 0.4), 0.75, (cos(ph) * 0.4), 0xff8c33, 0.9
      );
    }
  } else if (snap.kind === 'werewolf') {
    const goal=snap.form==='wolf'?1:snap.form==='reverting'?1-snap.transformProgress:snap.transformProgress;
    entry.morph=(entry.morph??goal)+(goal-(entry.morph??goal))*alpha;
    const m=werewolfMorphWeights(entry.morph,snap.form);
    const isHowl = st === 'howl';
    parts.spine.rotation.x = isHowl ? -0.35 : m.spineHunch;
    parts.head.rotation.x = isHowl ? -0.78 : -m.spineHunch * 0.5;
    parts.snout.scale.setScalar(m.snoutScale);
    parts.earL.scale.y = parts.earR.scale.y = m.earLength;
    parts.furMantle.scale.set(1.1 * m.shoulderBulk, 0.75 * m.shoulderBulk, 0.95 * m.shoulderBulk);
    parts.furMantle.visible = m.furOpacity > 0.05;
    parts.tail.scale.setScalar(m.tailScale);
    parts.claws.forEach(c => c.scale.setScalar(m.clawLength));
    const stride = (st === 'run' || st === 'hunt' ? 7.5 : st === 'walk' ? 4.2 : 0) * (1 + m.progress * 0.25);
    const swing = stride > 0 ? sin(ph * stride) * 0.55 : 0;
    parts.legs[0].rotation.x = swing;
    parts.legs[1].rotation.x = -swing;
    parts.arms[0].rotation.x = isHowl ? -0.9 : -swing * 0.8;
    parts.arms[1].rotation.x = isHowl ? -0.9 : swing * 0.8;
  } else if (snap.kind === 'vampire') {
    const v = vampireSwarmBlend(snap.batSwarm, st);
    parts.body.scale.setScalar(v.bodyScale);
    parts.body.visible = v.swarmFactor < 0.96;
    parts.swarm.visible = v.swarmFactor > 0.04;
    const flutter = sin(ph * 4.0) * (0.12 + snap.speed * 0.08);
    parts.capeUpper.rotation.x = 0.15 + flutter * 0.5;
    parts.capeLower.rotation.x = 0.25 + flutter;
    if (parts.swarm.visible) {
      parts.bats.forEach((b, i) => {
        b.bat.visible = i < v.batCount;
        const a = ph * 3.4 + b.phase;
        b.bat.position.set(cos(a) * (0.65 + (i % 3) * 0.28), 1.0 + sin(a * 1.5) * 0.55, sin(a) * (0.65 + (i % 2) * 0.32));
        const flap = sin(ph * 14 + b.phase) * 0.75;
        b.wL.rotation.z = flap;
        b.wR.rotation.z = -flap;
      });
    }
  } else if (snap.kind === 'undead') {
    const em = undeadEmergenceOffset(snap.risen);
    parts.riser.position.y = em.yOffset;
    const shamble = st === 'walk' ? sin(ph * 3.1) : 0;
    parts.riser.rotation.z = shamble * 0.12;
    parts.armL.rotation.x = 1.1 + shamble * 0.25;
    parts.armR.rotation.x = 1.1 - shamble * 0.25;
  } else if (snap.kind === 'knight') {
    // Desynchronized via per-id phaseOffset
    const isTrain = st === 'train';
    const isPatrol = st === 'patrol' || st === 'walk';
    const swing = isPatrol ? sin(ph * 4.4) * 0.45 : 0;
    parts.legL.rotation.x = swing;
    parts.legR.rotation.x = -swing;
    parts.armR.rotation.x = isTrain ? -0.6 + sin(ph * 5.8) * 0.75 : -swing * 0.5;
    parts.cape.rotation.x = 0.12 + Math.abs(swing) * 0.25 + sin(ph * 2.1) * 0.05;
  } else if (snap.kind === 'mage') {
    const isStudy = st === 'read' || st === 'research' || st === 'ritual';
    parts.book.visible = isStudy;
    parts.book.position.y = 1.18 + sin(ph * 2.5) * 0.08;
    parts.crystal.rotation.y = ph * 1.8;
    parts.crystal.position.y = 0.96 + sin(ph * 3.0) * 0.06;
    if (particles && (st === 'ritual' || st === 'gather') && sin(ph * 6.3) > 0.88) {
      particles.emit(
        root.position.x + 0.35, root.position.y + 1.9, root.position.z + 0.2,
        cos(ph) * 0.35, 0.85, sin(ph) * 0.35, 0x7ae8ff, 1.0
      );
    }
  } else if (snap.kind === 'forest_spirit') {
    parts.body.position.y = 1.15 + sin(ph * 2.2) * 0.22;
    parts.core.rotation.y = ph * 1.5;
    parts.cloak.rotation.z = sin(ph * 1.8) * 0.12;
  } else if (snap.kind === 'fairy_animal') {
    const stride = st === 'bound' ? 7.0 : st === 'walk' ? 4.5 : 0;
    const sw = stride ? sin(ph * stride) * 0.5 : 0;
    parts.legs[0].rotation.x = sw;
    parts.legs[1].rotation.x = -sw;
    parts.legs[2].rotation.x = -sw;
    parts.legs[3].rotation.x = sw;
    parts.head.rotation.x = st === 'graze' ? 0.55 : sin(ph * 1.4) * 0.08;
  } else if (snap.kind === 'hidden_creature') {
    const peek = st === 'hide' ? 0.35 : 1.0;
    parts.body.scale.y += (peek - parts.body.scale.y) * alpha;
    const blink = sin(ph * 2.7) > 0.96 ? 0.1 : 1.0;
    parts.eyeL.scale.y = parts.eyeR.scale.y = blink;
  }
}
