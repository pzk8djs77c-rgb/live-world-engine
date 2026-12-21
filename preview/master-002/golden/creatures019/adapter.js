export function createAdapter(manager, hooks = {}) {
  const {
    surfaceHeightProvider = null,
    onCreatureSpawn = null,
    onCreatureStateChange = null,
    onEventStart = null,
    onEventEnd = null,
    onVisualUpdate = null,
  } = hooks;

  function syncContext(world) {
    if (!world) return {};
    const ctx = {
      weather: world.weather ?? 'clear',
      season: world.season ?? 'summer',
      danger: world.danger ?? 0,
      playerPosition: world.playerPosition ?? null,
      playerDistance: world.playerDistance ?? Infinity,
      caravan: world.caravan ?? null,
      npcNear: world.npcNear ?? false,
      dangerPosition: world.dangerPosition ?? null,
    };
    manager.setContext(ctx);
    return ctx;
  }

  // Единственный путь обновления — manager.frame().
  function frame(dt, world) {
    const ctx = syncContext(world);
    return manager.frame(dt, ctx);
  }

  function spawnCreature(kind, id, options = {}) {
    const c = manager.registerCreature(kind, id, options);
    return c;
  }

  // Расширенный visual snapshot (исправление #17)
  function getVisualSnapshot() {
    const out = [];
    for (const id of manager.listCreatures()) {
      const c = manager.getCreature(id);
      if (!c) continue;
      out.push({
        id: c.id,
        kind: c.kind,
        state: c.state,
        position: c.position,
        velocity: c.velocity,
        direction: c.direction,
        speed: c.speed,
        inside: c.inside,
        visible: c.visible,
        // Kind-specific fields
        form: c.form,
        transformProgress: c.transformProgress,
        pose: c.pose,
        batSwarm: c.batSwarm,
        risen: c.risen,
        glowPhase: c.glowPhase,
        glow: c.kind === 'firefly' ? c.state === 'glowing' : undefined,
        shift: c.shift,
        animPhase: c.animPhase,
      });
    }
    return out;
  }

  function getEventSnapshot() {
    return manager.getActiveEvents();
  }

  function surfaceHeight(x, z) {
    if (surfaceHeightProvider) return surfaceHeightProvider(x, z);
    if (hooks.surfaceHeightProvider) return hooks.surfaceHeightProvider(x, z);
    return 0;
  }

  // Регистрируем callbacks в manager (если ещё не зарегистрированы)
  // ВАЖНО: manager принимает callbacks через options — если adapter получает
  // уже созданный manager, callbacks не будут вызваны. Рекомендуется создавать
  // manager с этими callbacks заранее.
  // Здесь мы предоставляем «обёртку» для случая, когда adapter — единственный
  // потребитель callbacks.
  const callbacks = { onCreatureSpawn, onCreatureStateChange, onEventStart, onEventEnd, onVisualUpdate };

  return {
    syncContext, frame, spawnCreature,
    getVisualSnapshot, getEventSnapshot,
    surfaceHeight,
    callbacks,
    _manager: manager,
  };
}
