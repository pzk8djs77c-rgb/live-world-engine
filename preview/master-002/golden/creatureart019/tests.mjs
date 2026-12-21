// creatureart019/tests.mjs
// LIVE WORLD ENGINE — MASTER-019D Automated Unit Tests (Standalone Node.js 22)
import assert from 'node:assert/strict';
import {
  CREATURE_KINDS_019D,
  isCreatureArt019Enabled,
  phaseOffsetForId,
  selectLodLevel,
  werewolfMorphWeights,
  vampireSwarmBlend,
  undeadEmergenceOffset,
  normalizeCreatureSnapshot
} from './spec.js';

// 1. Feature flag OFF by default
assert.equal(isCreatureArt019Enabled(''), false, 'Feature flag must be OFF by default');
assert.equal(isCreatureArt019Enabled('?creatureart019=1'), true, 'Feature flag must enable on ?creatureart019=1');

// 2. All 10 required creature kinds supported
assert.equal(CREATURE_KINDS_019D.length, 10);
for (const k of ['dragon', 'werewolf', 'vampire', 'undead', 'knight', 'mage', 'forest_spirit', 'firefly', 'fairy_animal', 'hidden_creature']) {
  assert.ok(CREATURE_KINDS_019D.includes(k), `Missing creature kind ${k}`);
}

// 3. 3-level LOD with hysteresis
assert.equal(selectLodLevel(10, 0), 0);
assert.equal(selectLodLevel(30, 0), 0, 'Hysteresis must keep LOD0 at 30m');
assert.equal(selectLodLevel(45, 0), 1);
assert.equal(selectLodLevel(100, 1), 2);
assert.equal(selectLodLevel(180, 2), 3);

// 4. Werewolf continuous morph (no instant swap)
const w0 = werewolfMorphWeights(0.0);
const wMid = werewolfMorphWeights(0.5);
const w1 = werewolfMorphWeights(1.0);
assert.ok(w0.snoutScale < wMid.snoutScale && wMid.snoutScale < w1.snoutScale, 'Werewolf morph must be continuous');
assert.ok(wMid.furOpacity > 0.4 && wMid.furOpacity < 0.6);

// 5. Vampire bat swarm blend & Undead grave emergence
const vHalf = vampireSwarmBlend(0.5, 'bat_swarm');
assert.ok(vHalf.batCount >= 4 && vHalf.batCount <= 6);
const uLow = undeadEmergenceOffset(0);
const uUp = undeadEmergenceOffset(1);
assert.ok(uLow.yOffset < -1.5 && uUp.yOffset === 0);

// 6. Knight animation desynchronization by id
assert.notEqual(phaseOffsetForId('knight_1', 'knight'), phaseOffsetForId('knight_2', 'knight'));

// 7. Read-only snapshot normalization (never mutates logic state)
const raw = Object.freeze({ id: 'dr1', kind: 'dragon', state: 'sleep', position: [10, 2, -5], velocity: [0, 0, 0] });
const norm = normalizeCreatureSnapshot(raw);
assert.equal(norm.id, 'dr1');
assert.deepEqual(norm.position, [10, 2, -5]);

console.log('ALL MASTER-019D TESTS PASSED');
import {createCreatureArt019} from './index.js'
import {Scene,REVISION} from '../../foundation/vendor/three.module.min.js'
import {createCreatureManager,createAdapter} from '../creatures019/index.js'
const scene=new Scene(),art=createCreatureArt019(scene)
const m=createCreatureManager({enabled:true}),a=createAdapter(m)
for(const kind of CREATURE_KINDS_019D)a.spawnCreature(kind,kind)
a.frame(1)
const actors=a.getVisualSnapshot(),copy=structuredClone(actors)
art.update(actors,null,.016,1)
assert.ok(scene.getObjectByName('dragon_dragon').visible)
assert.deepEqual(actors,copy)
for(const c of actors){c.visible=true;c.inside=false}
for(let n=0;n<40;n++){
 assert.equal(art.update(actors,null,.016,2+n).renderedModels,9)
 art.update([])
 assert.equal(art.rootGroup.children.length,2)
}
art.dispose()
assert.equal(scene.children.length,0)
console.log('Three r'+REVISION+' teardown and read-only snapshots PASS')
