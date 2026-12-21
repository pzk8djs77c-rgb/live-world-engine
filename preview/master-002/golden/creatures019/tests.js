import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCreatureManager, createAdapter, EVENT_TYPES,
  createDragon, updateDragon,createHiddenCreature, createWerewolf, updateWerewolf,
  createVampire, updateVampire, createUndead, updateUndead,
  createKnight, updateKnight, createMage, updateMage,
  createForestSpirit, updateForestSpirit, createFirefly, updateFirefly,
  moonPhase, isNight, dayFraction, SCHEMA_VERSION, DAY_SECONDS,
  createRng, hashId,
} from './index.js';

const newM = (opts = {}) => createCreatureManager({ enabled: true, ...opts });

// ─── R01: no invalid hex literals ────────────────────────────────────────
test('R01: knight/hidden_creature creation does not throw invalid hex', () => {
  const k = createKnight('k1');
  const h = createHiddenCreature('h1');
  assert.equal(k.kind, 'knight');
  assert.equal(h.kind, 'hidden_creature');
  assert.ok(Number.isFinite(k.traits.courage));
  assert.ok(Number.isFinite(h.traits.elusiveness));
});

// ─── R02: elapsed computed before switch ─────────────────────────────────
test('R02: repeated transitions do not reset stateSince twice in same update', () => {
  const d = createDragon('d1');
  d.state = 'waking'; d.stateSince = 0;
  // elapsed = 10 при now=10 — должно перейти в alert (elapsed > 3)
  updateDragon(d, 10, 1, {});
  assert.equal(d.state, 'alert');
  assert.equal(d.stateSince, 10);
  // Ещё один вызов при now=11 — elapsed = 1, stateSince не должен меняться повторно
  updateDragon(d, 11, 1, {});
  assert.equal(d.stateSince, 10);
});

// ─── R03: vampire returns home and rests during day ──────────────────────
test('R03: vampire roaming at dawn returns home and rests', () => {
  const v = createVampire('v1');
  v.state = 'roaming'; v.stateSince = 0; v.inside = false;
  v.position = { x: v.home.x + 20, y: 0, z: v.home.z + 20 };
  // Рассвет (df < 0.22 → isNight=false)
  const dawnTime = 5;
  for (let t = dawnTime; t < dawnTime + 30; t += 1) {
    updateVampire(v, t, 1, {}, { surfaceHeight: () => 0 });
    if (v.state === 'resting') break;
  }
  assert.equal(v.state, 'resting');
  assert.equal(v.inside, true);
});

test('R03: vampire state=resting at night stays until waking trigger', () => {
  const v = createVampire('v1');
  v.state = 'resting'; v.stateSince = 0;
  // Ночь (df ~0.7)
  updateVampire(v, 42, 1, {}, { surfaceHeight: () => 0 });
  // elapsed = 42 > 2 → waking
  assert.equal(v.state, 'waking');
});

// ─── R04: real movement ──────────────────────────────────────────────────
test('R04: knight moves toward patrol target', () => {
  const k = createKnight('k1', { home: { x: 0, y: 0, z: 0 } });
  k.state = 'patrolling'; k.stateSince = 0;
  const startX = k.position.x;
  for (let t = 0; t < 20; t++) updateKnight(k, t, 1, {}, { surfaceHeight: () => 0 });
  assert.notEqual(k.position.x, startX, 'knight must move');
});

test('R04: werewolf hunts and moves', () => {
  const w = createWerewolf('w1', { home: { x: 0, y: 0, z: 0 } });
  w.form = 'wolf'; w.state = 'hunting'; w.stateSince = 0;
  const startX = w.position.x;
  for (let t = 0; t < 10; t++) updateWerewolf(w, t, 1, {}, { surfaceHeight: () => 0 });
  assert.notEqual(w.position.x, startX, 'werewolf must move while hunting');
});

