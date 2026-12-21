import { clamp01, hashString } from './core.js';

const MAX_STORIES = 300;
const MAX_CHRONICLE = 500;

export function createStoryEngine(options = {}) {
  const stories = new Map();      // key -> story
  const chronicle = [];
  const storyCooldown = options.storyCooldown ?? 300; // игровых секунд
  const activeKeys = new Map();   // key -> createdAt (для cooldown)

  function makeKey(type, participants, bucket) {
    return JSON.stringify([type,...participants.map(id=>JSON.stringify(id)).sort()]);
  }

  function add({ type, participants, cause, consequence, now, weight = 0.5, lifecycle = 'active' }) {
    const bucket = Math.floor(now / storyCooldown);
    const key = makeKey(type, participants, bucket);
    const previous=stories.get(key);
    if(previous && (previous.status==='active'||now-previous.resolvedAt<storyCooldown)) return null;
    // Ограничение количества
    if (stories.size >= MAX_STORIES) {
      // Удаляем oldest resolved
      let oldest = null, oldestAt = Infinity;
      for (const s of stories.values()) {
        if (s.status === 'resolved' && s.createdAt < oldestAt) { oldestAt = s.createdAt; oldest = s; }
      }
      if (oldest) stories.delete(oldest.key);
      else return null; // все активны — не создаём
    }
    const story = {
      key, type, participants: [...participants],
      cause, consequence, createdAt: now, resolvedAt: null,
      weight: clamp01(weight), status: lifecycle,
    };
    stories.set(key, story);
    chronicle.push({ key, type, participants: story.participants, at: now,
      summary: `${type}: ${participants.join(', ')} — ${cause}` });
    if (chronicle.length > MAX_CHRONICLE) chronicle.shift();
    return story;
  }

  function resolve(key, consequence, now) {
    const s = stories.get(key);
    if (!s || s.status === 'resolved') return null;
    s.status = 'resolved';
    s.consequence = consequence;
    s.resolvedAt = now;
    chronicle.push({ key, type: 'resolved:' + s.type, participants: s.participants, at: now,
      summary: `resolved ${s.type} — ${consequence}` });
    if (chronicle.length > MAX_CHRONICLE) chronicle.shift();
    return s;
  }

  // Обнаружение историй из графа (O(E), не O(N²))
  function detect(graph, family, now) {
    const created = [];
    graph.forEachEdge((a, b, r) => {
      if (r.rivalry<=.6 || r.resentment<=.5) resolve(makeKey('quarrel',[a,b]),'settled',now);
      if (r.trust>.65 && r.affection>.6 && r.resentment<.3) {
        const f=add({type:'friendship',participants:[a,b],cause:'shared time',consequence:'friends',now});
        if(f) created.push(f);
      } else resolve(makeKey('friendship',[a,b]),'drifted apart',now);
      if (r.rivalry > 0.6 && r.resentment > 0.5) {
        const s = add({ type: 'quarrel', participants: [a, b],
          cause: 'rivalry and resentment', consequence: 'open conflict', now, weight: 0.7 });
        if (s) created.push(s);
      }
      if (r.affection > 0.7 && r.trust > 0.7 && r.romantic < 0.3) {
        // Проверка: не родственники
        if (!family.related(a,b) && family.get(a)?.spouse==null && family.get(b)?.spouse==null && r.romantic>0) {
          const s = add({ type: 'courtship', participants: [a, b],
            cause: 'mutual affection', consequence: 'romantic interest', now, weight: 0.6 });
          if (s) created.push(s);
        }
      }
      if (r.resentment > 0.6 && r.trust > 0.6) {
        const s = add({ type: 'reconciliation', participants: [a, b],
          cause: 'trust outweighs resentment', consequence: 'peace restored', now, weight: 0.5 });
        if (s) created.push(s);
      }
    });
    return created;
  }

  function serialize() {
    return {
      stories: [...stories.entries()],
      chronicle: chronicle.map(c => ({ ...c })),
    };
  }
  function deserialize(d) {
    stories.clear(); chronicle.length = 0;
    for (const [k, s] of d.stories || []) stories.set(k, { ...s });
    for (const c of d.chronicle || []) chronicle.push({ ...c });
  }

  return { add, resolve, detect, serialize, deserialize, stories, chronicle };
}
