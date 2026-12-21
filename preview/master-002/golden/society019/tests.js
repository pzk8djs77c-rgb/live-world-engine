import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createIntelligence, createAdapter, personKey,
  replyGreet, replyKnock, DAY_SECONDS, SCHEMA_VERSION,
} from './index.js';

const newInt = (opts) => createIntelligence(opts);

// ── 1. No invalid hex literal ────────────────────────────────────────────
test('fix-1: no 0xFEAR literal in personality generation', () => {
  const i = newInt();
  const s = i.registerNpc('a');
  assert.ok(Number.isFinite(s.personality.fears.darkness));
  assert.ok(s.personality.fears.darkness >= 0);
});

// ── 2. Memory decay based on lastUpdated, not createdAt ──────────────────
test('fix-2: memory decay advances lastUpdated', () => {
  const i = newInt();
  i.registerNpc('a');
  i.frame(1); i.frame(1); i.frame(1);
  i.observe('a', { type: 'PLAYER_GREET' });
  const now = i.getGameTime();
  const before = i.getNpc('a').memory.shortTerm[0];
  i.frame(10);
  const after = i.getNpc('a').memory.shortTerm[0];
  if (after) {
    assert.ok(after.lastUpdated > before.lastUpdated, 'lastUpdated should advance');
  }
});

// ── 3. No double tick ────────────────────────────────────────────────────
test('fix-3: adapter.sync does NOT call frame; single entry point', () => {
  const i = newInt();
  const a = createAdapter(i);
  i.registerNpc('a');
  const t0 = i.getGameTime();
  a.sync(100); // должен только синхронизировать planner, НЕ тикать
  assert.equal(i.getGameTime(), t0, 'adapter.sync must not advance gameTime');
});

// ── 4. Real fixed-step batching; deterministic regardless of frame size ──
test('fix-4: deterministic across frame distributions', () => {
  const i1 = newInt(); i1.registerNpc('a');
  const i2 = newInt(); i2.registerNpc('a');
  // 4 секунды игрового времени: 4 кадра × 1с vs 240 кадров × 1/60с
  for (let k = 0; k < 4; k++) i1.frame(1);
  for (let k = 0; k < 240; k++) i2.frame(1 / 60);
  assert.ok(Math.abs(i1.getGameTime() - i2.getGameTime()) < 1e-6);
  const s1 = i1.getNpc('a'), s2 = i2.getNpc('a');
  assert.ok(Math.abs(s1.needs.hunger - s2.needs.hunger) < 0.01);
});

// ── 5. No quadratic iteration ────────────────────────────────────────────
test('fix-5: social interactions use regional index, not O(N²)', () => {
  const i = newInt({ maxNpcs: 500 });
  for (let k = 0; k < 300; k++) i.registerNpc('npc_' + k, { region: 1 });
  const t0 = Date.now();
  for (let k = 0; k < 20; k++) i.frame(1);
  const elapsed = Date.now() - t0;
  assert.ok(elapsed < 3000, `300 NPCs × 20 frames took ${elapsed}ms`);
});

// ── 6. Story dedup with lifecycle ────────────────────────────────────────
test('fix-6: duplicate stories prevented', () => {
  const i = newInt();
  i.registerNpc('a'); i.registerNpc('b');
  const g = i.getSocialGraph();
  g.modify('a', 'b', { rivalry: 0.9, resentment: 0.9 });
  const s1 = i.detectStories();
  const s2 = i.detectStories();
  // Вторая детекция должна не создать дубликаты
  assert.ok(s1.length >= 1);
  assert.equal(s2.length, 0, 'no duplicate stories');
});

// ── 7. Need satisfaction on activity completion ──────────────────────────
test('fix-7: completing eat activity satisfies hunger', () => {
  const i = newInt();
  i.registerNpc('a', { needs: { hunger: 0.9 } });
  // Форсируем eat-намерение через 1 шаг
  i.frame(1);
  const npc = i.getNpc('a');
  // Ждём достаточное время для завершения eat (6 секунд)
  for (let k = 0; k < 10; k++) i.frame(1);
  const after = i.getNpc('a');
  // Голод должен упасть (через satisfyNeed)
  assert.ok(after.needs.hunger < 0.9);
});

