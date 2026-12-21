import { createCreatureManager } from './manager.js';
import { DAY_SECONDS } from './core.js';

function run(label, count, frames) {
  const m = createCreatureManager({ enabled: true, maxCreatures: count + 50 });
  const kinds = ['dragon','werewolf','vampire','undead','knight','mage',
                 'forest_spirit','firefly','fairy_animal','hidden_creature'];
  const t0 = Date.now();
  for (let i = 0; i < count; i++) {
    m.registerCreature(kinds[i % kinds.length], 'c_' + i, { region: (i % 4) + 1 });
  }
  const tReg = Date.now() - t0;

  const t1 = Date.now();
  let totalEvents = 0;
  let activeSnapshots = 0;
  for (let k = 0; k < frames; k++) {
    m.frame(1, {
      weather: k % 3 === 0 ? 'rain' : 'clear',
      playerPosition: { x: 10, y: 0, z: 10 },
      danger: k % 20 === 0 ? 0.5 : 0,
    });
    activeSnapshots += m.getActiveEvents().length;
  }
  const tSim = Date.now() - t1;
  const mem = process.memoryUsage();

  // Проверка реального движения
  let moved = 0;
  for (const id of m.listCreatures()) {
    const c = m.getCreature(id);
    if (c && (c.position.x !== c.home.x || c.position.z !== c.home.z)) moved++;
  }

  console.log(`${label}: reg=${tReg}ms sim(${frames}f)=${tSim}ms moved=${moved}/${count} heap=${(mem.heapUsed/1024/1024).toFixed(1)}MB`);
}

run('50 creatures', 50, 180);
run('100 creatures', 100, 180);
run('250 creatures', 250, 180);
