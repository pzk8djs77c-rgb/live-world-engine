export const SCHEMA_VERSION = 262;
export const VERSION = 259;
export const DAY_SECONDS = 60;
export const CREATURES_ENABLED = false;

export function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
export function hashId(id) {
  if (typeof id === 'number' && Number.isFinite(id)) {
    let h = id | 0;
    h = Math.imul(h ^ 0x259, 0x9e3779b1);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    return (h ^ (h >>> 16)) >>> 0;
  }
  return hashString('c:' + String(id));
}
export function createRng(seed) {
  let state = (typeof seed === 'number' ? seed : hashString(String(seed))) >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function next() {
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (x, lo, hi) => x < lo ? lo : x > hi ? hi : x;
export const clamp01 = x => clamp(x, 0, 1);
export const lerp = (a, b, t) => a + (b - a) * clamp01(t);

// Managed clock — единственный источник времени в логике
export function createClock(initial = 0) {
  let t = Number.isFinite(initial) && initial >= 0 ? initial : 0;
  return {
    now: () => t,
    advance: dt => { if (dt > 0) t += dt; },
    set: v => { t = Number.isFinite(v) && v >= 0 ? v : 0; },
    reset: () => { t = 0; },
  };
}

export const LIMITS = {
  maxCreatures: 2000,
  maxEventsActive: 8,
  maxEventLog: 500,
  maxCreaturesPerStep: 64,
  maxMemoryEvents: 24,
  maxDistance: 1e6,
};

export function moonPhase(gameTime) {
  const day = gameTime / DAY_SECONDS;
  const phase = ((day % 28) / 28) * Math.PI * 2;
  return 0.5 - 0.5 * Math.cos(phase);
}
export function dayFraction(gameTime) {
  return (gameTime % DAY_SECONDS) / DAY_SECONDS;
}
export function isNight(gameTime) {
  const df = dayFraction(gameTime);
  return df >= 0.66 || df < 0.22;
}

// Безопасные числа для JSON (не Infinity/NaN)
export function safeNum(v, fallback = 0) {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  return fallback;
}
export function safeObj(v) {
  return v && typeof v === 'object' ? v : {};
}
