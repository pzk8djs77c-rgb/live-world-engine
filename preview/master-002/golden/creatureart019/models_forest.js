// creatureart019/models_forest.js
// LIVE WORLD ENGINE — MASTER-019D
// Magic Forest Creatures: Forest Spirit, Firefly (InstancedMesh), Fairy Animal, Hidden Creature.

import * as T from '../../foundation/vendor/three.module.min.js';
import { createPart } from './materials.js';

const { PI } = Math;

// --- 7. FOREST SPIRIT (Floating luminous core, leaf cloak, antlered mask) ---
export function buildForestSpiritModel(pool, id) {
  const coreMat = pool.emissive(0x7affea, 0.9);
  const cloakMat = pool.lambert(0x2d7a68, { side: T.DoubleSide });
  const maskMat = pool.lambert(0xe8e4d5);

  const root = new T.Group();
  root.name = `forest_spirit_${id}`;

  const body = new T.Group();
  body.position.set(0, 1.15, 0);
  root.add(body);

  const core = createPart(pool, 'fs_core', () => new T.OctahedronGeometry(0.28, 1), coreMat);
  const cloak = createPart(pool, 'fs_cloak', () => new T.ConeGeometry(0.42, 0.85, 7, 1, true), cloakMat, [0, -0.35, 0]);
  const mask = createPart(pool, 'fs_mask', () => new T.SphereGeometry(0.18, 7, 7), maskMat, [0, 0.32, 0.14], [0, 0, 0], [0.9, 1.15, 0.5]);
  body.add(core, cloak, mask);

  for (const s of [-1, 1]) {
    body.add(createPart(pool, 'fs_antler', () => new T.ConeGeometry(0.035, 0.36, 5), maskMat, [s * 0.14, 0.56, 0.10], [0, 0, -s * 0.42]));
  }

  return { root, parts: { body, core, cloak } };
}

// --- 8. FIREFLY (InstancedMesh Pool for Mass Rendering) ---
export function createFireflyBatch(pool, maxCount = 128) {
  const geo = pool.geo('ff_orb', () => new T.SphereGeometry(0.075, 5, 5));
  const mat = pool.emissive(0xffe875, 0.95);
  const mesh = new T.InstancedMesh(geo, mat, maxCount);
  mesh.name = 'creatureart019_fireflies';
  mesh.count = 0;
  mesh.frustumCulled = false;
  return mesh;
}

// --- 9. FAIRY ANIMAL (Stylized Glowing-Antlered Spirit Fawn / Fox) ---
export function buildFairyAnimalModel(pool, id) {
  const coatMat = pool.lambert(0xd9b38c);
  const bellyMat = pool.lambert(0xf5ead8);
  const glowMat = pool.emissive(0x8af5ff, 0.9);

  const root = new T.Group();
  root.name = `fairy_animal_${id}`;

  const body = new T.Group();
  body.position.set(0, 0.65, 0);
  root.add(body);
  body.add(createPart(pool, 'fa_torso', () => new T.CylinderGeometry(0.22, 0.24, 0.82, 8), coatMat, [0, 0, 0], [PI * 0.5, 0, 0]));
  body.add(createPart(pool, 'fa_tail', () => new T.ConeGeometry(0.12, 0.42, 6), bellyMat, [0, 0.08, -0.52], [-0.85, 0, 0]));

  const head = new T.Group();
  head.position.set(0, 0.36, 0.48);
  body.add(head);
  head.add(createPart(pool, 'fa_head', () => new T.SphereGeometry(0.17, 7, 7), coatMat));
  head.add(createPart(pool, 'fa_snout', () => new T.ConeGeometry(0.08, 0.22, 6), bellyMat, [0, -0.04, 0.16], [PI * 0.5, 0, 0]));
  for (const s of [-1, 1]) {
    head.add(createPart(pool, 'fa_antler', () => new T.ConeGeometry(0.025, 0.34, 5), glowMat, [s * 0.09, 0.26, -0.02], [0, 0, -s * 0.35]));
  }

  const legs = [];
  for (const [lx, lz] of [[-0.14, 0.28], [0.14, 0.28], [-0.14, -0.28], [0.14, -0.28]]) {
    const leg = createPart(pool, 'fa_leg', () => new T.CylinderGeometry(0.045, 0.035, 0.62, 5), coatMat, [lx, -0.32, lz]);
    body.add(leg);
    legs.push(leg);
  }

  return { root, parts: { body, head, legs } };
}

// --- 10. HIDDEN CREATURE (Mysterious Forest Shadow + Peeking Glowing Eyes) ---
export function buildHiddenCreatureModel(pool, id) {
  const shadowMat = pool.lambert(0x1f2833, { transparent: true, opacity: 0.82 });
  const eyeMat = pool.emissive(0x7affb2, 0.95);

  const root = new T.Group();
  root.name = `hidden_creature_${id}`;

  const body = new T.Group();
  root.add(body);
  body.add(createPart(pool, 'hc_body', () => new T.ConeGeometry(0.36, 0.95, 7), shadowMat, [0, 0.48, 0]));
  const eyeL = createPart(pool, 'hc_eye', () => new T.SphereGeometry(0.048, 6, 6), eyeMat, [-0.10, 0.68, 0.24]);
  const eyeR = createPart(pool, 'hc_eye', () => new T.SphereGeometry(0.048, 6, 6), eyeMat, [0.10, 0.68, 0.24]);
  body.add(eyeL, eyeR);

  return { root, parts: { body, eyeL, eyeR } };
}