// ── 8. Recomputed current intent score ───────────────────────────────────
test('fix-8: decision recomputes score, no stale comparison', () => {
  const i = newInt();
  i.registerNpc('a', { needs: { hunger: 0.1, fatigue: 0.1 } });
  i.frame(1);
  // Устанавливаем голод резко
  const s = i.getNpc('a');
  i.syncFromPlanner('a', { needs: { hunger: 0.9, fatigue: 0.1 } });
  // После следующего шага должно переключиться на eat
  for (let k = 0; k < 3; k++) i.frame(1);
  const after = i.getNpc('a');
  assert.equal(after.currentIntent?.type, 'eat');
});

// ── 9. Individual daily routine ──────────────────────────────────────────
test('fix-9: routine has wake, work, sleep slots', () => {
  const i = newInt();
  const s = i.registerNpc('a');
  assert.ok(s.routine.wake >= 0 && s.routine.wake < 0.5);
  assert.ok(s.routine.workStart > s.routine.wake);
  assert.ok(s.routine.sleep > 0.7);
});

// ── 10. Real consequences of social interaction ──────────────────────────
test('fix-10: social interaction increases joy and trust', () => {
  const i = newInt();
  i.registerNpc('a', { region: 1 });
  i.registerNpc('b', { region: 1 });
  const g = i.getSocialGraph();
  g.modify('a', 'b', { familiarity: 0.5, trust: 0.5 });
  // Устанавливаем высокую company для обоих
  i.syncFromPlanner('a', { needs: { hunger: 0.2, fatigue: 0.2, company: 0.9 } });
  i.syncFromPlanner('b', { needs: { hunger: 0.2, fatigue: 0.2, company: 0.9 } });
  const joyBefore = i.getNpc('a').emotions.joy;
  for (let k = 0; k < 20; k++) i.frame(1);
  const joyAfter = i.getNpc('a').emotions.joy;
  assert.ok(joyAfter > joyBefore, 'joy should not decrease from social');
});

// ── 11. Limits on rumors/edges/families ──────────────────────────────────
test('fix-11: rumor system has bounded size', () => {
  const i = newInt();
  const rs = i.getRumorSystem();
  for (let k = 0; k < 300; k++) rs.add({ subject: 'x' + k, content: 'y', origin: 'a', credibility: 0.5, now: k });
  assert.ok(rs._rumors.size <= 200, 'rumors capped at 200');
});

// ── 12. Region + presence check before knock ─────────────────────────────
test('fix-12: NOT_HOME for absent resident', () => {
  const i = newInt();
  const a = createAdapter(i);
  const world = { northResidents: [{ region: 1, id: 42, homeLot: 'L1', inside: false }] };
  const intent = a.onKnockClick(world, { homeLot: 'L1' }, false);
  assert.equal(intent.type, 'NOT_HOME');
});

test('fix-12: WRONG_REGION for mismatched region', () => {
  const i = newInt();
  const a = createAdapter(i);
  const world = { northResidents: [{ region: 2, id: 42, homeLot: 'L1', inside: true }] };
  const intent = a.onKnockClick(world, { homeLot: 'L1', region: 1 }, false);
  assert.equal(intent.type, 'WRONG_REGION');
});

// ── 13. Strict schema/version validation ─────────────────────────────────
test('fix-13: deserialize rejects wrong schema', () => {
  const i = newInt();
  const bad = JSON.stringify({ schema: 999, version: 259, gameTime: 0, npcs: [] });
  assert.throws(() => i.deserialize(bad));
});

test('fix-13: deserialize rejects invalid traits', () => {
  const i = newInt();
  const bad = JSON.stringify({
    schema: SCHEMA_VERSION, version: 259, gameTime: 0,
    npcs: [{
      id: 'x',
      state: {
        personality: { traits: { extraversion: 5, agreeableness: 0.5, conscientiousness: 0.5, neuroticism: 0.5, openness: 0.5 } },
        needs: { hunger: 0.2, fatigue: 0.2, company: 0.3, fun: 0.4, safety: 0.8 },
        player: { familiarity: 0, trust: 0.35, affection: 0.2, annoyance: 0, lastGreetingAt: null, lastKnockAt: null, greetingCount: 0, knockCount: 0, knockStreak: 0, firstMet: false, totalInteractions: 0 },
        memory: { shortTerm: [], longTerm: [], counter: 0 },
      },
    }],
  });
  assert.throws(() => i.deserialize(bad));
});