// ─── R05: surface height via adapter ─────────────────────────────────────
test('R05: movement uses surfaceHeightProvider', () => {
  const m = newM({ surfaceHeightProvider: (x, z) => 3.5 });
  m.registerCreature('knight', 'k1', { home: { x: 0, y: 0, z: 0 } });
  m.frame(5, {});
  const k = m.getCreature('k1');
  assert.equal(k.position.y, 3.5, 'surface height must be applied');
});

// ─── R06: dragon exits cave before takeoff ───────────────────────────────
test('R06: dragon exiting_cave → taking_off → flying sequence', () => {
  const d = createDragon('d1', { home: { x: 10, y: 0, z: 10 }, caveEntrance: { x: 12, y: 0, z: 10 } });
  d.state = 'sleeping'; d.stateSince = 0;
  // Форсируем переход в exiting_cave
  d.lastFlightAt = null;
  // Ручной вызов exit
  d.state = 'exiting_cave'; d.stateSince = 0; d.target = { ...d.caveEntrance };
  d.position = { ...d.home };
  d.speed = 20;
  updateDragon(d, 0.5, 0.5, {}, { surfaceHeight: () => 0 });
  assert.equal(d.state, 'taking_off');
  assert.equal(d.inside, false);
  updateDragon(d, 2, 2, {}, { surfaceHeight: () => 0 });
  assert.equal(d.state, 'flying');
});

test('R06: dragon enters cave after landing', () => {
  const d = createDragon('d1', { home: { x: 10, y: 0, z: 10 }, caveEntrance: { x: 12, y: 0, z: 10 } });
  d.state = 'entering_cave'; d.stateSince = 0;
  d.position = { ...d.caveEntrance }; d.target = { ...d.home };
  d.speed = 20;
  updateDragon(d, 1, 1, {}, { surfaceHeight: () => 0 });
  assert.equal(d.state, 'sleeping');
  assert.equal(d.inside, true);
});

// ─── R07: events trigger participant behavior ────────────────────────────
test('R07: dragon_flight event moves dragon to exiting_cave', () => {
  const m = newM();
  m.registerCreature('dragon', 'd1', { home: { x: 0, y: 0, z: 0 } });
  const ev = m.forceEvent(EVENT_TYPES.DRAGON_FLIGHT);
  assert.ok(ev.id, 'event must be created');
  const d = m.getCreature('d1');
  assert.equal(d.state, 'exiting_cave');
});

test('R07: mage_gathering moves mages to traveling', () => {
  const m = newM();
  m.registerCreature('mage', 'm1');
  m.registerCreature('mage', 'm2');
  m.registerCreature('mage', 'm3');
  m.forceEvent(EVENT_TYPES.MAGE_GATHERING);
  const m1 = m.getCreature('m1');
  assert.equal(m1.state, 'traveling_to_gathering');
});

// ─── R08: incompatibility matrix ─────────────────────────────────────────
test('R08: full_moon and magic_storm are incompatible', () => {
  const m = newM();
  m.forceEvent(EVENT_TYPES.FULL_MOON);
  const r = m.forceEvent(EVENT_TYPES.MAGIC_STORM);
  assert.equal(r.error, 'already_active');
});

test('R08: incompatible via matrix blocks second event', () => {
  const m = newM();
  m.forceEvent(EVENT_TYPES.MAGIC_STORM);
  const r = m.forceEvent(EVENT_TYPES.FULL_MOON);
  assert.equal(r.error, 'already_active');
});

// ─── R09: full moon one-shot per night ───────────────────────────────────
test('R09: full_moon does not fire twice in same cycle', () => {
  const m=newM()
  m.forceEvent(EVENT_TYPES.FULL_MOON)
  for(let k=0;k<50;k++)m.frame(1)
  assert.equal(m.getActiveEvents().length,0)
  assert.equal(m.forceEvent(EVENT_TYPES.FULL_MOON).error,'cooldown')
});

// ─── R10: player distance per creature ───────────────────────────────────
test('R10: two creatures at different distances behave differently', () => {
  const m=newM()
  for (const x of [0,100])m.registerCreature('dragon',x,{home:{x,y:0,z:0}})
  m.frame(1,{playerPosition:{x:1,y:0,z:0}})
  assert.equal(m.getCreature(0).state,'waking')
  assert.equal(m.getCreature(100).state,'sleeping')
});

