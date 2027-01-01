import { createRng, hashId, clamp, clamp01, moonPhase, dayFraction, isNight, DAY_SECONDS } from './core.js';
import { moveToward, circularTarget, transition } from './movement.js';
import { createCreatureMemory, decayMemory, rememberPlayer, rememberEvent } from './memory.js';

function baseState(id, kind, region, extra = {}) {
  return {
    id, kind, region,
    state: 'idle',
    stateSince: 0,
    lastUpdatedAt: 0,
    position: { x: extra.x ?? 0, y: extra.y ?? 0, z: extra.z ?? 0 },
    velocity: { x: 0, z: 0 },
    direction: 0,
    speed: extra.speed ?? 1,
    target: null,
    home: extra.home ?? { x: 0, y: 0, z: 0 },
    inside: extra.inside ?? true,
    visible: true,
    animPhase: 0,
    memory: createCreatureMemory(),
    traits: extra.traits ?? {},
    cooldowns: {},
    form: extra.form ?? null,
    transformProgress: 0,
    transformStartAt: null,
  };
}

// ─── DRAGON ──────────────────────────────────────────────────────────────
export function createDragon(id, options = {}) {
  const rng = createRng(hashId(id) ^ 0xD4A0);
  const home = options.home ?? { x: 0, y: 0, z: 0 };
  const caveEntrance = options.caveEntrance ?? { x: home.x + 3, y: home.y, z: home.z };
  const s = baseState(id, 'dragon', options.region ?? 1, {
    home, x: home.x, y: home.y, z: home.z, speed: 2, inside: true,
    traits: {
      aggression: 0.4 + 0.4 * rng(),
      sleepiness: 0.6 + 0.3 * rng(),
      curiosity: 0.3 + 0.5 * rng(),
      ...(options.traits || {}),
    },
  });
  s.caveEntrance = caveEntrance;
  s.treasure = { gold: 1000 + Math.floor(rng() * 5000), gems: 50 + Math.floor(rng() * 200) };
  s.pose = 'curled';
  s.breathTimer = 0;
  s.poseTimer = 0;
  s.flightCooldown = options.flightCooldown ?? 600;
  s.lastFlightAt = null;       // null вместо -Infinity — JSON-safe
  s.flyHeight = 15;
  s.state = 'sleeping';
  return s;
}

export function updateDragon(d, now, dt, ctx = {}, move = {}) {
  const elapsed = now - d.stateSince; // вычисляется ОДИН раз до switch
  const playerDist = ctx.playerDistance ?? Infinity;
  const surfaceFn = move.surfaceHeight;

  switch (d.state) {
    case 'sleeping': {
      d.breathTimer += dt;
      if (d.breathTimer > 4) { d.breathTimer = 0; d.pose = d.pose === 'curled' ? 'sprawled' : 'curled'; }
      if (playerDist < 8) { transition(d, 'waking', now); break; }
      if (elapsed > 30 && rngNext(d, now) < 0.03) { transition(d, 'waking', now); break; }
      break;
    }
    case 'waking': {
      if (elapsed > 3) { transition(d, 'alert', now); }
      break;
    }
    case 'alert': {
      if (playerDist > 12 && elapsed > 5) { transition(d, 'sleeping', now); break; }
      if (playerDist < 4 && d.traits.aggression > 0.7 && elapsed > 2) {
        transition(d, 'threatening', now); break;
      }
      break;
    }
    case 'threatening': {
      if (playerDist > 8 && elapsed > 4) { transition(d, 'alert', now); }
      break;
    }
    case 'exiting_cave': {
      if (!d.target) d.target = { ...d.caveEntrance };
      const arrived = moveToward(d, d.target, dt, surfaceFn, 0);
      if (arrived) {
        transition(d, 'taking_off', now);
        d.inside = false;
      }
      break;
    }
    case 'taking_off': {
      d.position.y=(surfaceFn?.(d.position.x,d.position.z)??d.home.y)+d.flyHeight*clamp01(elapsed/1.5);
      if(d.longFlight&&move.sortie){const f=clamp01(elapsed/1.5);d.position.z=d.caveEntrance.z+22*f;d.position.y=d.home.y+(22.2-d.home.y)*f}
      if (elapsed >= 1.5) { transition(d, 'flying', now); }
      break;
    }
    case 'flying': {
      if(d.longFlight&&move.sortie){
        const p=move.sortie.at(elapsed)
        for(const k of ['x','y','z']){
          d.velocity[k]=(p[k]-d.position[k])/Math.max(dt,.001)
          d.position[k]=p[k]
        }
        d.direction=p.yaw
        if(elapsed>=move.sortie.duration){
          transition(d,'landing',now)
          d.target={...d.caveEntrance}
          // The landing roll uses the same walkable 019 approach as short flights.
        }
        break
      }
      const angle = (now * 0.05) % (Math.PI * 2);
      const tgt = circularTarget(d.home, 20, angle);
      moveToward(d, tgt, dt, surfaceFn, d.flyHeight);
      if (elapsed > 20) { transition(d, 'landing', now); d.target = { ...d.caveEntrance }; }
      break;
    }
    case 'landing': {
      if (!d.target) d.target = { ...d.caveEntrance };
      const arrived = moveToward(d, d.target, dt, surfaceFn, 0);
      d.position.y+=d.flyHeight*clamp01(Math.hypot(d.position.x-d.caveEntrance.x,d.position.z-d.caveEntrance.z)/12);
      if (arrived) { transition(d, 'entering_cave', now); d.target={...d.home}; }
      break;
    }
    case 'entering_cave': {
      if (!d.target) d.target = { ...d.home };
      const arrived = moveToward(d, d.target, dt, surfaceFn, 0);
      if (arrived) {
        transition(d, 'sleeping', now);
        d.inside = true;
        d.lastFlightAt = now;
        d.target=null; d.pose = 'curled';
      }
      break;
    }
  }
  d.animPhase += dt;
  return d;
}

