import { clamp01 } from './core.js';

const MAX_EDGES = 8000;
const MAX_RUMORS = 200;
const MAX_FAMILIES = 500;
const MAX_NEIGHBORS = 12;

function pairKey(a, b) {
  return JSON.stringify(JSON.stringify(a)<JSON.stringify(b)?[a,b]:[b,a]);
}

export function createRelationship() {
  return {
    familiarity: 0, trust: 0.3, affection: 0.2,
    rivalry: 0, resentment: 0, romantic: 0, family: 0,
    lastInteraction: null,
  };
}

// ─── Региональный индекс ─────────────────────────────────────────────────
export function createRegionalIndex() {
  const byRegion = new Map();  // region -> Set<id>
  const regionOf = new Map();  // id -> region
  const neighbors = new Map(); // id -> array<id> (bounded)

  function add(id, region) {
    if (regionOf.has(id)) return;
    regionOf.set(id, region);
    if (!byRegion.has(region)) byRegion.set(region, new Set());
    byRegion.get(region).add(id);
  }
  function remove(id) {
    const r = regionOf.get(id);
    if (r != null) byRegion.get(r)?.delete(id);
    regionOf.delete(id);
    neighbors.delete(id);
  }
  function getRegion(id) { return regionOf.get(id); }

  // Возвращает ограниченное число соседей в том же регионе — O(maxNeighbors)
  function sampleNearby(id, maxCount = 6) {
    const r = regionOf.get(id);
    if (r == null) return [];
    const set = byRegion.get(r);
    if (!set || set.size <= 1) return [];
    const result = [];
    for (const other of set) {
      if (other === id) continue;
      result.push(other);
      if (result.length >= maxCount) break;
    }
    return result;
  }

  function setNeighbors(id, list) {
    neighbors.set(id, list.slice(0, MAX_NEIGHBORS));
  }
  function getNeighbors(id) { return neighbors.get(id) || []; }

  function serialize() {
    return {
      byRegion: [...byRegion.entries()].map(([k, v]) => [k, [...v]]),
      regionOf: [...regionOf.entries()],
      neighbors: [...neighbors.entries()].map(([k, v]) => [k, [...v]]),
    };
  }
  function deserialize(d) {
    byRegion.clear(); regionOf.clear(); neighbors.clear();
    for (const [k, arr] of d.byRegion || []) byRegion.set(k, new Set(arr));
    for (const [k, v] of d.regionOf || []) regionOf.set(k, v);
    for (const [k, arr] of d.neighbors || []) neighbors.set(k, arr);
  }

  return { add, remove, getRegion, sampleNearby, setNeighbors, getNeighbors, serialize, deserialize };
}

// ─── Sparse social graph ─────────────────────────────────────────────────
export function createSocialGraph() {
  const edges = new Map(); // "a|b" -> relationship
  const adjacency = new Map(); // id -> Set<neighbor>
  let evicted = 0;

  function _addAdj(a, b) {
    if (!adjacency.has(a)) adjacency.set(a, new Set());
    if (!adjacency.has(b)) adjacency.set(b, new Set());
    adjacency.get(a).add(b);
    adjacency.get(b).add(a);
  }
  function _dropAdj(a, b) {
    adjacency.get(a)?.delete(b);
    adjacency.get(b)?.delete(a);
  }

  function ensure(a, b) {
    if (a === b) return null;
    const k = pairKey(a, b);
    let edge = edges.get(k);
    if (!edge) {
      if (edges.size >= MAX_EDGES) {
        // evict weakest edge (min trust+affection)
        let worstKey = null, worstScore = Infinity;
        for (const [key, r] of edges) {
          const s = r.trust + r.affection - r.resentment;
          if (s < worstScore) { worstScore = s; worstKey = key; }
        }
        if (worstKey) {
          const [ea, eb] = JSON.parse(worstKey);
          edges.delete(worstKey);
          _dropAdj(ea, eb);
          evicted++;
        } else {
          return null;
        }
      }
      edge = createRelationship();
      edges.set(k, edge);
      _addAdj(a, b);
    }
    return edge;
  }

  function get(a, b) { return edges.get(pairKey(a, b)) || null; }

  function modify(a, b, delta, now = 0) {
    const r = ensure(a, b);
    if (!r) return null;
    for (const k of ['familiarity','trust','affection','rivalry','resentment','romantic','family']) {
      if (Number.isFinite(delta[k])) r[k] = clamp01(r[k] + delta[k]);
    }
    r.lastInteraction = now;
    return r;
  }

  function decayAll(dt) {
    const rates = { familiarity: 0.0001, trust: 0.00005, affection: 0.00004, rivalry: 0.00006, resentment: 0.00008 };
    for (const r of edges.values()) {
      for (const k of Object.keys(rates)) r[k] = clamp01(r[k] - rates[k] * dt);
    }
  }

  function forEachEdge(fn) { for (const [k, r] of edges) { const [a, b] = JSON.parse(k); fn(a, b, r, k); } }

  function serialize() {
    return { edges: [...edges.entries()], adjacency: [...adjacency.entries()].map(([k, v]) => [k, [...v]]) };
  }
  function deserialize(d) {
    edges.clear(); adjacency.clear();
    for (const [k, r] of d.edges || []) edges.set(k, { ...r });
    for (const [k, arr] of d.adjacency || []) adjacency.set(k, new Set(arr));
  }

  return { get, modify, decayAll, forEachEdge, serialize, deserialize, _edges: edges, _evicted: () => evicted };
}

