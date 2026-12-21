// creatureart019/spec.js
// LIVE WORLD ENGINE — MASTER-019D (Namespace: creatureart019)
// Pure zero-dependency schema, 10 creature kinds, 3-level LOD math,
// continuous morph/blend curves & deterministic per-id variation.

export const CREATURE_KINDS_019D = Object.freeze([
  'dragon',
  'werewolf',
  'vampire',
  'undead',
  'knight',
  'mage',
  'forest_spirit',
  'firefly',
  'fairy_animal',
  'hidden_creature'
]);

export const CREATURE_STATES_019D = Object.freeze({
  dragon: ['sleep', 'wake', 'walk', 'takeoff', 'fly', 'land'],
  werewolf: ['walk', 'run', 'hunt', 'rest', 'howl', 'transform'],
  vampire: ['walk', 'rest', 'night_move', 'bat_swarm'],
  undead: ['submerged', 'emerge', 'walk', 'submerge'],
  knight: ['patrol', 'guard', 'train', 'rest'],
  mage: ['read', 'research', 'ritual', 'gather', 'walk'],
  forest_spirit: ['drift', 'whisper', 'rest'],
  firefly: ['flutter', 'glow'],
  fairy_animal: ['graze', 'walk', 'bound', 'rest'],
  hidden_creature: ['peek', 'hide', 'shift']
});

// 3-Level LOD distances (metres) with hysteresis to prevent popping on iPhone camera motion
export const LOD_THRESHOLDS_019D = Object.freeze({
  lod0Max: 28,
  lod1Max: 68,
  lod2Max: 155,
  hysteresis: 4.0
});

// Default OFF feature flag (?creatureart019=1)
export function isCreatureArt019Enabled(search = typeof location !== 'undefined' ? location.search : '') {
  const v = (new URLSearchParams(search).get('creatureart019') || '').trim().toLowerCase();
  return v === '1' || v === 'true';
}

// Deterministic FNV-1a hash from creature id + kind
export function hashCreatureId(id, kind = '') {
  const s = `${kind}:${id}`;
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

// Per-knight / per-creature desynchronization offset in [0, 2*PI]
export function phaseOffsetForId(id, kind = '') {
  return ((hashCreatureId(id, kind) % 10000) / 10000) * Math.PI * 2;
}

// Pure 3-level LOD selector with hysteresis (returns 0, 1, 2, or 3 = culled)
export function selectLodLevel(distance, previousLod = 0) {
  const { lod0Max, lod1Max, lod2Max, hysteresis } = LOD_THRESHOLDS_019D;
  if (previousLod === 0) {
    if (distance <= lod0Max + hysteresis) return 0;
    if (distance <= lod1Max) return 1;
    if (distance <= lod2Max) return 2;
    return 3;
  }
  if (previousLod === 1) {
    if (distance <= lod0Max - hysteresis) return 0;
    if (distance <= lod1Max + hysteresis) return 1;
    if (distance <= lod2Max) return 2;
    return 3;
  }
  if (previousLod === 2) {
    if (distance <= lod0Max - hysteresis) return 0;
    if (distance <= lod1Max - hysteresis) return 1;
    if (distance <= lod2Max + hysteresis) return 2;
    return 3;
  }
  if (distance <= lod0Max) return 0;
  if (distance <= lod1Max) return 1;
  if (distance <= lod2Max - hysteresis) return 2;
  return 3;
}

// Smoothstep helper
export function smoothstep01(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

// Continuous werewolf morph parameters from transformProgress in [0..1] (NEVER instant swap)
export function werewolfMorphWeights(transformProgress = 0, form = 'human') {
  const raw = Number.isFinite(transformProgress)
    ? transformProgress
    : form === 'wolf' ? 1 : 0;
  const p = smoothstep01(raw);
  return {
    progress: p,
    spineHunch: p * 0.42,
    snoutScale: 0.15 + p * 1.15,
    earLength: 0.10 + p * 0.95,
    shoulderBulk: 1.0 + p * 0.48,
    clawLength: 0.05 + p * 0.95,
    tailScale: 0.05 + p * 1.0,
    furOpacity: p
  };
}

// Vampire bat-swarm blend (0 = full humanoid, 1 = full bat swarm)
export function vampireSwarmBlend(batSwarm = 0, state = 'walk') {
  const raw = typeof batSwarm === 'boolean' ? (batSwarm ? 1 : 0) : Number(batSwarm);
  const target = Number.isFinite(raw) ? raw : (state === 'bat_swarm' ? 1 : 0);
  const b = smoothstep01(target);
  return {
    swarmFactor: b,
    bodyScale: Math.max(0.02, 1.0 - b * 0.98),
    batCount: Math.round(b * 10)
  };
}

// Undead grave emergence offset from risen in [0..1]
export function undeadEmergenceOffset(risen = 1) {
  const r = smoothstep01(Number.isFinite(risen) ? risen : 1);
  return {
    risen: r,
    yOffset: -(1.0 - r) * 1.65,
    glowBoost: 0.35 + r * 0.65
  };
}

// Read-only normalizer for MASTER-019C.1 creature snapshot (never mutates input object!)
export function normalizeCreatureSnapshot(src) {
  const pos = Array.isArray(src.position)
    ? [src.position[0] || 0, src.position[1] || 0, src.position[2] || 0]
    : [src.position?.x || 0, src.position?.y || 0, src.position?.z || 0];
  const vel = Array.isArray(src.velocity)
    ? [src.velocity[0] || 0, src.velocity[1] || 0, src.velocity[2] || 0]
    : [src.velocity?.x || 0, src.velocity?.y || 0, src.velocity?.z || 0];
  return {
    id: String(src.id ?? 'unknown'),
    kind: CREATURE_KINDS_019D.includes(src.kind) ? src.kind : 'forest_spirit',
    state: String(src.state ?? 'rest'),
    position: pos,
    velocity: vel,
    direction: Number.isFinite(src.direction) ? src.direction : 0,
    speed: Number.isFinite(src.speed) ? src.speed : Math.hypot(vel[0], vel[2]),
    inside: Boolean(src.inside),
    visible: src.visible !== false,
    animPhase: Number.isFinite(src.animPhase) ? src.animPhase : 0,
    form: String(src.form ?? 'human'),
    transformProgress: Number.isFinite(src.transformProgress) ? src.transformProgress : 0,
    pose: String(src.pose ?? 'default'),
    batSwarm: src.batSwarm ?? 0,
    risen: Number.isFinite(src.risen) ? src.risen : 1,
    glowPhase: Number.isFinite(src.glowPhase) ? src.glowPhase : 0,
    glow: Number.isFinite(src.glow) ? src.glow : 0.6,
    shift: Number.isFinite(src.shift) ? src.shift : 0
  };
}
