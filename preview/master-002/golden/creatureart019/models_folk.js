// creatureart019/models_folk.js
// LIVE WORLD ENGINE — MASTER-019D
// Detailed Cozy-Gothic Models: Undead (3 variants), Knights (varied armor/heraldry), Mages (robes/staffs/books).

import * as T from '../../foundation/vendor/three.module.min.js';
import { createPart } from './materials.js';
import { hashCreatureId } from './spec.js';

const { PI } = Math;

// --- 4. UNDEAD (3 Distinct Visual Variants + Spectral Glow + Grave Emergence) ---
export function buildUndeadModel(pool, id) {
  const variant = hashCreatureId(id, 'undead') % 3;
  const boneMat = pool.lambert(0xcfd4cc);
  const shroudMat = pool.lambert([0x364a47, 0x3f3c4d, 0x2c3b3d][variant], { side: T.DoubleSide });
  const glowMat = pool.emissive(0x7af5c8, 0.85);

  const root = new T.Group();
  root.name = `undead_${id}`;

  const riser = new T.Group();
  root.add(riser);

  if (variant === 0) {
    // Hooded Wraith
    riser.add(createPart(pool, 'ud_robe', () => new T.ConeGeometry(0.42, 1.38, 8), shroudMat, [0, 0.72, 0]));
    riser.add(createPart(pool, 'ud_hood', () => new T.ConeGeometry(0.26, 0.42, 7), shroudMat, [0, 1.56, 0]));
  } else if (variant === 1) {
    // Skeletal Guardian
    riser.add(createPart(pool, 'ud_ribs', () => new T.CylinderGeometry(0.24, 0.18, 0.62, 7), boneMat, [0, 1.05, 0]));
    riser.add(createPart(pool, 'ud_tatter', () => new T.CylinderGeometry(0.22, 0.34, 0.58, 7), shroudMat, [0, 0.48, 0]));
    riser.add(createPart(pool, 'ud_skull', () => new T.SphereGeometry(0.19, 8, 8), boneMat, [0, 1.52, 0]));
  } else {
    // Grave Shade with spectral lantern core
    riser.add(createPart(pool, 'ud_shade', () => new T.CylinderGeometry(0.28, 0.46, 1.32, 8), shroudMat, [0, 0.70, 0]));
    riser.add(createPart(pool, 'ud_core', () => new T.OctahedronGeometry(0.18, 0), glowMat, [0, 1.05, 0.24]));
    riser.add(createPart(pool, 'ud_skull', () => new T.SphereGeometry(0.19, 8, 8), boneMat, [0, 1.50, 0]));
  }

  for (const s of [-1, 1]) {
    riser.add(createPart(pool, 'ud_eye', () => new T.SphereGeometry(0.036, 5, 5), glowMat, [s * 0.07, 1.52, 0.16]));
  }
  const armL = createPart(pool, 'ud_arm', () => new T.CylinderGeometry(0.06, 0.05, 0.62, 6), boneMat, [-0.30, 1.08, 0.14], [1.1, 0, 0.15]);
  const armR = createPart(pool, 'ud_arm', () => new T.CylinderGeometry(0.06, 0.05, 0.62, 6), boneMat, [0.30, 1.08, 0.14], [1.1, 0, -0.15]);
  riser.add(armL, armR);

  return { root, parts: { riser, armL, armR, variant } };
}