// ─── Слухи ───────────────────────────────────────────────────────────────
export function createRumorSystem() {
  const rumors = new Map();
  let nextId = 1;

  function add({ subject, content, origin, credibility = 0.5, now = 0 }) {
    if (rumors.size >= MAX_RUMORS) {
      // удаляем самый старый
      let oldest = null, oldestAt = Infinity;
      for (const r of rumors.values()) if (r.createdAt < oldestAt) { oldestAt = r.createdAt; oldest = r; }
      if (oldest) rumors.delete(oldest.id);
    }
    const id = 'r' + (nextId++);
    const rumor = { id, subject, content, origin, credibility, createdAt: now, spread: 0, listeners: new Set() };
    rumors.set(id, rumor);
    return rumor;
  }
  function hear(npcId, rumorId) {
    const r = rumors.get(rumorId);
    if (!r || r.listeners.has(npcId)) return false;
    r.listeners.add(npcId);
    r.spread++;
    r.credibility = clamp01(r.credibility * 0.9);
    return true;
  }
  function serialize() {
    return {
      rumors: [...rumors.values()].map(r => ({ ...r, listeners: [...r.listeners] })),
      nextId,
    };
  }
  function deserialize(d) {
    rumors.clear();
    for (const r of d.rumors || []) rumors.set(r.id, { ...r, listeners: new Set(r.listeners) });
    nextId = d.nextId || 1;
  }
  return { add, hear, serialize, deserialize, _rumors: rumors };
}

// ─── Семья (ограниченная, с защитой от невозможных связей) ────────────────
export function createFamilySystem() {
  const families = new Map(); // id -> { parents:[], children:[], spouse, siblings:[] }
  let count = 0;

  function ensure(id) {
    if (!families.has(id)) {
      if (families.size >= MAX_FAMILIES) return null;
      families.set(id, { parents: [], children: [], spouse: null, siblings: [] });
    }
    return families.get(id);
  }

  function isAncestorOf(a, b) {
    // Проверка: является ли a предком b
    if (a === b) return true;
    const fa = families.get(a);
    if (!fa) return false;
    for (const child of fa.children) if (isAncestorOf(child, b)) return true;
    return false;
  }

  function related(a,b) {
    function ancestors(id,set=new Set()) {
      if (!set.has(id)) {
        set.add(id);
        for (const p of families.get(id)?.parents??[]) ancestors(p,set);
      }
      return set;
    }
    const group=ancestors(a);
    return [...ancestors(b)].some(x=>group.has(x));
  }

  function setSpouse(a, b) {
    if (a === b) return false;
    const fa = ensure(a), fb = ensure(b);
    if (!fa || !fb) return false;
    // нельзя жениться на родственнике по прямой линии
    if (related(a,b)) return false;
    if (fa.spouse!=null && fa.spouse !== b) return false;
    if (fb.spouse!=null && fb.spouse !== a) return false;
    fa.spouse = b; fb.spouse = a;
    return true;
  }

  function addChild(parent, child) {
    if (parent === child) return false;
    const fp = ensure(parent), fc = ensure(child);
    if (!fp || !fc) return false;
    if (isAncestorOf(child, parent)) return false; // нельзя стать родителем своего предка
    if (fp.children.includes(child)) return true;
    if (fc.parents.length>=2 || fc.siblings.includes(parent) || fp.siblings.includes(child)) return false;
    fc.parents.push(parent);
    for(const [id,f] of families) if(f.spouse!=null && related(id,f.spouse)) { fc.parents.pop(); return false; }
    if (!fp.children.includes(child)) fp.children.push(child);
    if (!fc.parents.includes(parent)) fc.parents.push(parent);
    // siblings
    for (const c of fp.children) if (c !== child) {
      const fs = ensure(c);
      if (fs && !fs.siblings.includes(child)) fs.siblings.push(child);
      if (!fc.siblings.includes(c)) fc.siblings.push(c);
    }
    return true;
  }

  function get(id) { return families.get(id) || null; }
  function serialize() { return [...families.entries()]; }
  function deserialize(d) {
    families.clear();
    for (const [k, v] of d || []) families.set(k, { ...v, parents: [...v.parents], children: [...v.children], siblings: [...v.siblings] });
  }

  return { related, setSpouse, addChild, get, isAncestorOf, serialize, deserialize };
}
