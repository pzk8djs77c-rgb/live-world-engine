import { createRng, hashId, isNight, moonPhase, DAY_SECONDS, LIMITS } from './core.js';

export const EVENT_TYPES = {
  DRAGON_FLIGHT: 'dragon_flight',
  FULL_MOON: 'full_moon',
  GHOST_PROCESSION: 'ghost_procession',
  MAGIC_STORM: 'magic_storm',
  MAGE_GATHERING: 'mage_gathering',
  KNIGHT_PROCESSION: 'knight_procession',
  FOREST_MIGRATION: 'forest_migration',
};

// Матрица несовместимости (симметричная)
const INCOMPATIBLE = [
  [EVENT_TYPES.FULL_MOON, EVENT_TYPES.MAGIC_STORM],
  [EVENT_TYPES.MAGIC_STORM, EVENT_TYPES.DRAGON_FLIGHT],
];

// Cooldown после завершения (игровые секунды)
const COOLDOWN_AFTER = {
  [EVENT_TYPES.DRAGON_FLIGHT]: 900,
  [EVENT_TYPES.FULL_MOON]: 28 * DAY_SECONDS, // один запуск на цикл луны
  [EVENT_TYPES.GHOST_PROCESSION]: 600,
  [EVENT_TYPES.MAGIC_STORM]: 1200,
  [EVENT_TYPES.MAGE_GATHERING]: 800,
  [EVENT_TYPES.KNIGHT_PROCESSION]: 400,
  [EVENT_TYPES.FOREST_MIGRATION]: 900,
};

// Вероятность на игровую секунду
const PROBABILITY_RATE = {
  [EVENT_TYPES.DRAGON_FLIGHT]: 0.02,
  [EVENT_TYPES.FULL_MOON]: 1.0,
  [EVENT_TYPES.GHOST_PROCESSION]: 0.05,
  [EVENT_TYPES.MAGIC_STORM]: 0.01,
  [EVENT_TYPES.MAGE_GATHERING]: 0.02,
  [EVENT_TYPES.KNIGHT_PROCESSION]: 0.05,
  [EVENT_TYPES.FOREST_MIGRATION]: 0.02,
};

// Длительности (игровые секунды)
const DURATION = {
  [EVENT_TYPES.DRAGON_FLIGHT]: 25,
  [EVENT_TYPES.FULL_MOON]: 40,
  [EVENT_TYPES.GHOST_PROCESSION]: 20,
  [EVENT_TYPES.MAGIC_STORM]: 30,
  [EVENT_TYPES.MAGE_GATHERING]: 35,
  [EVENT_TYPES.KNIGHT_PROCESSION]: 25,
  [EVENT_TYPES.FOREST_MIGRATION]: 30,
};

// Требуется ли участник (событие без участников бессмысленно)
const REQUIRES_PARTICIPANT = {
  [EVENT_TYPES.DRAGON_FLIGHT]: true,
  [EVENT_TYPES.GHOST_PROCESSION]: true,
  [EVENT_TYPES.MAGE_GATHERING]: true,
  [EVENT_TYPES.KNIGHT_PROCESSION]: true,
  [EVENT_TYPES.FOREST_MIGRATION]: true,
  [EVENT_TYPES.FULL_MOON]: false,
  [EVENT_TYPES.MAGIC_STORM]: false,
};

