// creatureart019/models_hero.js
// LIVE WORLD ENGINE — MASTER-019D
// Detailed Articulated Cozy-Gothic Models: Dragon, Werewolf (continuous morph), Vampire.

import * as T from '../../foundation/vendor/three.module.min.js';
import { createPart } from './materials.js';
import { hashCreatureId } from './spec.js';

const { PI } = Math;

// --- 1. DRAGON (Scaled body, horns, claws, webbed wings, tail, gold hoard base) ---
export function buildDragonModel(pool, id) {
  const h = hashCreatureId(id, 'dragon');
  const scaleHex = [0x6e2b33, 0x3b4d5c, 0x4d3654][h % 3];
  const bellyHex = 0xc99c62;
  const hornHex = 0xe8dec8;
  const wingMembraneHex = 0x8f4343;
  const eyeHex = 0xffc845;

  const scaleMat = pool.lambert(scaleHex, { side: T.DoubleSide });
  const bellyMat = pool.lambert(bellyHex);
  const hornMat = pool.lambert(hornHex);
  const wingMat = pool.lambert(wingMembraneHex, { side: T.DoubleSide });
  const eyeMat = pool.emissive(eyeHex);
  const goldMat = pool.lambert(0xffc845);

  const root = new T.Group();
  root.name = `dragon_${id}`;

  // Optional gold hoard mound (visible in sleep pose)
  const hoard = createPart(pool, 'dr_hoard', () => new T.CylinderGeometry(1.1, 3.2, 0.85, 9), goldMat, [0, 0.35, 0]);
  root.add(hoard);

  const body = new T.Group();
  body.position.set(0, 1.35, 0);
  root.add(body);

  // Sculpted torso + dorsal ridge scales
  const chest = createPart(pool, 'dr_chest', () => new T.DodecahedronGeometry(1.15, 1), scaleMat, [0, 0.1, 0.45], [0, 0, 0], [0.95, 0.85, 1.35]);
  const belly = createPart(pool, 'dr_belly', () => new T.CylinderGeometry(0.75, 0.85, 1.9, 8), bellyMat, [0, -0.32, 0.25], [PI * 0.5, 0, 0]);
  body.add(chest, belly);

  for (let i = 0; i < 5; i++) {
    const ridge = createPart(pool, 'dr_ridge', () => new T.ConeGeometry(0.16, 0.42, 5), hornMat, [0, 0.85 - i * 0.05, 1.0 - i * 0.52], [-0.3, 0, 0]);
    body.add(ridge);
  }

  // Articulated Neck & Head with Horns & Glowing Eyes
  const neck = new T.Group();
  neck.position.set(0, 0.45, 1.45);
  body.add(neck);
  neck.add(createPart(pool, 'dr_neck', () => new T.CylinderGeometry(0.36, 0.58, 1.45, 8), scaleMat, [0, 0.45, 0.45], [0.55, 0, 0]));

  const head = new T.Group();
  head.position.set(0, 1.05, 0.95);
  neck.add(head);
  head.add(createPart(pool, 'dr_skull', () => new T.BoxGeometry(0.78, 0.56, 1.15), scaleMat, [0, 0.08, 0.22]));
  head.add(createPart(pool, 'dr_snout', () => new T.BoxGeometry(0.56, 0.32, 0.85), scaleMat, [0, 0.0, 0.95]));
  const jaw = createPart(pool, 'dr_jaw', () => new T.BoxGeometry(0.48, 0.16, 0.78), bellyMat, [0, -0.20, 0.82]);
  head.add(jaw);
  for (const s of [-1, 1]) {
    head.add(createPart(pool, 'dr_horn', () => new T.ConeGeometry(0.11, 0.82, 6), hornMat, [s * 0.30, 0.48, -0.25], [-0.65, 0, s * 0.28]));
    head.add(createPart(pool, 'dr_eye', () => new T.SphereGeometry(0.09, 6, 6), eyeMat, [s * 0.34, 0.18, 0.62]));
  }

  // Articulated Webbed Wings (Left & Right)
  const wings = [];
  for (const s of [-1, 1]) {
    const wing = new T.Group();
    wing.position.set(s * 0.85, 0.55, 0.55);
    const arm = createPart(pool, 'dr_warm', () => new T.CylinderGeometry(0.09, 0.12, 2.2, 6), scaleMat, [s * 1.05, 0.25, -0.15], [0, 0, -s * 1.32]);
    const membrane = createPart(pool, 'dr_wmem', () => new T.PlaneGeometry(2.4, 1.65, 2, 1), wingMat, [s * 1.35, -0.15, -0.65], [0.22, s * 0.12, 0]);
    const tip = createPart(pool, 'dr_wtip', () => new T.ConeGeometry(0.65, 1.55, 4), wingMat, [s * 2.55, 0.15, -0.55], [0.2, 0, -s * 1.35]);
    wing.add(arm, membrane, tip);
    body.add(wing);
    wings.push(wing);
  }

  // 4 Clawed Legs
  const legs = [];
  for (const [lx, lz] of [[-0.78, 0.85], [0.78, 0.85], [-0.82, -0.75], [0.82, -0.75]]) {
    const leg = new T.Group();
    leg.position.set(lx, -0.25, lz);
    leg.add(createPart(pool, 'dr_leg', () => new T.CylinderGeometry(0.24, 0.18, 1.05, 6), scaleMat, [0, -0.45, 0]));
    leg.add(createPart(pool, 'dr_claw', () => new T.ConeGeometry(0.18, 0.32, 5), hornMat, [0, -0.98, 0.18], [PI * 0.5, 0, 0]));
    body.add(leg);
    legs.push(leg);
  }

  // 3-Segment Articulated Tail
  const tail = [];
  let parentTail = body;
  for (let i = 0; i < 3; i++) {
    const seg = new T.Group();
    seg.position.set(0, i === 0 ? -0.10 : 0, i === 0 ? -1.15 : -1.05);
    seg.add(createPart(pool, `dr_tail_${i}`, () => new T.CylinderGeometry(0.26 - i * 0.07, 0.34 - i * 0.07, 1.15, 6), scaleMat, [0, 0, -0.52], [PI * 0.5, 0, 0]));
    parentTail.add(seg);
    tail.push(seg);
    parentTail = seg;
  }

  return { root, parts: { body, neck, head, jaw, wings, legs, tail, hoard } };
}

