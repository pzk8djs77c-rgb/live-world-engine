import { clamp01, LIMITS, safeNum } from './core.js';

// Память существа: встречи с игроком, знакомство, страх, доверие, затухание.
export function createCreatureMemory() {
  return {
    player: {
      met: false,
      firstMetAt: null,
      lastMetAt: null,
      encounters: 0,
      familiarity: 0,
      fear: 0,
      trust: 0,
      lastGreetingAt: null,
      lastKnockAt: null,
    },
    events: [], // [{ type, at, weight }] — ограниченный список
  };
}

export function decayMemory(m, now, dt) {
  // Медленное затухание отношений к игроку
  const p = m.player;
  const rate = Math.exp(-0.0001 * dt);
  p.familiarity *= Math.exp(-0.00005 * dt);
  p.trust *= Math.exp(-0.00004 * dt);
  p.fear *= Math.exp(-0.0002 * dt);
  // Затухание событий памяти
  for (let i = m.events.length - 1; i >= 0; i--) {
    const e = m.events[i];
    e.weight *= Math.exp(-0.0001 * dt);
    if (e.weight < 0.01) m.events.splice(i, 1);
  }
  // Если встреча была давно — снижаем familiarity
  if (p.lastMetAt !== null && (now - p.lastMetAt) > 3 * 60) {
    p.familiarity *= Math.exp(-0.0001 * dt);
  }
}

export function rememberPlayer(m, kind, now) {
  const p = m.player;
  if (kind === 'greet') {
    if (!p.met) {
      p.met = true;
      p.firstMetAt = now;
    }
    p.encounters++;
    p.lastMetAt = now;
    p.lastGreetingAt = now;
    p.familiarity = clamp01(p.familiarity + 0.06 * (1 - p.familiarity * 0.5));
    p.trust = clamp01(p.trust + 0.02);
  } else if (kind === 'knock') {
    if (!p.met) {
      p.met = true;
      p.firstMetAt = now;
    }
    p.encounters++;
    p.lastMetAt = now;
    p.lastKnockAt = now;
    p.familiarity = clamp01(p.familiarity + 0.03);
  } else if (kind === 'threat') {
    p.fear = clamp01(p.fear + 0.3);
  } else if (kind === 'gift') {
    p.trust = clamp01(p.trust + 0.1);
    p.familiarity = clamp01(p.familiarity + 0.1);
  }
}

export function rememberEvent(m, type, now, weight = 0.3) {
  m.events.push({ type, at: now, weight: clamp01(weight) });
  if (m.events.length > LIMITS.maxMemoryEvents) {
    m.events.sort((a, b) => a.weight - b.weight);
    m.events.shift();
  }
}

export function recallPlayerAttitude(m) {
  const p = m.player;
  if (!p.met) return 'stranger';
  if (p.fear > 0.5) return 'frightened';
  if (p.trust > 0.6 && p.familiarity > 0.5) return 'friendly';
  if (p.familiarity > 0.2) return 'acquainted';
  return 'neutral';
}

export function serializeMemory(m) {
  return {
    player: { ...m.player },
    events: m.events.map(e => ({ ...e })),
  };
}
export function deserializeMemory(m, d) {
  if (!d || typeof d !== 'object') return;
  m.player = { ...m.player, ...(d.player || {}) };
  m.events = [];
  for (const e of d.events || []) {
    if (e && typeof e === 'object' && Number.isFinite(e.at)) {
      m.events.push({ type: String(e.type || 'event'), at: e.at, weight: safeNum(e.weight, 0.3) });
    }
  }
}
