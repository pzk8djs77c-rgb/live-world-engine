import { SCHEMA_VERSION, VERSION, DAY_SECONDS, clamp01, createClock } from './core.js';
import {
  createPersonality, createRoutine, createNeeds, updateNeeds,
  createEmotions, updateEmotions, computeMood, satisfyNeed, routineSlot, TRAIT_KEYS,
} from './personality.js';
import { createMemoryStore } from './memory.js';
import { createRegionalIndex, createSocialGraph, createRumorSystem, createFamilySystem } from './social.js';
import { createDecisionEngine } from './decision.js';
import { createPlayerModel } from './player.js';
import { createStoryEngine } from './story.js';
import { createScheduler } from './scheduler.js';

export function createIntelligence(options = {}) {
  const cfg = {
    maxNpcs: options.maxNpcs ?? 2000,
    maxMemoriesShort: options.maxMemoriesShort ?? 16,
    maxMemoriesLong: options.maxMemoriesLong ?? 64,
    fixedStep: options.fixedStep ?? 0.25,
    maxStepsPerFrame: options.maxStepsPerFrame ?? 64,
    ...options,
  };

  const clock = options.calendar??createClock();
  if(!options.calendar)clock.set(options.initialTime);
  let cursor=0, ids=[];
  const budget=options.maxPerStep ?? 64;
  const npcs = new Map();
  const regionalIndex = createRegionalIndex();
  const socialGraph = createSocialGraph();
  const rumorSystem = createRumorSystem();
  const familySystem = createFamilySystem();
  const playerModel = createPlayerModel(options.player || {});
  const decisionEngine = createDecisionEngine(options.decision || {});
  const storyEngine = createStoryEngine(options.story || {});

  let paused = false;
  let timeScale = 1;
  let context = { weather: 'clear', season: 'summer', danger: 0, night: false };

  // Единственный путь тика: через scheduler. Внутри step — реальные вычисления.
  const scheduler = createScheduler(stepFn, { step: cfg.fixedStep, maxStepsPerFrame: cfg.maxStepsPerFrame });

  function stepFn(dt) {
    if(!options.calendar)clock.advance(dt);
    const now = clock.now();

    // 1. Per-NPC вычисления
    for (let n=0; n<Math.min(budget,ids.length); n++) {
      const s=npcs.get(ids[cursor]);
      cursor=(cursor+1)%ids.length;
      const dt=now-s.lastUpdatedAt;
      s.lastUpdatedAt=now;
      const activity = s.currentIntent?.type ?? 'idle';
      updateNeeds(s.needs, activity, dt, { danger: context.danger, weather: context.weather });
      updateEmotions(s.emotions, s.personality, s.needs, dt, { danger: context.danger });
      s.mood = computeMood(s.personality, s.needs, s.emotions);
      s.memory.decay(now);
      playerModel.decay(s.player, dt);

      // Принять решение (может завершить текущее занятие и удовлетворить потребность)
      const dayFraction = (now % DAY_SECONDS) / DAY_SECONDS;
      const ctx = {
        weather: context.weather,
        timeOfDay: dayFraction,
        danger: context.danger,
        nearbySocial: s._nearbySocial ?? 0,
        isNight: context.night || dayFraction >= 0.66 || dayFraction < 0.22,
      };
      ctx.preview=!!(s.activity && options.plannerOwnsActivity);
      const decision = decisionEngine.decide({
        personality: s.personality,
        needs: s.needs,
        currentIntent: s.currentIntent,
        intentSince: s.intentSince,
        routine: s.routine,
      }, ctx, now);

      if (s.activity && options.plannerOwnsActivity) {
        if (s.currentIntent?.type !== s.activity) s.intentSince=now;
        s.currentIntent={type:s.activity,duration:DAY_SECONDS,score:1};
      } else if (decision.switched) {
        s.currentIntent = { type: decision.type, duration: decision.duration, score: decision.score };
        s.intentSince = now;
      }
    }

    // 2. Социальные взаимодействия (детерминированно, батчами)
    processSocialStep(now);

    // 3. Обнаружение историй
    if (Math.floor(now / 30) !== Math.floor((now - dt) / 30)) {
      storyEngine.detect(socialGraph, familySystem, now);
    }
  }

  // Социальные взаимодействия: O(N × maxNeighbors), НЕ O(N²)
  function processSocialStep(now) {
    const tickId = scheduler.getTotalSteps();
    const rng = createRngFromSeed(tickId);
    if (options.plannerOwnsActivity) return;
    if (ids.length === 0) return;
    // Выбираем 5% NPC за шаг для социальных действий (детерминированно)
    const sampleSize = Math.min(budget,ids.length, Math.max(1, Math.floor(ids.length / 20)));
    for (let k = 0; k < sampleSize; k++) {
      const id = ids[Math.floor(rng() * ids.length)];
      const npc = npcs.get(id);
      if (!npc) continue;
      if (npc.needs.company < 0.5) continue;
      // Региональный индекс → ограниченный список соседей
      const neighbors = regionalIndex.sampleNearby(id, 4);
      if (neighbors.length === 0) continue;
      const targetId = neighbors[Math.floor(rng() * neighbors.length)];
      const target = npcs.get(targetId);
      if (!target) continue;
      // Взаимодействие
      const r = socialGraph.modify(id, targetId, {
        familiarity: 0.05, trust: 0.02, affection: 0.02,
      }, now);
      // Взаимные последствия
      satisfyNeed(npc.needs, 'social');
      satisfyNeed(target.needs, 'social');
      npc.emotions.joy = clamp01(npc.emotions.joy + 0.05);
      target.emotions.joy = clamp01(target.emotions.joy + 0.05);
      npc.memory.add({ type: 'positive', subject: targetId, content: 'social', weight: 0.3 }, now);
      target.memory.add({ type: 'positive', subject: id, content: 'social', weight: 0.3 }, now);
    }
  }

  function createRngFromSeed(seed) {
    let state = (seed | 0) + 0x9e3779b9;
    return () => {
      state = (state + 0x6D2B79F5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ─── Регистрация ─────────────────────────────────────────────────────────
  function registerNpc(id, overrides = {}) {
    const t = typeof id;
    if (t !== 'string' && t !== 'number') throw new Error('NPC id must be string or number');
    if (t === 'number' && !Number.isFinite(id)) throw new Error('Numeric id must be finite');
    if (npcs.has(id)) return npcs.get(id);
    if (npcs.size >= cfg.maxNpcs) throw new Error(`Max NPC limit (${cfg.maxNpcs})`);

    const personality = createPersonality(id, overrides.personality || overrides);
    const routine = createRoutine(personality, id);
    const needs = createNeeds(overrides.needs || {});
    const emotions = createEmotions();
    const memory = createMemoryStore({
      shortTermCapacity: cfg.maxMemoriesShort,
      longTermCapacity: cfg.maxMemoriesLong,
    });
    const player = playerModel.createState();
    const state = {
      id, personality, routine, needs, emotions, memory, player,
      currentIntent: null, intentSince: clock.now(), mood: 0,
      activity: null, region: overrides.region ?? 1,
      _nearbySocial: 0,
    };
    state.lastUpdatedAt=clock.now();
    ids.push(id);
    npcs.set(id, state);
    regionalIndex.add(id, state.region);
    return state;
  }

  const hasNpc = id => npcs.has(id);
  const getNpc = id => { const s = npcs.get(id); return s ? cloneState(s) : null; };
  const listNpcs = () => [...npcs.keys()];
  const getRelationship = id => {
    const s = npcs.get(id);
    if (!s) return null;
    return {
      familiarity: s.player.familiarity, trust: s.player.trust,
      affection: s.player.affection, annoyance: s.player.annoyance,
      firstMet: s.player.firstMet, totalInteractions: s.player.totalInteractions,
      mood: s.mood, currentActivity: s.currentIntent?.type ?? null,
    };
  };

  function pruneNpcs(validIds) {
    const valid = validIds instanceof Set ? validIds : new Set(validIds);
    const removed = [];
    for (const id of npcs.keys()) if (!valid.has(id)) { npcs.delete(id); regionalIndex.remove(id); removed.push(id); }
    ids=[...npcs.keys()]; cursor %= ids.length || 1;
    return removed;
  }

  function syncFromPlanner(id, state) {
    const s = npcs.get(id);
    if (!s || !state) return;
    if (state.needs) {
      for (const k of ['hunger','fatigue','company','fun','safety']) {
        if (Number.isFinite(state.needs[k])) s.needs[k] = clamp01(state.needs[k]);
      }
    }
    if (Number.isFinite(state.energy)) s.needs.fatigue = clamp01(1 - state.energy);
    if (Number.isFinite(state.social)) s.needs.company = clamp01(1 - state.social);
    if (state.activity != null) {
      const activity=state.stage==='sleep'?'sleep':state.activity;
      if(options.plannerOwnsActivity && s.activity && s.activity!==activity && clock.now()-s.intentSince>=.75)
        satisfyNeed(s.needs,s.activity);
      s.activity=activity;
    }
    if (state.region != null && state.region !== s.region) {
      regionalIndex.remove(id);
      s.region = state.region;
      regionalIndex.add(id, state.region);
    }
  }

  // ─── Наблюдение ──────────────────────────────────────────────────────────
  function observe(npcId, event) {
    const s = npcs.get(npcId);
    if (!s || !event) return null;
    const now = clock.now();

    switch (event.type) {
      case 'PLAYER_GREET': {
        const obs = playerModel.observeGreet(s.player, s.personality, now);
        s.memory.add({
          type: obs.repeated ? 'negative' : 'positive',
          subject: 'player', content: 'greeting',
          weight: obs.repeated ? 0.2 : 0.5,
        }, now);
        s.emotions.joy = clamp01(s.emotions.joy + (obs.repeated ? -0.05 : 0.05));
        s.needs.company = clamp01(s.needs.company + (obs.repeated ? 0.005 : -0.04));
        return { type: 'GREET_OBSERVED', ...obs };
      }
      case 'PLAYER_KNOCK': {
        const obs = playerModel.observeKnock(s.player, s.personality, now);
        s.memory.add({ type: 'negative', subject: 'player', content: 'knock', weight: 0.4 }, now);
        s.emotions.anger = clamp01(s.emotions.anger + 0.03);
        return { type: 'KNOCK_OBSERVED', ...obs };
      }
      case 'NPC_INTERACTION': {
        const other = event.other;
        const t=npcs.get(other);
        if (t && other!==npcId && t.region===s.region) {
          const prev=socialGraph.get(npcId,other);
          if (prev && now-prev.lastInteraction<5) return null;
          const argument=event.conflict ?? (s.mood+t.mood<-.25 && s.personality.traits.agreeableness<.5);
          socialGraph.modify(npcId,other,argument
            ? {rivalry:.22, resentment:.2, trust:-.08}
            : {familiarity:.09,trust:.05, affection:.05, resentment:-.12,rivalry:-.1},now);
          for (const a of [s,t]) {
            const emotion=argument?'anger':'joy';
            a.emotions[emotion]=clamp01(a.emotions[emotion]+.1);
            a.memory.add({type:argument?'negative':'positive',subject:a===s?other:npcId,weight:.5},now);
            if (!argument) satisfyNeed(a.needs,'social');
          }
          if (argument) rumorSystem.add({subject:other, origin:npcId, content:'quarrel',now});
        }
        return { type: 'NPC_INTERACTION_OBSERVED' };
      }
      case 'DANGER': {
        s.needs.safety = clamp01(s.needs.safety - 0.3);
        s.emotions.fear = clamp01(s.emotions.fear + 0.2);
        return { type: 'DANGER_OBSERVED' };
      }
      case 'STATE': { syncFromPlanner(npcId, event); return { type: 'STATE_SYNCED' }; }
      default: return null;
    }
  }

  // ─── Решение (для внешних вызовов, НЕ для внутреннего цикла) ────────────
  function decide(npcId, ctx = {}) {
    const s = npcs.get(npcId);
    if (!s) return { type: 'UNKNOWN_NPC' };
    const now = clock.now();
    const isNight = ctx.isNight ?? (ctx.dayFraction != null
      ? (ctx.dayFraction >= 0.66 || ctx.dayFraction < 0.22) : context.night);

    if (ctx.event === 'GREET') {
      return playerModel.decideGreet(s.player, s.personality, now, { ...ctx, isNight });
    }
    if (ctx.event === 'KNOCK') {
      const response=playerModel.decideKnock(s.player,s.personality,now,{ ...ctx,isNight });
      if(s.activity==='sleep' && response.type!=='FREQUENT_KNOCK')return {type:'NIGHT_VISIT'};
      return response;
    }
    const dayFraction = (now % DAY_SECONDS) / DAY_SECONDS;
    return decisionEngine.decide({
      personality: s.personality,
      needs: s.needs,
      currentIntent: s.currentIntent,
      intentSince: s.intentSince,
      routine: s.routine,
    }, {
      preview:true, weather: ctx.weather ?? context.weather,
      timeOfDay: ctx.dayFraction ?? dayFraction,
      danger: ctx.danger ?? context.danger,
      nearbySocial: ctx.nearbySocial ?? 0,
    }, now);
  }

  // ─── Единственный путь тика — через scheduler ────────────────────────────
  // Calendar clients bypass the standalone accumulator and cannot advance time.
  function setContext(ctx){
    for(const k of ['weather','season','danger','night'])if(ctx[k]!=null)context[k]=ctx[k];
  }
  function stepFromCalendar(ctx){
    if(!options.calendar)throw Error('No external calendar');
    if(paused || cfg.enabled===false)return;
    setContext(ctx);
    stepFn(cfg.fixedStep);
  }

  function frame(dt, ctx = {}) {
    if(options.calendar)throw Error('Time is driven by the calendar');
    if (paused) return { steps: 0 };
    setContext(ctx);
    const scaled = dt * timeScale;
    const steps = scheduler.frame(scaled);
    return { steps, gameTime: clock.now() };
  }

  const setPaused = v => { paused = !!v; };
  const isPaused = () => paused;
  const setTimeScale = v => { const n = Number(v); timeScale = Number.isFinite(n) && n >= 0 ? n : 1; };
  const getTimeScale = () => timeScale;
  const getGameTime = () => clock.now();

  // ─── Сериализация ────────────────────────────────────────────────────────
  function cloneState(s) {
    return JSON.parse(JSON.stringify({
      id: s.id,lastUpdatedAt:s.lastUpdatedAt,
      personality: s.personality,
      routine: s.routine,
      needs: s.needs,
      emotions: s.emotions,
      memory: s.memory.serialize(),
      player: s.player,
      currentIntent: s.currentIntent,
      intentSince: s.intentSince,
      mood: s.mood,
      activity: s.activity,
      region: s.region,
    }));
  }

  function serialize() {
    const arr = [];
    for (const [id, s] of npcs) arr.push({ id, state: cloneState(s) });
    return JSON.stringify({
      schema: SCHEMA_VERSION,
      version: VERSION,
      gameTime: clock.now(),
      paused, timeScale, cursor,context,scheduler:scheduler.serialize(),
      npcs: arr,
      regional: regionalIndex.serialize(),
      social: socialGraph.serialize(),
      rumors: rumorSystem.serialize(),
      families: familySystem.serialize(),
      stories: storyEngine.serialize(),
    });
  }

  function deserialize(json) {
    let data;
    try { data = typeof json === 'string' ? JSON.parse(json) : json; }
    catch (e) { throw new Error('Invalid JSON: ' + e.message); }
    if(options.calendar && data?.gameTime!==clock.now())throw Error('Calendar mismatch');
    if (!data || typeof data !== 'object') throw new Error('Invalid payload');
    if (data.schema !== SCHEMA_VERSION) throw new Error(`Schema mismatch: ${data.schema} != ${SCHEMA_VERSION}`);
    if (data.version !== VERSION) throw new Error(`Version mismatch: ${data.version} != ${VERSION}`);
    if (!Array.isArray(data.npcs)) throw new Error('Invalid npcs');
    if (data.npcs.length > cfg.maxNpcs) throw new Error(`Too many NPCs: ${data.npcs.length} > ${cfg.maxNpcs}`);
    if (!Number.isFinite(data.gameTime) || data.gameTime < 0) throw new Error('Invalid gameTime');

    if (data.cursor!=null && (!Number.isInteger(data.cursor)||data.cursor<0||data.cursor>=Math.max(data.npcs.length,1))) throw Error('cursor');
    const next = new Map();
    const seenIds = new Set();
    for (const entry of data.npcs) {
      if (!entry || typeof entry !== 'object') throw new Error('Invalid NPC entry');
      const id = entry.id;
      if (typeof id !== 'string' && typeof id !== 'number') throw new Error('Invalid id type');
      if (typeof id === 'number' && !Number.isFinite(id)) throw new Error('Invalid numeric id');
      if (seenIds.has(id)) throw new Error(`Duplicate id: ${id}`);
      seenIds.add(id);

      const st = entry.state;
      if (!st || typeof st !== 'object') throw new Error('Missing state');
      if (!st.personality || !st.personality.traits) throw new Error('Missing personality');
      for (const k of TRAIT_KEYS) {
        const v = st.personality.traits[k];
        if (!Number.isFinite(v) || v < 0 || v > 1) throw new Error(`Invalid trait ${k}=${v}`);
      }
      if (!st.needs) throw new Error('Missing needs');
      for (const k of ['hunger','fatigue','company','fun','safety']) {
        const v = st.needs[k];
        if (!Number.isFinite(v) || v < 0 || v > 1) throw new Error(`Invalid need ${k}=${v}`);
      }
      if (!st.player) throw new Error('Missing player');
      const memory = createMemoryStore({
        shortTermCapacity: cfg.maxMemoriesShort,
        longTermCapacity: cfg.maxMemoriesLong,
      });
      if (!st.routine || st.id!==id || st.memory.shortTerm.length>cfg.maxMemoriesShort || st.memory.longTerm.length>cfg.maxMemoriesLong) throw Error('NPC payload');
      memory.deserialize(st.memory);

      next.set(id, {
        id,
        personality: st.personality,lastUpdatedAt:st.lastUpdatedAt??data.gameTime,
        routine: st.routine,
        needs: st.needs,
        emotions: st.emotions || createEmotions(),
        memory,
        player: st.player,
        currentIntent: st.currentIntent ?? null,
        intentSince: st.intentSince ?? 0,
        mood: Number.isFinite(st.mood) ? st.mood : 0,
        activity: st.activity ?? null,
        region: st.region ?? 1,
        _nearbySocial: 0,
      });
    }

    // Атомарная замена после валидации
    npcs.clear();
    for (const [id, s] of next) npcs.set(id, s);
    ids=[...next.keys()]; cursor=data.cursor??0;
    scheduler.deserialize(data.scheduler||{});
    if (data.context) context={...data.context};
    if(!options.calendar)clock.set(data.gameTime);
    paused = !!data.paused;
    timeScale = Number.isFinite(data.timeScale) && data.timeScale >= 0 ? data.timeScale : 1;
    regionalIndex.deserialize(data.regional || {});
    socialGraph.deserialize(data.social || {});
    rumorSystem.deserialize(data.rumors || {});
    familySystem.deserialize(data.families || {});
    storyEngine.deserialize(data.stories || {});
  }

  function detectStories() { return storyEngine.detect(socialGraph, familySystem, clock.now()); }

  return {
    version: VERSION, schema: SCHEMA_VERSION, DAY_SECONDS,stepFromCalendar,
    registerNpc, hasNpc, getNpc, getRelationship, listNpcs, pruneNpcs,
    syncFromPlanner, observe, decide, frame,
    setPaused, isPaused, setTimeScale, getTimeScale, getGameTime,
    serialize, deserialize,
    detectStories,
    reputation(region) {
      let sum=0,n=0;
      for(const s of npcs.values()) if(s.region===region && s.player.firstMet) {
        sum+=s.player.trust-.35-s.player.annoyance*.5; n++;
      }
      return n?sum/n:0;
    },
    getSocialGraph: () => socialGraph,
    getStoryEngine: () => storyEngine,
    getRumorSystem: () => rumorSystem,
    getFamilySystem: () => familySystem,
    getRegionalIndex: () => regionalIndex,
    _reset() {
      ids=[]; cursor=0; npcs.clear(); clock.reset?.(); paused = false; timeScale = 1;
      regionalIndex.deserialize({}); socialGraph.deserialize({});
      rumorSystem.deserialize({}); familySystem.deserialize([]); storyEngine.deserialize({});
      scheduler.reset();
    },
  };
}
