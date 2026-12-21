// creatureart019/index.js
// LIVE WORLD ENGINE — MASTER-019D Public Namespace Entry Point (Default OFF)

export {
  CREATURE_KINDS_019D,
  CREATURE_STATES_019D,
  LOD_THRESHOLDS_019D,
  isCreatureArt019Enabled,
  hashCreatureId,
  phaseOffsetForId,
  selectLodLevel,
  werewolfMorphWeights,
  vampireSwarmBlend,
  undeadEmergenceOffset,
  normalizeCreatureSnapshot
} from './spec.js';

export { CreatureAudio019D, SOUND_TYPES_019D } from './audio.js';
export { createCreatureArt019 } from './adapter.js';