// ─── WEREWOLF ────────────────────────────────────────────────────────────
export function createWerewolf(id, options = {}) {
  const rng = createRng(hashId(id) ^ 0x1E3F);
  const home = options.home ?? { x: 0, y: 0, z: 0 };
  const s = baseState(id, 'werewolf', options.region ?? 1, {
    home, x: home.x, y: home.y, z: home.z, speed: 1.2, inside: false,
    traits: {
      ferocity: 0.4 + 0.5 * rng(),
      stealth: 0.3 + 0.5 * rng(),
      ...(options.traits || {}),
    },
  });
  s.form = 'human';
  s.moonAffinity = 0.5 + 0.5 * rng();
  s.howlCooldown = 0;
  s.huntTarget = null;
  s.state = 'idle';
  return s;
}

export function updateWerewolf(w, now, dt, ctx = {}, move = {}) {
  const moon = moonPhase(now);
  const night = ctx.night ?? isNight(now);
  const playerDist = ctx.playerDistance ?? Infinity;
  const surfaceFn = move.surfaceHeight;

  // Триггер превращения (приоритет над state-машиной)
  if (night && moon > 0.7 && w.form === 'human') {
    w.form = 'transforming';
    w.transformStartAt = now;
    w.transformProgress = 0;
    transition(w, 'transforming', now);
  } else if (!night && w.form === 'wolf') {
    w.form = 'reverting';
    w.transformStartAt = now;
    w.transformProgress = 0;
    transition(w, 'reverting', now);
  }

  // Прогресс превращения (2 секунды)
  if (w.form === 'transforming' || w.form === 'reverting') {
    const since = now - w.transformStartAt;
    w.transformProgress = clamp01(since / 2);
    if (w.transformProgress >= 1) {
      if (w.form === 'transforming') { w.form = 'wolf'; transition(w, 'waking', now); }
      else { w.form = 'human'; w.huntTarget=null; transition(w, 'returning', now); }
      w.transformProgress = 0;
      w.transformStartAt = null;
    }
    return w;
  }

  const elapsed = now - w.stateSince;
  switch (w.form) {
    case 'human': {
      if(w.state==='returning'){
        if(moveToward(w,w.home,dt,surfaceFn)) transition(w,'idle',now);
        break;
      }
      if (playerDist < 6) transition(w, 'cautious', now);
      else if (elapsed > 8) transition(w, 'idle', now);
      break;
    }
    case 'wolf': {
      switch (w.state) {
        case 'waking': if (elapsed > 2) transition(w, 'hunting', now); break;
        case 'hunting': {
          // Реальное движение по лесу
          if (!w.huntTarget || moveToward(w, w.huntTarget, dt, surfaceFn, 0)) {
            const rng = createRng(hashId(w.id) ^ Math.floor(now));
            w.huntTarget = {
              x: w.home.x + (rng() - 0.5) * 20,
              y: 0,
              z: w.home.z + (rng() - 0.5) * 20,
            };
          }
          // Вой на луну
          if (moon > 0.85 && (now - w.howlCooldown) > 60 && rngNext(w, now) < 0.1) {
            transition(w, 'howling', now);
            w.howlCooldown = now;
          }
          if (playerDist < 5 && w.traits.ferocity > 0.7) {
            transition(w, 'stalking', now);
            w.huntTarget = ctx.playerPosition ? { ...ctx.playerPosition } : null;
          }
          if (elapsed > 15) transition(w, 'resting', now);
          break;
        }
        case 'howling': if (elapsed > 4) transition(w, 'hunting', now); break;
        case 'resting': if (elapsed > 20) transition(w, 'hunting', now); break;
        case 'stalking': {
          if (w.huntTarget) moveToward(w, w.huntTarget, dt, surfaceFn, 0);
          if (playerDist > 8 && elapsed > 5) transition(w, 'hunting', now);
          break;
        }
      }
      break;
    }
  }
  w.animPhase += dt;
  return w;
}

