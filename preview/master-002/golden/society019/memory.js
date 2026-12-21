import { clamp01 } from './core.js';

export function createMemoryStore(options = {}) {
  const shortCap = options.shortTermCapacity ?? 16;
  const longCap = options.longTermCapacity ?? 64;
  const shortTerm = [];
  const longTerm = [];
  let counter = 0;

  function add(entry, now) {
    const e = {
      id: entry.id ?? ('m_' + (++counter)),
      type: entry.type ?? 'event',
      subject: entry.subject ?? null,
      content: entry.content ?? '',
      weight: clamp01(entry.weight ?? 0.3),
      createdAt: now,
      lastUpdated: now,
      longTerm: !!entry.longTerm,
    };
    if (e.longTerm) {
      longTerm.push(e);
      if (longTerm.length > longCap) {
        longTerm.sort((a, b) => a.weight - b.weight);
        longTerm.shift();
      }
    } else {
      shortTerm.push(e);
      if (shortTerm.length > shortCap) {
        shortTerm.sort((a, b) => a.weight - b.weight);
        shortTerm.shift();
      }
    }
    return e;
  }

  // Затухание относительно lastUpdated, НЕ createdAt.
  // Каждое обновление сбрасывает lastUpdated — нет двойного экспоненциального затухания.
  function decay(now, rates = { short: 0.02, long: 0.001 }) {
    for (let i = shortTerm.length - 1; i >= 0; i--) {
      const e = shortTerm[i];
      const dt = now - e.lastUpdated;
      if (dt <= 0) continue;
      e.weight *= Math.exp(-rates.short * dt);
      e.lastUpdated = now;
      if (e.weight < 0.02) shortTerm.splice(i, 1);
    }
    for (let i = longTerm.length - 1; i >= 0; i--) {
      const e = longTerm[i];
      const dt = now - e.lastUpdated;
      if (dt <= 0) continue;
      e.weight *= Math.exp(-rates.long * dt);
      e.lastUpdated = now;
      if (e.weight < 0.02) longTerm.splice(i, 1);
    }
  }

  function recall(subject, now, threshold = 0.05) {
    const result = [];
    for (const e of shortTerm) if (e.subject === subject && e.weight >= threshold) result.push(e);
    for (const e of longTerm) if (e.subject === subject && e.weight >= threshold) result.push(e);
    return result.sort((a, b) => b.weight - a.weight);
  }

  function reinforce(subject, type, delta, now) {
    for (const e of [...shortTerm, ...longTerm]) {
      if (e.subject === subject && e.type === type) {
        e.weight = clamp01(e.weight + delta);
        e.lastUpdated = now;
        return e;
      }
    }
    return null;
  }

  function summarize() {
    let positive = 0, negative = 0;
    for (const e of [...shortTerm, ...longTerm]) {
      if (e.type === 'positive') positive += e.weight;
      else if (e.type === 'negative') negative += e.weight;
    }
    return { positive, negative };
  }

  function serialize() {
    return {
      shortTerm: shortTerm.map(e => ({ ...e })),
      longTerm: longTerm.map(e => ({ ...e })),
      counter,
    };
  }
  function deserialize(data) {
    shortTerm.length = 0; longTerm.length = 0;
    for (const e of data.shortTerm || []) shortTerm.push({ ...e });
    for (const e of data.longTerm || []) longTerm.push({ ...e });
    counter = data.counter || 0;
  }

  return { add, decay, recall, reinforce, summarize, serialize, deserialize, shortTerm, longTerm };
}