// --- 2. WEREWOLF (Single Continuous Morphable Rig — Human <-> Wolf via transformProgress) ---
export function buildWerewolfModel(pool, id) {
  const skinMat = pool.lambert(0xd9b394);
  const furMat = pool.lambert(0x46424d);
  const cloakMat = pool.lambert(0x3a4d3f);
  const eyeMat = pool.emissive(0xffb84d);
  const clawMat = pool.lambert(0xe8dec8);

  const root = new T.Group();
  root.name = `werewolf_${id}`;

  const spine = new T.Group();
  spine.position.set(0, 0.95, 0);
  root.add(spine);

  const torso = createPart(pool, 'ww_torso', () => new T.CylinderGeometry(0.32, 0.25, 0.72, 8), cloakMat, [0, 0.32, 0]);
  const furMantle = createPart(pool, 'ww_fur', () => new T.DodecahedronGeometry(0.42, 1), furMat, [0, 0.52, -0.04], [0, 0, 0], [1.1, 0.75, 0.95]);
  spine.add(torso, furMantle);

  const head = new T.Group();
  head.position.set(0, 0.80, 0.04);
  spine.add(head);
  head.add(createPart(pool, 'ww_head', () => new T.SphereGeometry(0.24, 8, 8), skinMat));
  const snout = createPart(pool, 'ww_snout', () => new T.ConeGeometry(0.14, 0.42, 6), furMat, [0, -0.04, 0.22], [PI * 0.5, 0, 0]);
  const earL = createPart(pool, 'ww_ear', () => new T.ConeGeometry(0.07, 0.28, 5), furMat, [-0.15, 0.24, -0.02], [0, 0, 0.22]);
  const earR = createPart(pool, 'ww_ear', () => new T.ConeGeometry(0.07, 0.28, 5), furMat, [0.15, 0.24, -0.02], [0, 0, -0.22]);
  const eyeL = createPart(pool, 'ww_eye', () => new T.SphereGeometry(0.04, 6, 6), eyeMat, [-0.09, 0.05, 0.21]);
  const eyeR = createPart(pool, 'ww_eye', () => new T.SphereGeometry(0.04, 6, 6), eyeMat, [0.09, 0.05, 0.21]);
  head.add(snout, earL, earR, eyeL, eyeR);

  const arms = [];
  const claws = [];
  for (const s of [-1, 1]) {
    const arm = new T.Group();
    arm.position.set(s * 0.36, 0.58, 0);
    arm.add(createPart(pool, 'ww_arm', () => new T.CylinderGeometry(0.10, 0.09, 0.68, 6), furMat, [0, -0.32, 0]));
    const claw = createPart(pool, 'ww_claw', () => new T.ConeGeometry(0.09, 0.26, 5), clawMat, [0, -0.72, 0.06], [PI, 0, 0]);
    arm.add(claw);
    spine.add(arm);
    arms.push(arm);
    claws.push(claw);
  }

  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new T.Group();
    leg.position.set(s * 0.16, 0.92, 0);
    leg.add(createPart(pool, 'ww_leg', () => new T.CylinderGeometry(0.12, 0.10, 0.88, 6), furMat, [0, -0.44, 0]));
    root.add(leg);
    legs.push(leg);
  }

  const tail = createPart(pool, 'ww_tail', () => new T.ConeGeometry(0.10, 0.72, 6), furMat, [0, 0.05, -0.35], [-1.15, 0, 0]);
  spine.add(tail);

  return { root, parts: { spine, torso, furMantle, head, snout, earL, earR, arms, claws, legs, tail } };
}

