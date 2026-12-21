import { createIntelligence } from './intelligence.js';

function run(label, count, frames) {
  const intel = createIntelligence({ maxNpcs: count + 50 });
  const t0 = Date.now();
  for (let i = 0; i < count; i++) {
    intel.registerNpc('npc_' + i, { region: (i % 4) + 1 });
  }
  const tReg = Date.now() - t0;

  // Seed some social edges
  const g = intel.getSocialGraph();
  for (let i = 0; i < count; i += 5) {
    const b = (i + 3) % count;
    g.modify('npc_' + i, 'npc_' + b, { familiarity: 0.3, trust: 0.4, affection: 0.3 });
  }

  // Run 60 seconds of simulation
  const t1 = Date.now();
  for (let k = 0; k < frames; k++) {
    intel.frame(1, { weather: k % 2 === 0 ? 'clear' : 'rain' });
  }
  const tSim = Date.now() - t1;

  // Detect stories
  const t2 = Date.now();
  const stories = intel.detectStories();
  const tStories = Date.now() - t2;

  const mem = process.memoryUsage();
  console.log(`${label}: reg=${tReg}ms, sim(${frames} frames)=${tSim}ms, stories=${tStories}ms (${stories.length}), heap=${(mem.heapUsed/1024/1024).toFixed(1)}MB`);
}

run('100 NPCs', 100, 60);
run('250 NPCs', 250, 60);
run('500 NPCs', 500, 60);