// ─── VAMPIRE ─────────────────────────────────────────────────────────────
export function createVampire(id, options = {}) {
  const rng = createRng(hashId(id) ^ 0x5A41);
  const home = options.home ?? { x: 0, y: 0, z: 0 };
  const s = baseState(id, 'vampire', options.region ?? 1, {
    home, x: home.x, y: home.y, z: home.z, speed: 1.5, inside: true,
    traits: {
      charisma: 0.4 + 0.5 * rng(),
      bloodthirst: 0.3 + 0.6 * rng(),
      caution: 0.4 + 0.5 * rng(),
      ...(options.traits || {}),
    },
  });
  s.batSwarm = false;
  s.graveyard = options.graveyard ?? { x: home.x + 30, y: 0, z: home.z + 30 };
  s.state = 'resting';
  return s;
}

export function updateVampire(v, now, dt, ctx = {}, move = {}) {
  const night = ctx.night ?? isNight(now);
  const df = dayFraction(now);
  const playerDist = ctx.playerDistance ?? Infinity;
  const surfaceFn = move.surfaceHeight;
  const elapsed = now - v.stateSince;

  // Днём — возврат домой и отдых (исправление #3)
  if (!night || v.state==="returning") {
    if (v.state !== 'returning' && v.state !== 'resting') {
      transition(v, 'returning', now);
      v.target = { ...v.home }; v.batSwarm=false;
    }
    if (v.state === 'returning') {
      const arrived = moveToward(v, v.home, dt, surfaceFn, 0);
      if (arrived) {
        transition(v, 'resting', now);
        v.inside = true;
        v.batSwarm = false;
      }
    }
    v.animPhase += dt;
    return v;
  }

  // Ночью
  if (night && v.state === 'resting' && elapsed > 2) {
    transition(v, 'waking', now); return v;
  }

  switch (v.state) {
    case 'resting': break;
    case 'waking': if (elapsed > 2) transition(v, 'roaming', now); break;
    case 'roaming': {
      v.inside = false;
      if (!v.target) {
        const rng = createRng(hashId(v.id) ^ Math.floor(now));
        v.target = { x: v.home.x + (rng() - 0.5) * 25, y: 0, z: v.home.z + (rng() - 0.5) * 25 };
      }
      if (moveToward(v, v.target, dt, surfaceFn, 0)) v.target = null;
      // Кладбище в позднюю ночь
      if (df > 0.75 && df < 0.9 && rngNext(v, now) < 0.03) {
        transition(v, 'graveyard_visit', now);
        v.target = { ...v.graveyard };
      }
      // Рой мышей
      if (playerDist < 8 && v.traits.charisma > 0.6 && rngNext(v, now) < 0.05) {
        transition(v, 'bat_swarm', now);
        v.batSwarm = true;
      }
      break;
    }
    case 'graveyard_visit': {
      const arrived = moveToward(v, v.target || v.graveyard, dt, surfaceFn, 0);
      if (arrived || elapsed > 10) transition(v, 'roaming', now);
      break;
    }
    case 'bat_swarm': {
      // Кружим над игроком
      if (ctx.playerPosition) {
        const angle = (now * 2) % (Math.PI * 2);
        const tgt = circularTarget(ctx.playerPosition, 3, angle);
        moveToward(v, tgt, dt, surfaceFn, 2);
      }
      if (elapsed > 4) { transition(v, 'roaming', now); v.batSwarm = false; }
      break;
    }
    case 'returning': {
      const arrived = moveToward(v, v.home, dt, surfaceFn, 0);
      if (arrived) transition(v, 'resting', now);
      break;
    }
  }
  v.animPhase += dt;
  return v;
}