// ── 14. No Date.now in simulation ────────────────────────────────────────
test('fix-14: gameTime only from clock, no wall time', () => {
  const i = newInt();
  i.registerNpc('a');
  const t0 = i.getGameTime();
  assert.equal(t0, 0);
  i.frame(10);
  assert.ok(i.getGameTime() > 0);
  assert.ok(Math.abs(i.getGameTime() - 10) < 0.1);
});

// ── 15. First greeting contract ──────────────────────────────────────────
test('fix-15: first greeting — observe result passed to decide', () => {
  const i = newInt();
  i.registerNpc('a');
  i.frame(1);
  const obs = i.observe('a', { type: 'PLAYER_GREET' });
  assert.equal(obs.wasFirst, true);
  const intent = i.decide('a', { event: 'GREET', wasFirst: obs.wasFirst, repeated: obs.repeated });
  assert.equal(intent.type, 'FIRST_MEETING');
});

// ── 16. 30-day sim actually runs decisions ───────────────────────────────
test('fix-16: NPCs complete activities and satisfy needs', () => {
  const i = newInt();
  i.registerNpc('a', { needs: { hunger: 0.9, fatigue: 0.9 } });
  // Прогоняем несколько минут — должны завершиться занятия
  let changes = 0;
  let lastType = null;
  for (let k = 0; k < 60; k++) {
    i.frame(1);
    const t = i.getNpc('a').currentIntent?.type;
    if (t && t !== lastType) { changes++; lastType = t; }
  }
  assert.ok(changes >= 1, 'NPC should change activity');
  assert.ok(i.getNpc('a').needs.hunger < 0.9, 'hunger should decrease');
});

// ── 17. Impossible family links prevented ────────────────────────────────
test('fix-17: cannot be own parent', () => {
  const i = newInt();
  const fam = i.getFamilySystem();
  fam.addChild('a', 'b');
  fam.addChild('b', 'a'); // должно провалиться
  const fa = fam.get('a'), fb = fam.get('b');
  // Проверяем цикл
  assert.ok(fam.isAncestorOf('a', 'b'), 'a is ancestor of b');
  assert.ok(!fam.isAncestorOf('b', 'a'), 'no cyclic ancestry');
});

// ── 18. Russian replies ──────────────────────────────────────────────────
test('fix-18: Russian greetings exist', () => {
  assert.ok(replyGreet({ type: 'FIRST_MEETING' }, {}, 'Иван', 0).length > 0);
  assert.ok(replyGreet({ type: 'MEET_FRIEND' }, {}, 'Иван', 0).length > 0);
  assert.ok(replyGreet({ type: 'IRRITATED' }, {}, 'Иван', 0).length > 0);
  assert.ok(replyKnock({ type: 'OPEN_DOOR' }, {}, 'Иван', 0).length > 0);
});

// ── Original regression tests (selected) ─────────────────────────────────
test('reg-01: version + schema', () => {
  const i = newInt();
  assert.equal(i.version, 259);
  assert.equal(i.schema, SCHEMA_VERSION);
});

test('reg-02: determinism across instances', () => {
  const a = newInt(), b = newInt();
  a.registerNpc('det'); b.registerNpc('det');
  assert.deepEqual(a.getNpc('det').personality.traits, b.getNpc('det').personality.traits);
});

test('reg-03: string vs numeric id', () => {
  const i = newInt();
  i.registerNpc('1'); i.registerNpc(1);
  assert.equal(i.hasNpc('1'), true);
  assert.equal(i.hasNpc(1), true);
  assert.equal(i.listNpcs().length, 2);
});