// ─── R11: creature memory ────────────────────────────────────────────────
test('R11: memory records player encounter', async () => {
  const { rememberPlayer, recallPlayerAttitude } = await import('./memory.js');
  const { createCreatureMemory } = await import('./memory.js');
  const m = createCreatureMemory();
  rememberPlayer(m, 'greet', 10);
  assert.equal(m.player.met, true);
  assert.ok(m.player.encounters === 1);
  assert.ok(m.player.familiarity > 0);
  rememberPlayer(m, 'greet', 50);
  assert.equal(m.player.encounters, 2);
  rememberPlayer(m, 'threat', 60);
  assert.ok(m.player.fear > 0);
  assert.notEqual(recallPlayerAttitude(m),'frightened');
  rememberPlayer(m,'threat',70);
  assert.equal(recallPlayerAttitude(m), 'frightened');
});

// ─── R12: cursor-based batching ──────────────────────────────────────────
test('R12: all creatures updated over multiple steps, no starvation', () => {
  const m = newM({ maxPerStep: 2 });
  for (let i = 0; i < 10; i++) m.registerCreature('firefly', 'f' + i);
  const positionsBefore = [];
  for (let i = 0; i < 10; i++) positionsBefore.push(m.getCreature('f' + i).lastUpdatedAt);
  // Прогоняем 5 шагов (должно хватить на 10 creatures при maxPerStep=2)
  for (let k = 0; k < 5; k++) m.frame(0.25, {});
  let updated = 0;
  for (let i = 0; i < 10; i++) {
    if (m.getCreature('f' + i).lastUpdatedAt > 0) updated++;
  }
  assert.equal(updated, 10, `all 10 creatures must be updated, got ${updated}`);
});

// ─── R13: serialize scheduler, context, null instead of Infinity ─────────
test('R13: serialize handles null (Infinity → null)', () => {
  const m = newM();
  m.registerCreature('dragon', 'd1');
  // У дракона lastFlightAt = null — должно пережить serialize/deserialize
  const json = m.serialize();
  const m2 = newM();
  m2.deserialize(json);
  const d2 = m2.getCreature('d1');
  assert.equal(d2.lastFlightAt, null, 'null must survive serialization');
  assert.equal(d2.state, 'sleeping');
});

test('R13: scheduler state preserved across serialize', () => {
  const m=newM({maxPerStep:2})
  for(let n=0;n<22;n++)m.registerCreature(n%2?'mage':'knight',n)
  m.removeCreature(2);m.frame(1.1)
  const j=newM({maxPerStep:2})
  j.deserialize(m.serialize())
  for(let k=0;k<100;k++){m.frame(.65);j.frame(.65)}
  assert.equal(m.getGameTime(),66)
  assert.deepEqual(JSON.parse(j.serialize()),JSON.parse(m.serialize()))
});

// ─── R14: bounded log ────────────────────────────────────────────────────
test('R14: event log stays bounded', () => {
  const m=newM({events:{maxLog:5}})
  for(let n=0;n<4;n++){
    assert.ok(m.forceEvent(EVENT_TYPES.MAGIC_STORM).id)
    for(let k=0;k<310;k++)m.frame(4)
  }
  assert.equal(m.getEventLog().length,5)
  assert.equal(m.getEventLog().at(-1).action,'ended')
});

// ─── R15: forceEvent validation ──────────────────────────────────────────
test('R15: forceEvent rejects unknown type', () => {
  const m = newM();
  const r = m.forceEvent('nonexistent');
  assert.equal(r.error, 'invalid_type');
});

test('R15: forceEvent prevents duplication', () => {
  const m = newM();
  m.forceEvent(EVENT_TYPES.MAGIC_STORM);
  const r = m.forceEvent(EVENT_TYPES.MAGIC_STORM);
  assert.equal(r.error, 'already_active');
});