// ─── UNDEAD ──────────────────────────────────────────────────────────────
export function createUndead(id, options = {}) {
  const rng = createRng(hashId(id) ^ 0xDEAD);
  const grave = options.grave ?? options.home ?? { x: 0, y: 0, z: 0 };
  const s = baseState(id, 'undead', options.region ?? 1, {
    home: grave, x: grave.x, y: grave.y, z: grave.z, speed: 1.0, inside: true,
  });
  s.grave = grave;
  s.risen = false;
  s.processionCooldown = 0;
  s.traits = { restlessness: 0.4 + 0.5 * rng(), ...(options.traits || {}) };
  s.state = 'resting';
  s.visible = false;
  return s;
}

export function updateUndead(u, now, dt, ctx = {}, move = {}) {
  const night = ctx.night ?? isNight(now);
  const elapsed = now - u.stateSince;
  const surfaceFn = move.surfaceHeight;
  const livingNear = ctx.playerDistance < 8;

  // Восстание
  if (!u.risen && night && (u.traits.restlessness > 0.6 || (ctx.danger ?? 0) > 0.4)) {
    if (rngNext(u, now) < 0.02) {
      u.risen = true;
      u.visible = true;
      transition(u, 'rising', now); return u;
    }
  }
  // Возврат до рассвета
  if (u.risen && !night && u.state !== 'returning' && u.state !== 'resting') {
    transition(u, 'returning', now);
    u.target = { ...u.grave };
  }

  switch (u.state) {
    case 'resting': break;
    case 'rising': if (elapsed > 3) transition(u, 'wandering', now); break;
    case 'wandering': {
      u.inside = false;
      if (!u.target) {
        const rng = createRng(hashId(u.id) ^ Math.floor(now));
        u.target = { x: u.grave.x + (rng() - 0.5) * 20, y: 0, z: u.grave.z + (rng() - 0.5) * 20 };
      }
      if (moveToward(u, u.target, dt, surfaceFn, 0)) u.target = null;
      if (livingNear && u.traits.restlessness > 0.5) {
        transition(u, 'reacting', now);
        u.target = ctx.playerPosition ? { ...ctx.playerPosition } : null;
      }
      break;
    }
    case 'reacting': {
      if (u.target) moveToward(u, u.target, dt, surfaceFn, 0);
      if (!livingNear && elapsed > 3) transition(u, 'wandering', now);
      break;
    }
    case 'procession': {
      if (!u.target) {
        const angle = (now * 0.1) % (Math.PI * 2);
        u.target = { x: u.grave.x + Math.cos(angle) * 15, z: u.grave.z + Math.sin(angle) * 15 };
      }
      if (moveToward(u, u.target, dt, surfaceFn, 0)) u.target = null;
      if (elapsed > 20) transition(u, 'wandering', now);
      break;
    }
    case 'returning': {
      const arrived = moveToward(u, u.grave, dt, surfaceFn, 0);
      if (arrived) {
        transition(u, 'resting', now);
        u.risen = false;
        u.visible = false;
        u.inside = true;
      }
      break;
    }
  }
  u.animPhase += dt;
  return u;
}

// ─── KNIGHT ──────────────────────────────────────────────────────────────
export function createKnight(id, options = {}) {
  const rng = createRng(hashId(id) ^ 0x4B31); // был 0xK1 — валидная замена
  const home = options.home ?? { x: 0, y: 0, z: 0 };
  const s = baseState(id, 'knight', options.region ?? 1, {
    home, x: home.x, y: home.y, z: home.z, speed: 1.8, inside: false,
    traits: {
      courage: 0.5 + 0.4 * rng(),
      discipline: 0.5 + 0.4 * rng(),
      ...(options.traits || {}),
    },
  });
  s.patrolRoute = options.patrolRoute ?? [
    { x: home.x, y: 0, z: home.z },
    { x: home.x + 15, y: 0, z: home.z },
    { x: home.x + 15, y: 0, z: home.z + 15 },
    { x: home.x, y: 0, z: home.z + 15 },
  ];
  s.patrolIndex = 0;
  s.shift = 'day';
  s.state = 'idle';
  return s;
}

