import { createIntelligence, DAY_SECONDS } from './intelligence.js';

const intel = createIntelligence({ maxNpcs: 60 });
const N = 40;
for (let i = 0; i < N; i++) {
  intel.registerNpc('npc_' + i, { region: (i % 3) + 1 });
}

// Seed social edges
const g = intel.getSocialGraph();
for (let i = 0; i < N; i++) {
  for (let d = 1; d <= 3; d++) {
    const j = (i + d) % N;
    if (i < j) g.modify('npc_' + i, 'npc_' + j, { familiarity: 0.3, trust: 0.4, affection: 0.3 });
  }
}

const days = 30;
let storyCount = 0;
let activityCompletions = 0;
let socialInteractions = 0;
let playerInteractions = 0;

const activityCounts = {};
let prevIntents = new Map();

for (let d = 0; d < days; d++) {
  const weather = d % 5 === 0 ? 'rain' : (d % 7 === 0 ? 'storm' : 'clear');
  const season = d < 15 ? 'summer' : 'autumn';
  for (let s = 0; s < DAY_SECONDS; s++) {
    const dayFraction = s / DAY_SECONDS;
    const night = dayFraction >= 0.66 || dayFraction < 0.22;
    intel.frame(1, { weather, season, night, danger: 0 });

    // Считаем завершения занятий и смены
    if (s % 5 === 0) {
      for (const id of intel.listNpcs()) {
        const npc = intel.getNpc(id);
        const cur = npc.currentIntent?.type;
        const prev = prevIntents.get(id);
        if (cur && prev && cur !== prev) activityCompletions++;
        if (cur) activityCounts[cur] = (activityCounts[cur] || 0) + 1;
        prevIntents.set(id, cur);
      }
    }
    // Социальные взаимодействия происходят внутри frame() через processSocialStep
    if (s % 30 === 0) {
      storyCount += intel.detectStories().length;
    }
    // Игрок изредка приветствует
    if (d === 5 && s === 10) {
      intel.observe('npc_0', { type: 'PLAYER_GREET' });
      intel.decide('npc_0', { event: 'GREET', wasFirst: true });
      playerInteractions++;
    }
  }
}

console.log(`Simulated ${days} days.`);
console.log(`Activity changes: ${activityCompletions}`);
console.log(`Stories detected: ${storyCount}`);
console.log(`Player interactions: ${playerInteractions}`);
console.log('Activity distribution:', activityCounts);
console.log('Chronicle entries:', intel.getStoryEngine().chronicle.length);

// Проверка: NPC реально меняют занятия и удовлетворяют потребности
const sample = intel.getNpc('npc_0');
console.log('Sample NPC needs:', sample.needs);
console.log('Sample NPC currentIntent:', sample.currentIntent);
