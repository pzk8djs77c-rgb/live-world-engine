export function personKey(person) {
  return JSON.stringify([person?.region ?? 1, person?.id ?? null]);
}

export function createAdapter(intel, hooks = {}) {
  const { resolveResident = null, onDoorOpen = null, onDoorRefuse = null, onSpeak = null } = hooks;
  // Dedup по gameTime, НЕ по Date.now()
  const recentKnocks = new Map(); // houseKey -> gameTime
  let lastDark = false, lastWeather = 'clear', lastSeason = 'summer', lastDanger = 0;

  function defaultResolve(world, house) {
    if (!house) return null;
    if (house.resident) return house.resident;
    if (!world) return null;
    const arrays = [
      world.northResidents, world.southResidents,
      world.residents, world.npcs, world.inhabitants,
    ];
    const houseLot = house.homeLot ?? house.lot ?? null;
    const houseId = house.id ?? null;
    let mismatch; const houseRegion = house.region ?? null;
    for (const arr of arrays) {
      if (!Array.isArray(arr)) continue;
      for (const r of arr) {
        if (houseLot != null && (r.homeLot === houseLot || r.lot === houseLot)) {
          if (houseRegion != null && r.region != null && r.region !== houseRegion) { mismatch=r; continue; }
          return r;
        }
        if (houseId != null && r.id === houseId) return r;
      }
    }
    return mismatch;
  }
  const _resolve = resolveResident || defaultResolve;

  // Не вызывает intel.frame()! Только синхронизирует planner.
  function sync(dt, opts = {}) {
    const { planner = null, night = null, weather = null, season = null, danger = null } = opts;
    if (night != null) lastDark = night > 0.5;
    if (weather != null) lastWeather = weather;
    if (season != null) lastSeason = season;
    if (danger != null) lastDanger = danger;
    if (planner) {
      const entries = planner instanceof Map ? planner.entries() : Object.entries(planner);
      for (const [id, st] of entries) if (intel.hasNpc(id)) intel.syncFromPlanner(id, st);
    }
  }

  // Единственный физический стук — dedup по gameTime.
  function _processKnock(world, house, dark) {
    const resident = _resolve(world, house);
    if (!resident) return { type: 'EMPTY_HOUSE' };
    if (resident.id == null) return { type: 'NO_IDENTITY' };
    // Проверка фактического присутствия
    if (resident.inside === false) return { type: 'NOT_HOME' };
    // Проверка региона
    if (house.region != null && resident.region != null && house.region !== resident.region) {
      return { type: 'WRONG_REGION' };
    }
    const key = personKey(resident);
    if (!intel.hasNpc(key)) intel.registerNpc(key, { region: resident.region ?? 1 });

    const houseKey = house.homeLot ?? house.lot ?? house.id ?? 'unknown';
    const now = intel.getGameTime();
    const last = recentKnocks.get(houseKey);
    const isNight = dark != null ? !!dark : lastDark;

    // Dedup по gameTime — работает и при паузе (pause = time frozen → dedup срабатывает)
    if (last != null && last === now) {
      return { ...intel.decide(key, { event: 'KNOCK', isNight }), deduplicated: true };
    }
    recentKnocks.set(houseKey, now);

    intel.observe(key, { type: 'PLAYER_KNOCK' });
    const intent = intel.decide(key, { event: 'KNOCK', isNight });
    if (intent.type === 'OPEN_DOOR' && onDoorOpen) onDoorOpen(key, intent);
    if ((intent.type === 'FREQUENT_KNOCK' || intent.type === 'UNWILLING' || intent.type === 'NIGHT_VISIT') && onDoorRefuse) {
      onDoorRefuse(key, intent);
    }
    return intent;
  }

  const onKnockClick = (world, house, dark) => _processKnock(world, house, dark);
  const onAnswerDoor = (world, house, dark) => _processKnock(world, house, dark);

  function onHelloClick(person, opts = {}) {
    const { dark = null } = opts;
    if (!person || person.id == null) return { type: 'NO_IDENTITY' };
    const key = personKey(person);
    if (!intel.hasNpc(key)) intel.registerNpc(key, { region: person.region ?? 1 });
    const isNight = dark != null ? !!dark : lastDark;
    const obs = intel.observe(key, { type: 'PLAYER_GREET' });
    const intent = intel.decide(key, {
      event: 'GREET',
      wasFirst: obs?.wasFirst === true,
      repeated: obs?.repeated === true,
      isNight,
    });
    if (onSpeak) onSpeak(key, intent);
    return intent;
  }

  function onTouchWorld(person, opts = {}) {
    const { dark = null } = opts;
    if (!person || person.id == null) return { type: 'NO_IDENTITY' };
    const key = personKey(person);
    if (!intel.hasNpc(key)) intel.registerNpc(key, { region: person.region ?? 1 });
    const isNight = dark != null ? !!dark : lastDark;
    return intel.decide(key, {
      isNight, weather: lastWeather, season: lastSeason, danger: lastDanger,
    });
  }

  const setNight = dark => { lastDark = !!dark; };
  const setEnvironment = env => {
    if (env.weather) lastWeather = env.weather;
    if (env.season) lastSeason = env.season;
    if (env.danger != null) lastDanger = env.danger;
  };

  return {
    personKey, sync, onHelloClick, onKnockClick, onAnswerDoor, onTouchWorld,
    setNight, setEnvironment,
    _intel: intel,
    _reset() { recentKnocks.clear(); lastDark = false; },
  };
}