export function updateKnight(k, now, dt, ctx = {}, move = {}) {
  const df = dayFraction(now);
  const elapsed = now - k.stateSince;
  const surfaceFn = move.surfaceHeight;
  const danger = ctx.danger ?? 0;

  // Смена караула
  if (df > 0.5 && k.shift === 'day') { k.shift = 'night'; transition(k, 'changing_shift', now); }
  if (df < 0.25 && k.shift === 'night') { k.shift = 'day'; transition(k, 'changing_shift', now); }

  if (danger > 0.5 && k.state !== 'responding') {
    transition(k, 'responding', now);
    k.target = ctx.dangerPosition ? { ...ctx.dangerPosition } : null;
  }

  switch (k.state) {
    case 'idle': if (elapsed > 3) transition(k, 'patrolling', now); break;
    case 'changing_shift': if (elapsed > 4) transition(k, 'idle', now); break;
    case 'patrolling': {
      if(ctx.caravan?.position){transition(k,'escorting',now); break;}
      const target = k.patrolRoute[k.patrolIndex % k.patrolRoute.length];
      if (moveToward(k, target, dt, surfaceFn, 0)) k.patrolIndex++;
      if (elapsed > 30) transition(k, 'resting', now);
      break;
    }
    case 'resting': if (elapsed > 15) transition(k, 'training', now); break;
    case 'training': if (elapsed > 10) transition(k, 'patrolling', now); break;
    case 'responding': {
      if (k.target) moveToward(k, k.target, dt, surfaceFn, 0);
      if (danger < 0.3 && elapsed > 5) transition(k, 'patrolling', now);
      break;
    }
    case 'escorting': {
      if (ctx.caravan?.position) {
        moveToward(k, ctx.caravan.position, dt, surfaceFn, 0);
      }
      if (!ctx.caravan || elapsed > 30) transition(k, 'patrolling', now);
      break;
    }
  }
  k.animPhase += dt;
  return k;
}

// ─── MAGE ────────────────────────────────────────────────────────────────
export function createMage(id, options = {}) {
  const rng = createRng(hashId(id) ^ 0x3A61);
  const home = options.home ?? { x: 0, y: 0, z: 0 };
  const s = baseState(id, 'mage', options.region ?? 1, {
    home, x: home.x, y: home.y, z: home.z, speed: 1.2, inside: true,
    traits: {
      wisdom: 0.5 + 0.4 * rng(),
      curiosity: 0.5 + 0.4 * rng(),
      ...(options.traits || {}),
    },
  });
  s.tower = options.tower ?? { x: home.x, y: 0, z: home.z };
  s.studyTimer = 0;
  s.state = 'studying';
  return s;
}

export function updateMage(m, now, dt, ctx = {}, move = {}) {
  const elapsed = now - m.stateSince;
  const surfaceFn = move.surfaceHeight;

  if (ctx.magicStorm && m.state === 'studying' && rngNext(m, now) < 0.1) {
    transition(m, 'observing_storm', now);
  }
  if (ctx.mageGatheringActive && m.state !== 'traveling_to_gathering') {
    transition(m, 'traveling_to_gathering', now);
    m.target = ctx.gatheringPoint ? { ...ctx.gatheringPoint } : { ...m.tower };
  }

  switch (m.state) {
    case 'studying': {
      m.studyTimer += dt;
      if (m.studyTimer > 20) { transition(m, 'walking', now); m.studyTimer = 0; }
      if (rngNext(m, now) < 0.01) transition(m, 'ritual', now);
      break;
    }
    case 'walking': {
      if (!m.target) {
        const rng = createRng(hashId(m.id) ^ Math.floor(now));
        m.target = { x: m.tower.x + (rng() - 0.5) * 15, y: 0, z: m.tower.z + (rng() - 0.5) * 15 };
      }
      if (moveToward(m, m.target, dt, surfaceFn, 0)) m.target = null;
      if (elapsed > 10) transition(m, 'studying', now);
      break;
    }
    case 'ritual': if (elapsed > 15) transition(m, 'studying', now); break;
    case 'observing_storm': if (!ctx.magicStorm && elapsed > 5) transition(m, 'studying', now); break;
    case 'traveling_to_gathering': {
      const arrived = moveToward(m, m.target || m.tower, dt, surfaceFn, 0);
      if (!ctx.mageGatheringActive) transition(m, 'studying', now);
      break;
    }
  }
  m.animPhase += dt;
  return m;
}