// --- 3. VAMPIRE (Gothic Coat, High-Collar Flowing Cloak, Bat-Swarm Blend) ---
export function buildVampireModel(pool, id) {
  const coatMat = pool.lambert(0x281e2e);
  const crimsonMat = pool.lambert(0x8c2332, { side: T.DoubleSide });
  const skinMat = pool.lambert(0xe8dfd5);
  const eyeMat = pool.emissive(0xff4242);

  const root = new T.Group();
  root.name = `vampire_${id}`;

  const body = new T.Group();
  root.add(body);

  body.add(createPart(pool, 'vp_coat', () => new T.CylinderGeometry(0.24, 0.44, 1.25, 8), coatMat, [0, 0.78, 0]));
  // Layered high gothic collar + articulated flowing cape panels
  const collar = createPart(pool, 'vp_collar', () => new T.CylinderGeometry(0.32, 0.22, 0.28, 7, 1, true, PI * 0.6, PI * 1.8), crimsonMat, [0, 1.42, -0.04]);
  const capeUpper = createPart(pool, 'vp_cape1', () => new T.PlaneGeometry(0.86, 0.72), coatMat, [0, 1.05, -0.26], [0.15, PI, 0]);
  const capeLower = createPart(pool, 'vp_cape2', () => new T.PlaneGeometry(1.02, 0.68), crimsonMat, [0, 0.42, -0.36], [0.25, PI, 0]);
  body.add(collar, capeUpper, capeLower);

  const head = new T.Group();
  head.position.set(0, 1.56, 0);
  body.add(head);
  head.add(createPart(pool, 'vp_head', () => new T.SphereGeometry(0.21, 8, 8), skinMat));
  head.add(createPart(pool, 'vp_hair', () => new T.SphereGeometry(0.22, 8, 6, 0, PI * 2, 0, PI * 0.55), coatMat, [0, 0.04, -0.02]));
  for (const s of [-1, 1]) head.add(createPart(pool, 'vp_eye', () => new T.SphereGeometry(0.032, 6, 6), eyeMat, [s * 0.08, 0.02, 0.19]));

  // Bat swarm cluster (10 small bats orbiting when batSwarm > 0)
  const swarm = new T.Group();
  swarm.visible = false;
  root.add(swarm);
  const bats = [];
  for (let i = 0; i < 10; i++) {
    const bat = new T.Group();
    bat.add(createPart(pool, 'vp_bat_b', () => new T.SphereGeometry(0.07, 5, 5), coatMat));
    const wL = createPart(pool, 'vp_bat_w', () => new T.PlaneGeometry(0.26, 0.12), coatMat, [-0.14, 0, 0]);
    const wR = createPart(pool, 'vp_bat_w', () => new T.PlaneGeometry(0.26, 0.12), coatMat, [0.14, 0, 0]);
    bat.add(wL, wR);
    swarm.add(bat);
    bats.push({ bat, wL, wR, phase: i * 0.72 });
  }

  return { root, parts: { body, head, capeUpper, capeLower, swarm, bats } };
}
