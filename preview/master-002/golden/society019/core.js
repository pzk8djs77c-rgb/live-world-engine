export const SCHEMA_VERSION = 261;
export const VERSION = 259;
export const DAY_SECONDS = 60;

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
  return hashString('s:' + String(id));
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

// Managed clock — вся симуляция использует его. Date.now() запрещён в логике.
export function createClock() {
  let t = 0;
  return {
    now: () => t,
    advance: dt => (t += dt),
    set: v => { t = Number.isFinite(v) && v >= 0 ? v : 0; },
    reset: () => { t = 0; },
  };
}