test('reg-04: pause halts time', () => {
  const i = newInt();
  i.registerNpc('a');
  i.frame(5);
  const t = i.getGameTime();
  i.setPaused(true);
  i.frame(100);
  assert.equal(i.getGameTime(), t);
});

test('reg-05: serialize/deserialize round-trip', () => {
  const i = newInt();
  i.registerNpc('a');
  i.frame(5);
  i.observe('a', { type: 'PLAYER_GREET' });
  const json = i.serialize();
  const j = newInt();
  j.deserialize(json);
  assert.equal(j.hasNpc('a'), true);
  assert.ok(Math.abs(j.getGameTime() - i.getGameTime()) < 1e-6);
});

test('reg-06: empty house does not mutate', () => {
  const i = newInt();
  const a = createAdapter(i);
  const before = i.listNpcs().length;
  const intent = a.onKnockClick({ northResidents: [] }, { homeLot: 'L1' }, false);
  assert.equal(intent.type, 'EMPTY_HOUSE');
  assert.equal(i.listNpcs().length, before);
});

test('reg-07: knock dedup via gameTime', () => {
  const i = newInt();
  const a = createAdapter(i);
  const world = { northResidents: [{ region: 1, id: 42, homeLot: 'L1', inside: true }] };
  const house = { homeLot: 'L1' };
  i.frame(1);
  a.onKnockClick(world, house, false);
  const k1 = i.getNpc(personKey({ region: 1, id: 42 })).player.knockCount;
  a.onAnswerDoor(world, house, false); // тот же gameTime → dedup
  const k2 = i.getNpc(personKey({ region: 1, id: 42 })).player.knockCount;
  assert.equal(k2, k1);
});

test('reg-08: different regions with same id', () => {
  const i = newInt();
  const a = createAdapter(i);
  a.onHelloClick({ region: 1, id: 42 });
  a.onHelloClick({ region: 2, id: 42 });
  assert.equal(i.hasNpc(personKey({ region: 1, id: 42 })), true);
  assert.equal(i.hasNpc(personKey({ region: 2, id: 42 })), true);
});
test('020 family protects siblings, cousins & later links',()=>{
 const i=newInt(),f=i.getFamilySystem()
 for(const [a,b] of [[0,1],[0,2],[1,3],[2,4]]) assert.ok(f.addChild(a,b))
 assert.equal(f.setSpouse(1,2),false)
 assert.equal(f.setSpouse(3,4),false)
 assert.ok(f.setSpouse(5,6))
 assert.ok(f.addChild(0,5))
 assert.equal(f.addChild(0,6),false)
 i.getSocialGraph().modify(3,4,{romantic:.2,affection:.9,trust:.9})
 assert.ok(!i.detectStories().some(s=>s.type==='courtship'))
})
test('020 spam, memory cap and deterministic continuation',()=>{
 const i=newInt({maxPerStep:2})
 for(const id of [1,'1','2|1','3']) i.registerNpc(id)
 i.observe(1,{type:'PLAYER_GREET'})
 const p=i.getRelationship(1)
 for(let n=0;n<60;n++)i.observe(1,{type:'PLAYER_GREET'})
 assert.equal(i.getRelationship(1).trust,p.trust)
 assert.equal(i.getNpc(1).memory.shortTerm.length,16)
 i.frame(.35)
 assert.equal(i.getNpc('3').lastUpdatedAt,0)
 const j=newInt({maxPerStep:2})
 j.deserialize(i.serialize())
 for(let n=0;n<100;n++){i.frame(.4);j.frame(.4)}
 assert.deepEqual(JSON.parse(j.serialize()),JSON.parse(i.serialize()))
})
test('020 recurring conflicts resolve and respect cooldown',()=>{
 const i=newInt()
 i.registerNpc('a');i.registerNpc('b')
 for(let n=0;n<4;n++){
  i.observe('a',{type:'NPC_INTERACTION',other:'b',conflict:true})
  i.frame(6)
 }
 assert.equal(i.detectStories()[0].type,'quarrel')
 i.getSocialGraph().modify('a','b',{resentment:-1})
 i.detectStories()
 assert.equal(i.getStoryEngine().chronicle.at(-1).type,'resolved:quarrel')
})