test('R15: forceEvent respects max active', () => {
  const m=newM({events:{maxActive:1}})
  m.registerCreature('dragon','d')
  assert.ok(m.forceEvent(EVENT_TYPES.FULL_MOON).id)
  assert.equal(m.forceEvent(EVENT_TYPES.DRAGON_FLIGHT).error,'max_active_reached')
});

// ─── R16: adapter callbacks ──────────────────────────────────────────────
test('R16: onCreatureSpawn fires when registering', () => {
  let spawnCount = 0;
  const m = createCreatureManager({
    enabled: true,
    onCreatureSpawn: () => { spawnCount++; },
  });
  m.registerCreature('dragon', 'd1');
  m.registerCreature('knight', 'k1');
  assert.equal(spawnCount, 2);
});

test('R16: onCreatureStateChange fires on transition', () => {
  const m=newM(),changes=[],events=[],views=[]
  const a=createAdapter(m,{onCreatureStateChange:(...args)=>changes.push(args),
    onEventStart:e=>events.push(e.id),onEventEnd:e=>events.push(e.id),
    onVisualUpdate:v=>views.push(v),surfaceHeightProvider:()=>4})
  a.spawnCreature('dragon',1)
  const ev=m.forceEvent(EVENT_TYPES.DRAGON_FLIGHT)
  for(let k=0;k<60;k++){
    a.frame(1)
    if(events.length===2)assert.equal(m.getCreature(1).inside,true)
  }
  assert.deepEqual(changes[0],[1,'sleeping','exiting_cave'])
  assert.deepEqual(events,[ev.id,ev.id])
  assert.equal(views.length,60)
  assert.equal(m.getCreature(1).position.y,4)
  assert.equal(m.getCreature(1).position.x,0)
  assert.equal(m.getCreature(1).inside,true)
  a.dispose();m.frame(1);assert.equal(views.length,60)
});

// ─── R17: visual snapshot fields ─────────────────────────────────────────
test('R17: visual snapshot includes extended fields', () => {
  const m = newM();
  m.registerCreature('werewolf', 'w1');
  const a = createAdapter(m);
  const snap = a.getVisualSnapshot();
  assert.equal(snap.length, 1);
  const s = snap[0];
  assert.equal(s.kind, 'werewolf');
  assert.ok('position' in s);
  assert.ok('velocity' in s);
  assert.ok('direction' in s);
  assert.ok('speed' in s);
  assert.ok('inside' in s);
  assert.ok('visible' in s);
  assert.ok('form' in s);
  assert.ok('transformProgress' in s);
  assert.ok('animPhase' in s);
});

// ─── R18: real assertions, no assert.ok(true) ────────────────────────────
test('R18: no fake assertions — verify specific behavior', () => {
  const m = newM();
  m.registerCreature('dragon', 'd1');
  m.registerCreature('vampire', 'v1');
  m.registerCreature('undead', 'u1');
  m.registerCreature('knight', 'k1');
  m.registerCreature('mage', 'm1');
  m.registerCreature('firefly', 'f1');
  m.frame(1, {});
  assert.equal(m.listCreatures().length, 6);
  assert.ok(m.getGameTime() >= 0.25);
});

// ─── R19: probabilities from game time ───────────────────────────────────
test('R19: probability check is deterministic at same game time', () => {
  const m1 = newM();
  const m2 = newM();
  m1.registerCreature('dragon', 'd1');
  m2.registerCreature('dragon', 'd1');
  for (let k = 0; k < 10; k++) { m1.frame(1, {}); m2.frame(1, {}); }
  assert.deepEqual(m1.getCreature('d1'), m2.getCreature('d1'));
});

// ─── R20: simulation metrics — verified separately ───────────────────────
test('R20: state transitions and movements tracked in simulation', () => {
  const m = newM();
  m.registerCreature('knight', 'k1', { home: { x: 0, y: 0, z: 0 } });
  const startX = m.getCreature('k1').position.x;
  for (let k = 0; k < 20; k++) m.frame(1, {});
  const endX = m.getCreature('k1').position.x;
  assert.notEqual(endX, startX, 'knight must actually move');
});