export function createEventSystem(options = {}) {
  const maxActive = options.maxActive ?? LIMITS.maxEventsActive;
  const maxLog = Math.max(0,options.maxLog ?? LIMITS.maxEventLog);
  const active = new Map();
  const log = [];
  const cooldowns = new Map();
  const lastCheckedAt = new Map();
  const lastMoonCycle = { cycle: -1 };

  function pushLog(entry) {
    log.push(entry);
    while (log.length > maxLog) log.shift();
  }

  function isCompatible(type) {
    for (const other of active.values()) {
      if (other.type === type) return false;
      for (const [a, b] of INCOMPATIBLE) {
        if ((type === a && other.type === b) || (type === b && other.type === a)) return false;
      }
    }
    return true;
  }

  function canStart(type, now, ctx, conditions) {
    if (active.size >= maxActive) return false;
    if (!isCompatible(type)) return false;
    const last = cooldowns.get(type);
    if (last !== undefined) {
      const cd = COOLDOWN_AFTER[type] ?? 0;
      if (now - last < cd) return false;
    }
    // Полнолуние — один раз на 28-дневный цикл
    if (type === EVENT_TYPES.FULL_MOON) {
      const cycle = Math.floor(now / (28 * DAY_SECONDS));
      if (cycle === lastMoonCycle.cycle) return false;
    }
    const cond = conditions?.[type];
    return cond ? cond(ctx, now) : false;
  }

  function shouldFire(type, now) {
    const last = lastCheckedAt.get(type);
    if (last === undefined) { lastCheckedAt.set(type, now); return false; }
    const interval = Math.min(now - last, 5);
    lastCheckedAt.set(type, now);
    if (interval <= 0) return false;
    const p = (PROBABILITY_RATE[type] ?? 0) * interval;
    if (p <= 0) return false;
    if (p >= 1) return true;
    const rng = createRng(hashId(type + ':' + Math.floor(now * 1000)));
    return rng() < p;
  }

  function start(type, now, participants, ctx, extra = {}) {
    const id = 'ev_' + type + '_' + Math.floor(now);
    const event = {
      id, type, stage: 'starting',
      startedAt: now, stageSince: now,
      duration: DURATION[type] ?? 20,
      participants: participants.map(p => typeof p !== 'object' ? { id: p, role: 'participant' } : p),
      region: participants[0]?.region ?? ctx.region ?? null,
      data: { ...(extra.data || {}) },
      resolved: false,
    };
    active.set(id, event);
    pushLog({ id, type, at: now, action: 'started', participants: event.participants.map(p => p.id) });
    if (type === EVENT_TYPES.FULL_MOON) {
      lastMoonCycle.cycle = Math.floor(now / (28 * DAY_SECONDS));
    }
    return event;
  }

  function update(now, dt, ctx, conditions, participantResolver) {
    // 1. Обновление активных
    for (const [id, ev] of active) {
      const elapsed = now - ev.stageSince;
      if (ev.stage === 'starting' && elapsed >= 1) { ev.stage = 'active'; ev.stageSince = now; }
      else if (ev.stage === 'active' && elapsed >= ev.duration) { ev.stage = 'ending'; ev.stageSince = now; }
      else if (ev.stage === 'ending' && elapsed >= 2 && !options.deferEnd?.(ev)) {
        ev.resolved = true;
        active.delete(id);
        cooldowns.set(ev.type, ev.type===EVENT_TYPES.FULL_MOON?ev.startedAt:now);
        pushLog({ id, type: ev.type, at: now, action: 'ended' });
        if (options.onEnd) options.onEnd(ev);
      }
    }
    // 2. Попытка запуска
    for (const type of Object.values(EVENT_TYPES)) {
      if (!canStart(type, now, ctx, conditions)) {lastCheckedAt.set(type,now);continue;}
      if (!shouldFire(type, now)) continue;
      if (REQUIRES_PARTICIPANT[type] && !participantResolver) continue;
      const participants = participantResolver ? participantResolver(type, now, ctx) : [];
      if (REQUIRES_PARTICIPANT[type] && participants.length === 0) continue;
      const ev = start(type, now, participants, ctx);
      if (options.onStart) options.onStart(ev);
    }
  }

  function isActive(type) {
    for (const ev of active.values()) if (ev.type === type) return true;
    return false;
  }
  function getActive(type) {
    for (const ev of active.values()) if (ev.type === type) return ev;
    return null;
  }
  function getActiveEvents() {
    return [...active.values()].map(e => ({ ...e, participants: e.participants.map(p => ({ ...p })) }));
  }
  function getLog(limit = 50) {
    return log.slice(-limit).map(l => ({ ...l }));
  }

  function serialize() {
    return {
      active: [...active.entries()].map(([k, v]) => [k, {
        ...v,
        participants: v.participants.map(p => ({ ...p })),
        data: { ...v.data },
      }]),
      log: log.map(l => ({ ...l, participants: l.participants ? [...l.participants] : [] })),
      cooldowns: [...cooldowns.entries()],
      lastMoonCycle:{...lastMoonCycle},lastCheckedAt:[...lastCheckedAt],
    };
  }
  function deserialize(d) {
    lastCheckedAt.clear(); lastMoonCycle.cycle=-1;
    for(const [k,v] of d.lastCheckedAt||[]) lastCheckedAt.set(k,v);
    active.clear(); log.length = 0; cooldowns.clear();
    for (const [k, v] of d.active || []) active.set(k, { ...v, data: { ...(v.data || {}) } });
    for (const l of d.log || []) pushLog({ ...l });
    for (const [k, v] of d.cooldowns || []) cooldowns.set(k, v);
    if (d.lastMoonCycle) lastMoonCycle.cycle = d.lastMoonCycle.cycle;
  }

  return {
    maxActive,update, start, isActive, getActive, getActiveEvents, getLog,
    canStart, shouldFire, isCompatible, serialize, deserialize,
    _active: active, _log: log,
  };
}
