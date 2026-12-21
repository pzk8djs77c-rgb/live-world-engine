import { createCreatureManager, EVENT_TYPES, DAY_SECONDS, moonPhase, isNight } from './index.js';

const m = createCreatureManager({ enabled: true, maxCreatures: 300 });
const kinds = ['dragon','werewolf','vampire','undead','knight','mage',
               'forest_spirit','firefly','fairy_animal','hidden_creature'];
const N = 60;
for (let i = 0; i < N; i++) {
  m.registerCreature(kinds[i % kinds.length], 'c_' + i, { region: (i % 4) + 1 });
}

const days = 30;
const uniqueEvents = new Set();      // по (type + day)
const completedActions = new Map();   // creature -> count of state transitions
const movements = new Map();          // creature -> total distance moved
const stateFreq = new Map();          // (kind+state) -> count of ticks observed
const lastState = new Map();
const lastPos = new Map();
let eventTimeline = [];

// Init trackers
for (const id of m.listCreatures()) {
  const c = m.getCreature(id);
  completedActions.set(id, 0);
  movements.set(id, 0);
  lastState.set(id, c.state);
  lastPos.set(id, { x: c.position.x, z: c.position.z });
}

for (let d = 0; d < days; d++) {
  const weather = d % 5 === 0 ? 'rain' : (d % 7 === 0 ? 'storm' : 'clear');
  const season = d < 15 ? 'summer' : 'autumn';
  for (let s = 0; s < DAY_SECONDS; s++) {
    m.frame(1, {
      weather, season,
      playerPosition: (s + d) % 30 === 0 ? { x: 5, y: 0, z: 5 } : null,
      danger: (s + d) % 60 === 0 ? 0.6 : 0,
      dangerPosition: { x: 20, y: 0, z: 20 },
    });

    // Считаем активные события (уникальные)
    for (const ev of m.getActiveEvents()) {
      const key = ev.type + '@' + Math.floor(m.getGameTime() / DAY_SECONDS);
      if (!uniqueEvents.has(key)) {
        uniqueEvents.add(key);
        eventTimeline.push({ type: ev.type, day: Math.floor(m.getGameTime() / DAY_SECONDS), time: m.getGameTime() });
      }
    }

    // Обновляем счётчики
    for (const id of m.listCreatures()) {
      const c = m.getCreature(id);
      if (!c) continue;
      const prevState = lastState.get(id);
      if (prevState !== c.state) {
        completedActions.set(id, completedActions.get(id) + 1);
        lastState.set(id, c.state);
      }
      const prevPos = lastPos.get(id);
      const dist = Math.hypot(c.position.x - prevPos.x, c.position.z - prevPos.z);
      movements.set(id, movements.get(id) + dist);
      lastPos.set(id, { x: c.position.x, z: c.position.z });
      const key = c.kind + ':' + c.state;
      stateFreq.set(key, (stateFreq.get(key) || 0) + 1);
    }
  }
}

const totalCompleted = [...completedActions.values()].reduce((a, b) => a + b, 0);
const totalMovement = [...movements.values()].reduce((a, b) => a + b, 0);
const avgMovement = totalMovement / N;

console.log(`=== SIMULATION REPORT ===`);
console.log(`Days simulated: ${days}`);
console.log(`Creatures: ${N}`);
console.log(`Unique events fired: ${uniqueEvents.size}`);
console.log(`Event timeline:`);
for (const e of eventTimeline.slice(0, 20)) {
  console.log(`  Day ${e.day} (t=${e.time.toFixed(1)}): ${e.type}`);
}
console.log(`Total completed actions (state transitions): ${totalCompleted}`);
console.log(`Total movement distance (units): ${totalMovement.toFixed(1)}`);
console.log(`Average movement per creature: ${avgMovement.toFixed(1)}`);
console.log(`Top 10 behaviors:`);
const sorted = [...stateFreq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
for (const [k, v] of sorted) console.log(`  ${k}: ${v} ticks`);
console.log(`Event log entries: ${m.getEventLog(100).length}`);