// ─── FOREST SPIRIT ───────────────────────────────────────────────────────
export function createForestSpirit(id, options = {}) {
  const rng = createRng(hashId(id) ^ 0xF0E5);
  const home = options.home ?? { x: 0, y: 0, z: 0 };
  const s = baseState(id, 'forest_spirit', options.region ?? 1, {
    home, x: home.x, y: home.y, z: home.z, speed: 0.8, inside: false,
  });
  s.traits = { shyness: 0.4 + 0.5 * rng(), ...(options.traits || {}) };
  s.state = 'visible';
  s.visible = true;
  return s;
}

export function updateForestSpirit(f, now, dt, ctx = {}, move = {}) {
  const playerDist = ctx.playerDistance ?? Infinity;
  const elapsed = now - f.stateSince;
  const surfaceFn = move.surfaceHeight;

  if (playerDist < 10 && f.traits.shyness > 0.5) transition(f, 'hiding', now);
  if (ctx.weather === 'rain' || ctx.season === 'winter') {
    if (f.state !== 'hiding' && f.state !== 'migrating') transition(f, 'hiding', now);
  }

  switch (f.state) {
    case 'visible': {
      if (!f.target) {
        const rng = createRng(hashId(f.id) ^ Math.floor(now));
        f.target = { x: f.home.x + (rng() - 0.5) * 10, y: 0, z: f.home.z + (rng() - 0.5) * 10 };
      }
      if (moveToward(f, f.target, dt, surfaceFn, 0)) f.target = null;
      if (elapsed > 15) transition(f, 'hiding', now);
      break;
    }
    case 'hiding': {
      f.visible = false;
      if (playerDist > 15 && ctx.weather !== 'rain' && ctx.season!=='winter' && elapsed > 10) {
        transition(f, 'visible', now);
        f.visible = true;
      }
      break;
    }
    case 'migrating': {
      if (f.target) moveToward(f, f.target, dt, surfaceFn, 0);
      if (elapsed > 30 || !f.target) {
        transition(f, 'visible', now);
        f.visible = true;
      }
      break;
    }
  }
  f.animPhase += dt;
  return f;
}

// ─── FIREFLY ─────────────────────────────────────────────────────────────
export function createFirefly(id, options = {}) {
  const rng = createRng(hashId(id) ^ 0xF1E0);
  const home = options.home ?? { x: 0, y: 0, z: 0 };
  const s = baseState(id, 'firefly', options.region ?? 1, {
    home, x: home.x, y: home.y + 1, z: home.z, speed: 0.5, inside: false,
  });
  s.glowPhase = rng() * Math.PI * 2;
  s.state = 'resting';
  return s;
}

export function updateFirefly(f, now, dt, ctx = {}, move = {}) {
  f.glowPhase += dt * 2;
  const night = ctx.night ?? isNight(now);
  const surfaceFn = move.surfaceHeight;
  if (night) {
    transition(f, 'glowing', now);
    // Лёгкое порхание
    if (!f.target) {
      const rng = createRng(hashId(f.id) ^ Math.floor(now));
      f.target = { x: f.home.x + (rng() - 0.5) * 3, y: 0, z: f.home.z + (rng() - 0.5) * 3 };
    }
    if (moveToward(f, f.target, dt, surfaceFn, 1)) f.target = null;
  } else {
    transition(f, 'resting', now);
    f.target = null;
  }
  return f;
}

// ─── FAIRY ANIMAL ────────────────────────────────────────────────────────
export function createFairyAnimal(id, options = {}) {
  const rng = createRng(hashId(id) ^ 0xFA17);
  const home = options.home ?? { x: 0, y: 0, z: 0 };
  const s = baseState(id, 'fairy_animal', options.region ?? 1, {
    home, x: home.x, y: home.y, z: home.z, speed: 1.5, inside: false,
  });
  s.traits = { playfulness: 0.4 + 0.5 * rng(), ...(options.traits || {}) };
  s.hopPhase = 0;
  s.state = 'wandering';
  return s;
}

