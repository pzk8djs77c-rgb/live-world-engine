import { SCHEMA_VERSION, VERSION, CREATURES_ENABLED, LIMITS, createClock, hashId, createRng, moonPhase, isNight, dayFraction, DAY_SECONDS, safeNum } from './core.js';
import { CREATURE_FACTORIES, CREATURE_UPDATERS } from './creatures.js';
import { createEventSystem, EVENT_TYPES } from './events.js';
import { createScheduler } from './scheduler.js';
import { decayMemory, rememberPlayer, rememberEvent } from './memory.js';

export function createCreatureManager(options = {}) {
  const cfg = {
    enabled: options.enabled ?? CREATURES_ENABLED,
    maxCreatures: options.maxCreatures ?? LIMITS.maxCreatures,
    fixedStep: options.fixedStep ?? 0.25,
    maxStepsPerFrame: options.maxStepsPerFrame ?? 16,
    maxPerStep: options.maxPerStep ?? LIMITS.maxCreaturesPerStep,
    surfaceHeightProvider: options.surfaceHeightProvider ?? null,
    ...options,
  };

  const clock = options.calendar??createClock(options.initialTime ?? 0);
  const creatures = new Map();
  const creaturesList = []; // persistent array (used by cursor)
  let cursor = 0;
  const byType = new Map();
  const eventSystem = createEventSystem({ ...(options.events || {}), onStart: handleEventStart, onEnd: handleEventEnd,
    // Keep incompatible storms blocked through landing and the walk to the hoard.
    deferEnd: ev => ev.type === EVENT_TYPES.DRAGON_FLIGHT && ev.participants.some(({id}) => {
      const dragon=creatures.get(id);
      return dragon && (dragon.lastFlightAt === null || dragon.lastFlightAt < ev.startedAt);
    })
  });
  let paused = false;
  let timeScale = 1;
  let context = {
    weather: 'clear', season: 'summer',
    danger: 0,
    playerPosition: null,
    playerDistance: Infinity,
    caravan: null,
    npcNear: false,
    dangerPosition: null,
  };
  let prevActiveEventIds = new Set();

  const baseHooks = {
    onCreatureSpawn: options.onCreatureSpawn ?? null,
    onCreatureStateChange: options.onCreatureStateChange ?? null,
    onEventStart: options.onEventStart ?? null,
    onEventEnd: options.onEventEnd ?? null,
    onVisualUpdate: options.onVisualUpdate ?? null,
  };

  const hooks=new Set([baseHooks]);
  function subscribe(h){ hooks.add(h); return ()=>hooks.delete(h); }
  function emit(name,...args){ for(const h of hooks) h[name]?.(...args); }
  function interact(id,kind='greet'){
    const c=creatures.get(id);
    if(!c||!c.visible||!['greet','knock','threat','gift'].includes(kind))return false;
    const now=clock.now();
    if(now-(c.cooldowns[kind]??-100)<5)return false;
    c.cooldowns[kind]=now;
    rememberPlayer(c.memory,kind,now);
    rememberEvent(c.memory,kind,now);
    return true;
  }
  const scheduler = createScheduler(stepFn, {
    step: cfg.fixedStep,
    maxStepsPerFrame: cfg.maxStepsPerFrame,
  });

  function surfaceHeight(x, z) {
    for(const h of hooks) if(h.surfaceHeightProvider){
      const y=h.surfaceHeightProvider(x,z); if(Number.isFinite(y))return y;
    }
    if (cfg.surfaceHeightProvider) {
      const y = cfg.surfaceHeightProvider(x, z);
      if (Number.isFinite(y)) return y;
    }
    return 0;
  }

  function countType(kind) { return byType.get(kind)?.size ?? 0; }
  function hasState(kind, state) {
    const set = byType.get(kind);
    if (!set) return false;
    for (const id of set) { const c = creatures.get(id); if (c && c.state === state) return true; }
    return false;
  }
  function anyDragonReadyToFly(now) {
    const set = byType.get('dragon');
    if (!set) return false;
    for (const id of set) {
      const c = creatures.get(id);
      if (!c) continue;
      if (c.lastFlightAt === null || (now - c.lastFlightAt) > c.flightCooldown) {
        if (c.state === 'sleeping' || c.state === 'waking' || c.state === 'alert') return true;
      }
    }
    return false;
  }

  function creaturePlayerDistance(c, ctx) {
    if (ctx.playerPosition) {
      return Math.hypot(c.position.x - ctx.playerPosition.x, c.position.z - ctx.playerPosition.z);
    }
    return ctx.playerDistance ?? Infinity;
  }

  function buildEventContext(now) {
    return {
      dragonCount: countType('dragon'),
      werewolfCount: countType('werewolf'),
      vampireCount: countType('vampire'),
      undeadCount: countType('undead'),
      knightCount: countType('knight'),
      mageCount: countType('mage'),
      forestSpiritCount: countType('forest_spirit'),
      anyDragonReady: anyDragonReadyToFly(now),
      hasDragonFlying: hasState('dragon', 'flying'),
      hasMagicStorm: eventSystem.isActive(EVENT_TYPES.MAGIC_STORM),
      hasMageGathering: eventSystem.isActive(EVENT_TYPES.MAGE_GATHERING),
      weather: context.weather,
      season: context.season,
      danger: context.danger,
      region: null,
    };
  }

  function eventConditions() {
    return {
      [EVENT_TYPES.DRAGON_FLIGHT]: (ctx, now) =>
        ctx.dragonCount > 0 && ctx.anyDragonReady && !ctx.hasDragonFlying
        && !(options.isNightAt??isNight)(now) && ctx.weather !== 'storm',
      [EVENT_TYPES.FULL_MOON]: (ctx, now) => moonPhase(now) > 0.95 && (options.isNightAt??isNight)(now),
      [EVENT_TYPES.GHOST_PROCESSION]: (ctx, now) => (options.isNightAt??isNight)(now) && ctx.undeadCount >= 3,
      [EVENT_TYPES.MAGIC_STORM]: (ctx, now) => ctx.mageCount >= 2 && !ctx.hasMagicStorm,
      [EVENT_TYPES.MAGE_GATHERING]: (ctx, now) => ctx.mageCount >= 3 && !ctx.hasMageGathering,
      [EVENT_TYPES.KNIGHT_PROCESSION]: (ctx, now) => {
        const df = dayFraction(now);
        return ctx.knightCount >= 4 && df > 0.3 && df < 0.6;
      },
      [EVENT_TYPES.FOREST_MIGRATION]: (ctx, now) =>
        ctx.forestSpiritCount >= 5 && !(options.isNightAt??isNight)(now) && ctx.weather !== 'storm',
    };
  }

  function findParticipants(type, now, ctx) {
    const rule={
      dragon_flight:['dragon',1,1],ghost_procession:['undead',3,5],
      knight_procession:['knight',4,4],forest_migration:['forest_spirit',5,10],
      mage_gathering:['mage',3,5]
    }[type];
    if(!rule)return [];
    const [kind,min,max]=rule,groups=new Map();
    for(const id of byType.get(kind)??[]){
      const c=creatures.get(id);
      if(ctx.region!=null && c.region!==ctx.region)continue;
      if(kind==='dragon' && (!['sleeping','waking','alert'].includes(c.state)||
         c.lastFlightAt!=null && now-c.lastFlightAt<c.flightCooldown)) continue;
      if(kind==='undead' && !c.risen)continue;
      if(kind==='knight' && c.shift!=='day')continue;
      if(!groups.has(c.region))groups.set(c.region,[]);
      const list=groups.get(c.region);
      list.push({id,region:c.region,role:kind});
      if(list.length===max)return list;
    }
    return [...groups.values()].find(g=>g.length>=min)??[];
  }

  function handleEventStart(ev) {
    const now = clock.now();
    // Триггер поведения участников
    for (const p of ev.participants) {
      const c = creatures.get(p.id);
      if (!c) continue;
      const before=c.state;
      rememberEvent(c.memory,ev.type,now,.7);
      if (ev.type === EVENT_TYPES.DRAGON_FLIGHT && c.kind === 'dragon') {
        if (c.state === 'sleeping' || c.state === 'waking' || c.state === 'alert') {
          if(options.sortie){
            c.journeys=(c.journeys||0)+1
            c.longFlight=options.sortie.force||c.journeys%3===2
          }
          c.state = 'exiting_cave';
          c.stateSince = now;
          c.target = { ...c.caveEntrance };
        }
      } else if (ev.type === EVENT_TYPES.GHOST_PROCESSION && c.kind === 'undead') {
        if (c.risen) { c.target=null; c.state = 'procession'; c.stateSince = now; }
      } else if (ev.type === EVENT_TYPES.MAGE_GATHERING && c.kind === 'mage') {
        c.state = 'traveling_to_gathering';
        c.stateSince = now;
        c.target = ev.data.gatheringPoint ? { ...ev.data.gatheringPoint } : { ...c.tower };
      } else if (ev.type === EVENT_TYPES.FOREST_MIGRATION && c.kind === 'forest_spirit') {
        c.state = 'migrating';
        c.stateSince = now;
        c.target = ev.data.migrationTarget ? { ...ev.data.migrationTarget } : {
          x: c.home.x + 30, y: 0, z: c.home.z + 30,
        };
      } else if (ev.type === EVENT_TYPES.KNIGHT_PROCESSION && c.kind === 'knight') {
        c.state = 'patrolling';
        c.stateSince = now;
      }
      if(c.state!==before)emit('onCreatureStateChange',c.id,before,c.state);
    }
    emit('onEventStart',structuredClone(ev));
  }

  function handleEventEnd(ev) {
    emit('onEventEnd',structuredClone(ev));
  }

  // ─── Главный шаг ─────────────────────────────────────────────────────────
  function stepFn(dt) {
    if(!options.calendar)clock.advance(dt);
    const now = clock.now();
    const total = creaturesList.length;

    // 1. Обновление событий (до существ — чтобы участники получили поведение в этом же шаге)
    const evCtx = buildEventContext(now);
    eventSystem.update(now, dt, evCtx, eventConditions(), findParticipants);

    // 2. Обновление существ через cursor
    if (total > 0) {
      const stepsToDo = Math.min(cfg.maxPerStep, total);
      let processed = 0;
      while (processed < stepsToDo) {
        const id = creaturesList[cursor];
        const c = creatures.get(id);
        if (c) {
          const dtSince = now - (c.lastUpdatedAt ?? 0);
          if (dtSince > 0) {
            const updater = (c.kind==='knight' && options.knightRoutine) || CREATURE_UPDATERS[c.kind];
            if (updater) {
              const prevState = c.state;
              const perDist = creaturePlayerDistance(c, context);
              const ctx = {
                weather: context.weather, season: context.season,
                danger: context.danger,
                playerDistance: perDist,
                night:options.isNightAt?.(now),
                playerPosition: context.playerPosition,
                caravan: context.caravan,
                npcNear: context.npcNear,
                dangerPosition: context.dangerPosition,
                magicStorm: eventSystem.isActive(EVENT_TYPES.MAGIC_STORM),
                mageGatheringActive: eventSystem.getActive(EVENT_TYPES.MAGE_GATHERING)?.participants.some(p=>p.id===id),
                gatheringPoint: eventSystem.getActive(EVENT_TYPES.MAGE_GATHERING)?.data?.gatheringPoint ?? null,
              };
              c.velocity={x:0,z:0};
              updater(c, now, dtSince, ctx, { surfaceHeight, sortie:options.sortie });
              c.animPhase=now-c.spawnAt;
              if(c.kind==='forest_spirit') c.visible=c.state!=='hiding';
              c.lastUpdatedAt = now;
              if (c.state !== prevState) {
                emit('onCreatureStateChange',c.id, prevState, c.state);
              }
              decayMemory(c.memory, now, dtSince);
            }
          }
        }
        cursor = (cursor + 1) % total;
        processed++;
      }
    }
  }

  // ─── Регистрация ─────────────────────────────────────────────────────────
  function registerCreature(kind, id, options = {}) {
    if (!cfg.enabled) return null;
    if (creatures.has(id)) return creatures.get(id);
    if (creatures.size >= cfg.maxCreatures) throw new Error(`Max creatures (${cfg.maxCreatures})`);
    const factory = CREATURE_FACTORIES[kind];
    if (!factory) throw new Error(`Unknown creature kind: ${kind}`);
    const c = factory(id, options);
    c.stateSince=c.spawnAt=clock.now();
    if(options.corridor)c.corridor=structuredClone(options.corridor);
    c.lastUpdatedAt = clock.now(); // избегаем «голодания» при первом апдейте
    creatures.set(id, c);
    creaturesList.push(id);
    if (!byType.has(kind)) byType.set(kind, new Set());
    byType.get(kind).add(id);
    emit('onCreatureSpawn',structuredClone(c));
    return c;
  }

  const hasCreature = id => creatures.has(id);
  const getCreature = id => {
    const c = creatures.get(id);
    return c ? JSON.parse(JSON.stringify(c)) : null;
  };
  const listCreatures = () => [...creaturesList];
  const listByKind = kind => [...(byType.get(kind) ?? [])];

  function removeCreature(id) {
    const c = creatures.get(id);
    if (!c) return false;
    creatures.delete(id);
    const idx = creaturesList.indexOf(id);
    if (idx >= 0) {
      creaturesList[idx] = creaturesList[creaturesList.length - 1];
      creaturesList.pop();
      if (idx < creaturesList.length) { /* cursor remains valid because we swapped */ }
    }
    if (cursor >= creaturesList.length) cursor = 0;
    byType.get(c.kind)?.delete(id);
    // Keep resolver order identical to the persisted cursor list.
    byType.clear();
    for(const key of creaturesList){
      const k=creatures.get(key).kind;
      if(!byType.has(k))byType.set(k,new Set());
      byType.get(k).add(key);
    }
    return true;
  }

  function pruneCreatures(validIds) {
    const valid = validIds instanceof Set ? validIds : new Set(validIds);
    const removed = [];
    for (const id of [...creatures.keys()]) {
      if (!valid.has(id)) { removeCreature(id); removed.push(id); }
    }
    return removed;
  }

  function setContext(ctx) {
    if (!ctx) return;
    if (ctx.weather != null) context.weather = ctx.weather;
    if (ctx.season != null) context.season = ctx.season;
    if (ctx.danger != null) context.danger = ctx.danger;
    if (ctx.playerPosition !== undefined) context.playerPosition = ctx.playerPosition;
    if (ctx.playerDistance != null) context.playerDistance = ctx.playerDistance;
    if (ctx.caravan !== undefined) context.caravan = ctx.caravan;
    if (ctx.npcNear != null) context.npcNear = !!ctx.npcNear;
    if (ctx.dangerPosition !== undefined) context.dangerPosition = ctx.dangerPosition;
  }

  // Calendar clients bypass the standalone accumulator and cannot advance time.
  function stepFromCalendar(ctx){
    if(!options.calendar)throw Error('No external calendar');
    if(paused || cfg.enabled===false)return;
    setContext(ctx);
    stepFn(cfg.fixedStep);
  }

  function frame(dt, ctx = {}) {
    if(options.calendar)throw Error('Time is driven by the calendar');
    if (!cfg.enabled || paused || dt <= 0) return { steps: 0 };
    setContext(ctx);
    const scaled = dt * timeScale;
    const steps = scheduler.frame(scaled);
    if(steps)emit('onVisualUpdate',clock.now());
    return { steps, gameTime: clock.now() };
  }

  const setPaused = v => { paused = !!v; };
  const isPaused = () => paused;
  const setTimeScale = v => { const n = Number(v); timeScale = Number.isFinite(n) && n >= 0 ? n : 1; };
  const getTimeScale = () => timeScale;
  const getGameTime = () => clock.now();

  // ─── forceEvent (исправление #15) ────────────────────────────────────────
  function forceEvent(type, ctxOverride = {}) {
    if (!Object.values(EVENT_TYPES).includes(type)) {
      return { error: 'invalid_type', type };
    }
    if(!cfg.enabled)return {error:'disabled'};
    if (!eventSystem.isCompatible(type)) {
      return { error: 'already_active', type };
    }
    if (eventSystem._active.size >= eventSystem.maxActive) {
      return { error: 'max_active_reached' };
    }
    const now = clock.now();
    const mergedCtx = { ...context, ...ctxOverride };
    const participants = findParticipants(type, now, mergedCtx);
    if(!eventSystem.canStart(type,now,mergedCtx,{[type]:()=>true}))return {error:'cooldown'};
    if(!participants.length && !['full_moon','magic_storm'].includes(type))return {error:'participants'};
    const ev = eventSystem.start(type, now, participants, mergedCtx, { data: ctxOverride.data || {} });
    handleEventStart(ev);
    return ev;
  }

  function getActiveEvents() { return eventSystem.getActiveEvents(); }
  function getEventLog(limit = 50) { return eventSystem.getLog(limit); }

  // ─── Сериализация (исправление #13) ──────────────────────────────────────
  function serialize() {
    const arr = [];
    for(const id of creaturesList) arr.push({id,state:creatures.get(id)});
    return JSON.stringify({
      schema: SCHEMA_VERSION,
      version: VERSION,
      gameTime: clock.now(),
      paused, timeScale,
      context: {
        weather: context.weather, season: context.season,
        danger: safeNum(context.danger, 0),
        playerPosition: context.playerPosition,
        playerDistance: Number.isFinite(context.playerDistance) ? context.playerDistance : null,
        caravan: context.caravan,
        npcNear: context.npcNear,
        dangerPosition: context.dangerPosition,
      },
      scheduler: scheduler.serialize(),
      cursor,
      creatures: arr,
      events: eventSystem.serialize(),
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
    if (!Array.isArray(data.creatures)) throw new Error('Invalid creatures');
    if (data.creatures.length > cfg.maxCreatures) throw new Error('Too many creatures');
    if (!Number.isFinite(data.gameTime) || data.gameTime < 0) throw new Error('Invalid gameTime');

    const next = new Map();
    const nextList = [];
    const seen = new Set();
    for (const entry of data.creatures) {
      if (!entry || typeof entry !== 'object') throw new Error('Invalid creature entry');
      const id = entry.id;
      if (seen.has(id)) throw new Error(`Duplicate creature id: ${id}`);
      seen.add(id);
      const c = entry.state;
      if (!c || typeof c !== 'object' || !c.kind) throw new Error('Invalid creature state');
      if (!CREATURE_FACTORIES[c.kind]) throw new Error(`Unknown kind: ${c.kind}`);
      // Восстановление null для lastFlightAt (JSON превращает -Infinity → null)
      if(c.id!==id||!c.memory?.player||c.memory.events.length>LIMITS.maxMemoryEvents||
         ![c.position.x,c.position.y,c.position.z,c.lastUpdatedAt,c.stateSince].every(Number.isFinite))throw Error('Creature payload');
      c.spawnAt??=0;
      next.set(id, c);
      nextList.push(id);
    }

    creatures.clear();
    creaturesList.length = 0;
    byType.clear();
    for (const [id, c] of next) {
      creatures.set(id, c);
      creaturesList.push(id);
      if (!byType.has(c.kind)) byType.set(c.kind, new Set());
      byType.get(c.kind).add(id);
    }
    cursor = Number.isInteger(data.cursor) && data.cursor >= 0 ? data.cursor % Math.max(1, creaturesList.length) : 0;
    if(!options.calendar)clock.set(data.gameTime);
    paused = !!data.paused;
    timeScale = Number.isFinite(data.timeScale) && data.timeScale >= 0 ? data.timeScale : 1;
    scheduler.deserialize(data.scheduler || {});
    if (data.context) {
      context.weather = data.context.weather ?? 'clear';
      context.season = data.context.season ?? 'summer';
      context.danger = data.context.danger ?? 0;
      context.playerPosition = data.context.playerPosition ?? null;
      context.playerDistance = data.context.playerDistance ?? Infinity;
      context.caravan = data.context.caravan ?? null;
      context.npcNear = !!data.context.npcNear;
      context.dangerPosition = data.context.dangerPosition ?? null;
    }
    eventSystem.deserialize(data.events || {});
  }

  return {
    version: VERSION, schema: SCHEMA_VERSION, DAY_SECONDS,stepFromCalendar,
    enabled: cfg.enabled,
    registerCreature, hasCreature, getCreature, listCreatures, listByKind,
    removeCreature, pruneCreatures,
    setContext, frame,
    setPaused, isPaused, setTimeScale, getTimeScale, getGameTime,
    serialize, deserialize,
    subscribe,interact,forceEvent, getActiveEvents, getEventLog,
    getEventSystem: () => eventSystem,
    _reset() {
      creatures.clear(); creaturesList.length = 0; byType.clear();
      cursor = 0; clock.reset?.(); paused = false; timeScale = 1; scheduler.reset();
      eventSystem.deserialize({});
      context = { weather: 'clear', season: 'summer', danger: 0, playerPosition: null,
                  playerDistance: Infinity, caravan: null, npcNear: false, dangerPosition: null };
    },
  };
}