// ─── R21: imports/exports consistency ────────────────────────────────────
test('R21: all major exports are reachable', () => {
  assert.equal(typeof createCreatureManager, 'function');
  assert.equal(typeof createAdapter, 'function');
  assert.equal(typeof EVENT_TYPES, 'object');
  assert.equal(typeof createDragon, 'function');
  assert.equal(typeof updateDragon, 'function');
  assert.equal(typeof createWerewolf, 'function');
  assert.equal(typeof updateWerewolf, 'function');
  assert.equal(typeof createVampire, 'function');
  assert.equal(typeof updateVampire, 'function');
  assert.equal(typeof createUndead, 'function');
  assert.equal(typeof updateUndead, 'function');
  assert.equal(typeof createKnight, 'function');
  assert.equal(typeof updateKnight, 'function');
  assert.equal(typeof createMage, 'function');
  assert.equal(typeof updateMage, 'function');
  assert.equal(typeof createForestSpirit, 'function');
  assert.equal(typeof updateForestSpirit, 'function');
  assert.equal(typeof createFirefly, 'function');
  assert.equal(typeof updateFirefly, 'function');
  assert.equal(typeof moonPhase, 'function');
  assert.equal(typeof isNight, 'function');
  assert.equal(typeof dayFraction, 'function');
});

// ─── Fundamental behavior tests ──────────────────────────────────────────
test('moon phase cycles', () => {
  assert.ok(moonPhase(0) < 0.1);
  assert.ok(moonPhase(14 * DAY_SECONDS) > 0.9);
});

test('night detection', () => {
  assert.equal(isNight(0), true);
  assert.equal(isNight(30), false);
  assert.equal(isNight(45), true);
});

test('dragon starts sleeping', () => {
  const d = createDragon('d1');
  assert.equal(d.state, 'sleeping');
  assert.equal(d.inside, true);
});

test('dragon wakes on player approach', () => {
  const d = createDragon('d1');
  updateDragon(d, 0, 1, { playerDistance: 5 }, { surfaceHeight: () => 0 });
  assert.equal(d.state, 'waking');
});

test('werewolf transforms at full moon night', () => {
  const w = createWerewolf('w1');
  const fullMoonNight = 14 * DAY_SECONDS + 50;
  updateWerewolf(w, fullMoonNight, 1, {}, { surfaceHeight: () => 0 });
  assert.equal(w.form, 'transforming');
  assert.ok(w.transformProgress >= 0 && w.transformProgress <= 1);
});

test('werewolf human during day', () => {
  const w = createWerewolf('w1');
  updateWerewolf(w, 30, 1, {}, { surfaceHeight: () => 0 });
  assert.equal(w.form, 'human');
});

test('undead rises at night with high restlessness', () => {
  const u = createUndead('u1', { traits: { restlessness: 0.9 } });
  let rose = false;
  for (let t = 50; t < 300; t++) {
    updateUndead(u, t, 1, {}, { surfaceHeight: () => 0 });
    if (u.risen) { rose = true; break; }
  }
  assert.equal(rose, true);
  assert.equal(u.visible, true);
});

test('firefly glows at night', () => {
  const f = createFirefly('f1');
  updateFirefly(f, 50, 1, {}, { surfaceHeight: () => 0 });
  assert.equal(f.state, 'glowing');
});

test('firefly rests during day', () => {
  const f = createFirefly('f1');
  updateFirefly(f, 30, 1, {}, { surfaceHeight: () => 0 });
  assert.equal(f.state, 'resting');
});

test('manager feature flag OFF by default', () => {
  const m = createCreatureManager();
  assert.equal(m.enabled, false);
  const r = m.registerCreature('dragon', 'd1');
  assert.equal(r, null);
});