// --- 5. KNIGHT (Varied Armor, Helmets, Heraldic Shields, Capes, Weapons) ---
export function buildKnightModel(pool, id) {
  const h = hashCreatureId(id, 'knight');
  const steelMat = pool.lambert([0x8f96a3, 0x7b8291, 0xa1a5ad][h % 3]);
  const crestHex = [0xb83b3b, 0x355c8c, 0xc99c3e, 0x3b6e52][(h >>> 3) % 4];
  const heraldMat = pool.lambert(crestHex, { side: T.DoubleSide });
  const trimMat = pool.lambert(0xd4af5a);

  const root = new T.Group();
  root.name = `knight_${id}`;

  const torso = new T.Group();
  torso.position.set(0, 0.92, 0);
  root.add(torso);
  torso.add(createPart(pool, 'kn_chest', () => new T.CylinderGeometry(0.30, 0.24, 0.68, 8), steelMat, [0, 0.25, 0]));
  torso.add(createPart(pool, 'kn_tabard', () => new T.BoxGeometry(0.34, 0.56, 0.08), heraldMat, [0, 0.10, 0.24]));
  const cape = createPart(pool, 'kn_cape', () => new T.PlaneGeometry(0.68, 0.92), heraldMat, [0, 0.08, -0.28], [0.12, PI, 0]);
  torso.add(cape);

  // Helmet with visor & plume variation
  const head = new T.Group();
  head.position.set(0, 0.72, 0);
  torso.add(head);
  head.add(createPart(pool, 'kn_helm', () => new T.CylinderGeometry(0.20, 0.22, 0.36, 8), steelMat));
  head.add(createPart(pool, 'kn_visor', () => new T.BoxGeometry(0.32, 0.08, 0.16), trimMat, [0, 0.02, 0.14]));
  if (h % 2 === 0) {
    head.add(createPart(pool, 'kn_plume', () => new T.ConeGeometry(0.08, 0.34, 6), heraldMat, [0, 0.28, -0.05], [-0.45, 0, 0]));
  }

  // Left arm with Heraldic Shield
  const armL = new T.Group();
  armL.position.set(-0.34, 0.48, 0);
  armL.add(createPart(pool, 'kn_arm', () => new T.CylinderGeometry(0.09, 0.08, 0.58, 6), steelMat, [0, -0.26, 0]));
  armL.add(createPart(pool, 'kn_shield', () => new T.BoxGeometry(0.10, 0.62, 0.46), heraldMat, [-0.10, -0.28, 0.14]));
  armL.add(createPart(pool, 'kn_boss', () => new T.SphereGeometry(0.09, 6, 6), trimMat, [-0.16, -0.28, 0.14]));
  torso.add(armL);

  // Right arm with Sword/Halberd
  const armR = new T.Group();
  armR.position.set(0.34, 0.48, 0);
  armR.add(createPart(pool, 'kn_arm', () => new T.CylinderGeometry(0.09, 0.08, 0.58, 6), steelMat, [0, -0.26, 0]));
  armR.add(createPart(pool, 'kn_blade', () => new T.BoxGeometry(0.06, 0.92, 0.10), steelMat, [0.02, -0.20, 0.36], [PI * 0.38, 0, 0]));
  torso.add(armR);

  const legL = createPart(pool, 'kn_leg', () => new T.CylinderGeometry(0.11, 0.10, 0.86, 6), steelMat, [-0.14, 0.44, 0]);
  const legR = createPart(pool, 'kn_leg', () => new T.CylinderGeometry(0.11, 0.10, 0.86, 6), steelMat, [0.14, 0.44, 0]);
  root.add(legL, legR);

  return { root, parts: { torso, head, cape, armL, armR, legL, legR } };
}

// --- 6. MAGE (Varied Robes, Pointed Hats, Glowing Crystal Staff, Floating Spellbook) ---
export function buildMageModel(pool, id) {
  const h = hashCreatureId(id, 'mage');
  const robeHex = [0x3b4880, 0x5c366e, 0x2c5c63, 0x6e3244][h % 4];
  const crystalHex = [0x7ae8ff, 0xd48aff, 0x5afdd4][(h >>> 2) % 3];
  const robeMat = pool.lambert(robeHex);
  const trimMat = pool.lambert(0xe6c16a);
  const skinMat = pool.lambert(0xe8c7a7);
  const woodMat = pool.lambert(0x5c3b28);
  const crystalMat = pool.emissive(crystalHex);

  const root = new T.Group();
  root.name = `mage_${id}`;

  const body = new T.Group();
  root.add(body);
  body.add(createPart(pool, 'mg_robe', () => new T.ConeGeometry(0.42, 1.38, 9), robeMat, [0, 0.70, 0]));
  body.add(createPart(pool, 'mg_sash', () => new T.CylinderGeometry(0.24, 0.28, 0.14, 8), trimMat, [0, 0.96, 0]));

  const head = new T.Group();
  head.position.set(0, 1.50, 0);
  body.add(head);
  head.add(createPart(pool, 'mg_head', () => new T.SphereGeometry(0.19, 8, 8), skinMat));
  // Pointed wizard hat with brim
  head.add(createPart(pool, 'mg_brim', () => new T.CylinderGeometry(0.36, 0.38, 0.05, 10), robeMat, [0, 0.16, 0]));
  head.add(createPart(pool, 'mg_hat', () => new T.ConeGeometry(0.22, 0.56, 8), robeMat, [0, 0.44, -0.04], [-0.18, 0, 0]));

  // Staff with glowing arcane crystal
  const staff = new T.Group();
  staff.position.set(0.38, 0.95, 0.18);
  staff.add(createPart(pool, 'mg_shaft', () => new T.CylinderGeometry(0.035, 0.04, 1.75, 6), woodMat));
  const crystal = createPart(pool, 'mg_crys', () => new T.OctahedronGeometry(0.14, 0), crystalMat, [0, 0.96, 0]);
  staff.add(crystal);
  body.add(staff);

  // Floating open spellbook (visible during read / research / ritual)
  const book = createPart(pool, 'mg_book', () => new T.BoxGeometry(0.32, 0.06, 0.24), trimMat, [-0.32, 1.18, 0.42], [0.35, 0.2, 0]);
  body.add(book);

  return { root, parts: { body, head, staff, crystal, book } };
}