export function updateFairyAnimal(a, now, dt, ctx = {}, move = {}) {
  a.hopPhase += dt * 3;
  const playerDist = ctx.playerDistance ?? Infinity;
  const elapsed = now - a.stateSince;
  const surfaceFn = move.surfaceHeight;

  if (playerDist < 6 && a.traits.playfulness > 0.6) transition(a, 'playing', now);
  else if (ctx.weather === 'rain' || ctx.weather === 'snow') transition(a, 'hiding', now);
  else if (elapsed > 8) transition(a, 'wandering', now);

  switch (a.state) {
    case 'wandering': {
      if (!a.target) {
        const rng = createRng(hashId(a.id) ^ Math.floor(now));
        a.target = { x: a.home.x + (rng() - 0.5) * 8, y: 0, z: a.home.z + (rng() - 0.5) * 8 };
      }
      if (moveToward(a, a.target, dt, surfaceFn, 0)) a.target = null;
      break;
    }
    case 'playing': {
      if (ctx.playerPosition) {
        const angle = (now * 1.5) % (Math.PI * 2);
        const tgt = circularTarget(ctx.playerPosition, 4, angle);
        moveToward(a, tgt, dt, surfaceFn, 0);
      }
      if (playerDist > 10 && elapsed > 3) transition(a, 'wandering', now);
      break;
    }
    case 'hiding': {
      a.visible = false;
      if (ctx.weather !== 'rain' && ctx.weather !== 'snow' && elapsed > 5) {
        transition(a, 'wandering', now);
        a.visible = true;
      }
      break;
    }
  }
  a.visible=a.state!=='hiding'; return a;
}

// ─── HIDDEN CREATURE ─────────────────────────────────────────────────────
export function createHiddenCreature(id, options = {}) {
  const rng = createRng(hashId(id) ^ 0x4871); // был 0xH1D — валидная замена
  const home = options.home ?? { x: 0, y: 0, z: 0 };
  const s = baseState(id, 'hidden_creature', options.region ?? 1, {
    home, x: home.x, y: home.y, z: home.z, speed: 0.6, inside: false,
  });
  s.traits = { elusiveness: 0.5 + 0.4 * rng(), ...(options.traits || {}) };
  s.state = 'peeking';
  s.visible = true;
  return s;
}

export function updateHiddenCreature(h, now, dt, ctx = {}, move = {}) {
  const playerDist = ctx.playerDistance ?? Infinity;
  const elapsed = now - h.stateSince;
  const surfaceFn = move.surfaceHeight;

  if (playerDist < 15 && h.traits.elusiveness > 0.5) transition(h, 'vanished', now);
  else if (elapsed > 20) transition(h, 'peeking', now);

  switch (h.state) {
    case 'peeking': {
      h.visible = true;
      if (!h.target) {
        const rng = createRng(hashId(h.id) ^ Math.floor(now));
        h.target = { x: h.home.x + (rng() - 0.5) * 5, y: 0, z: h.home.z + (rng() - 0.5) * 5 };
      }
      if (moveToward(h, h.target, dt, surfaceFn, 0)) h.target = null;
      break;
    }
    case 'vanished': {
      h.visible = false;
      if (playerDist > 20 && elapsed > 5) transition(h, 'peeking', now);
      break;
    }
  }
  h.visible=h.state!=='vanished'; return h;
}

function rngNext(creature, now) {
  const rng = createRng(hashId(creature.id) ^ Math.floor(now * 1000));
  return rng();
}

export const CREATURE_FACTORIES = {
  dragon: createDragon,
  werewolf: createWerewolf,
  vampire: createVampire,
  undead: createUndead,
  knight: createKnight,
  mage: createMage,
  forest_spirit: createForestSpirit,
  firefly: createFirefly,
  fairy_animal: createFairyAnimal,
  hidden_creature: createHiddenCreature,
};

export const CREATURE_UPDATERS = {
  dragon: updateDragon,
  werewolf: updateWerewolf,
  vampire: updateVampire,
  undead: updateUndead,
  knight: updateKnight,
  mage: updateMage,
  forest_spirit: updateForestSpirit,
  firefly: updateFirefly,
  fairy_animal: updateFairyAnimal,
  hidden_creature: updateHiddenCreature,
};