test('manager max creatures limit', () => {
  const m = newM({ maxCreatures: 2 });
  m.registerCreature('dragon', 'd1');
  m.registerCreature('dragon', 'd2');
  assert.throws(() => m.registerCreature('dragon', 'd3'));
});

test('serialize/deserialize round-trip', () => {
  const m = newM();
  m.registerCreature('dragon', 'd1');
  m.registerCreature('knight', 'k1');
  m.frame(10, {});
  const json = m.serialize();
  const m2 = newM();
  m2.deserialize(json);
  assert.equal(m2.listCreatures().length, 2);
  assert.ok(Math.abs(m2.getGameTime() - m.getGameTime()) < 1e-6);
});

test('deserialize rejects wrong schema', () => {
  const m = newM();
  const bad = JSON.stringify({ schema: 999, version: 259, gameTime: 0, creatures: [] });
  assert.throws(() => m.deserialize(bad));
});

test('deserialize rejects duplicate IDs', () => {
  const m = newM();
  const bad = JSON.stringify({
    schema: SCHEMA_VERSION, version: 259, gameTime: 0,
    creatures: [
      { id: 'x', state: { id: 'x', kind: 'dragon' } },
      { id: 'x', state: { id: 'x', kind: 'dragon' } },
    ],
  });
  assert.throws(() => m.deserialize(bad));
});

test('pause halts simulation', () => {
  const m = newM();
  m.registerCreature('dragon', 'd1');
  m.frame(5, {});
  const t = m.getGameTime();
  m.setPaused(true);
  m.frame(100, {});
  assert.equal(m.getGameTime(), t);
});

test('pruneCreatures removes missing', () => {
  const m = newM();
  m.registerCreature('dragon', 'd1');
  m.registerCreature('knight', 'k1');
  const removed = m.pruneCreatures(['d1']);
  assert.deepEqual(removed, ['k1']);
  assert.equal(m.hasCreature('k1'), false);
});

test('determinism across instances', () => {
  const m1 = newM();
  const m2 = newM();
  m1.registerCreature('dragon', 'd1');
  m2.registerCreature('dragon', 'd1');
  for (let k = 0; k < 10; k++) { m1.frame(1, {}); m2.frame(1, {}); }
  assert.deepEqual(m1.getCreature('d1'), m2.getCreature('d1'));
});

test('frame distribution independence', () => {
  const m1 = newM();
  const m2 = newM();
  m1.registerCreature('dragon', 'd1');
  m2.registerCreature('dragon', 'd1');
  for (let k = 0; k < 4; k++) m1.frame(1, {});
  for (let k = 0; k < 240; k++) m2.frame(1 / 60, {});
  assert.ok(Math.abs(m1.getGameTime() - m2.getGameTime()) < 1e-6);
});

test('020 actual dawn returns, no invisible remote creatures',()=>{
 for(const [create,update] of [[createVampire,updateVampire],[createUndead,updateUndead],[createWerewolf,updateWerewolf]]){
  const c=create('x')
  Object.assign(c,{inside:false,visible:true,risen:true,form:'wolf',state:'wandering'})
  c.position.x=16
  update(c,15,.25)
  assert.ok(c.visible && !c.inside)
  for(let t=15.25;t<39;t+=.25)update(c,t,.25)
  assert.deepEqual(c.position,c.home)
  assert.equal(c.kind==='werewolf'?c.form:c.state,c.kind==='werewolf'?'human':'resting')
 }
})
test('020 regional participation, bounded encounters and cooldown',()=>{
 const m=newM()
 for(const n of [1,2,3,4])m.registerCreature('mage',n,{region:n===1?'west':'east'})
 assert.equal(m.forceEvent('mage_gathering',{region:'west'}).error,'participants')
 const e=m.forceEvent('mage_gathering')
 assert.equal(e.region,'east')
 assert.equal(m.interact(1),true)
 assert.equal(m.interact(1),false)
 for(let t=0;t<45;t++)m.frame(1)
 assert.equal(m.forceEvent('mage_gathering').error,'cooldown')
 assert.equal(m.getCreature(1).memory.player.encounters,1)
})
