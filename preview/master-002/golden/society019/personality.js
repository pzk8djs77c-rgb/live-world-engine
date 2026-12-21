import { clamp01, clamp, createRng, hashId, DAY_SECONDS } from './core.js';

export const TRAIT_KEYS = ['extraversion','agreeableness','conscientiousness','neuroticism','openness'];

export function defaultTraits(id) {
  const rng = createRng(hashId(id));
  const out = {};
  for (const k of TRAIT_KEYS) out[k] = 0.15 + 0.7 * rng();
  return out;
}

export function temperamentOf(t) {
  const e = t.extraversion, n = t.neuroticism;
  if (e > 0.6 && n < 0.4) return 'sanguine';
  if (e > 0.6 && n >= 0.4) return 'choleric';
  if (e <= 0.6 && n >= 0.4) return 'melancholic';
  return 'phlegmatic';
}

export function createPersonality(id, overrides = {}) {
  const traits = { ...defaultTraits(id) };
  if (overrides.traits) for (const k of TRAIT_KEYS) {
    if (Number.isFinite(overrides.traits[k])) traits[k] = clamp01(overrides.traits[k]);
  }
  const rng = createRng(hashId(id) ^ 0xAB12);
  const habits = {
    morningPerson: rng() > 0.5,
    workEthic: 0.5 + 0.5 * rng(),
    riskTolerance: rng(),
    ...(overrides.habits || {}),
  };
  const preferences = {
    weather: { clear: rng(), rain: rng(), snow: rng() },
    activity: { work: rng(), social: rng(), rest: rng(), explore: rng() },
    ...(overrides.preferences || {}),
  };
  // Страхи — только численные константы (0xFEAR удалён!)
  const fears = {
    darkness: rng() * 0.6,
    crowds: rng() * 0.6,
    strangers: rng() * 0.6,
    danger: rng() * 0.6,
    ...(overrides.fears || {}),
  };
  return { id, traits, temperament: temperamentOf(traits), habits, preferences, fears };
}

// ─── Распорядок дня ──────────────────────────────────────────────────────
// Индивидуальный: зависит от morningPerson, workEthic, extraversion.
export function createRoutine(personality, id) {
  const rng = createRng(hashId(id) ^ 0x5017);
  const mp = personality.habits.morningPerson;
  // Всё в долях суток [0..1]
  const wake = mp ? 0.25 + rng() * 0.04 : 0.30 + rng() * 0.05;
  const breakfastEnd = wake + 0.05;
  const workStart = breakfastEnd + 0.02 + rng() * 0.03;
  const lunchStart = 0.5 + rng() * 0.02;
  const lunchEnd = lunchStart + 0.04;
  const workEnd = mp ? 0.72 : 0.75;
  const dinner = 0.78 + rng() * 0.03;
  const social = 0.62 + rng() * 0.05; // окно для общения
  const sleep = mp ? 0.90 : 0.88 + rng() * 0.03;
  return {
    wake, breakfastEnd, workStart, workEnd,
    lunchStart, lunchEnd, dinner, social, sleep,
  };
}

// Что «естественно» в этот момент суток
export function routineSlot(routine, dayFraction) {
  if (dayFraction < routine.wake) return 'sleep';
  if (dayFraction < routine.breakfastEnd) return 'eat';
  if (dayFraction < routine.workStart) return 'idle';
  if (dayFraction < routine.lunchStart) return 'work';
  if (dayFraction < routine.lunchEnd) return 'eat';
  if (dayFraction < routine.workEnd) return 'work';
  if (dayFraction < routine.dinner) return 'social';
  if (dayFraction < routine.dinner + 0.04) return 'eat';
  if (dayFraction < routine.sleep) return 'recreate';
  return 'sleep';
}

// ─── Потребности ─────────────────────────────────────────────────────────
export function createNeeds(overrides = {}) {
  return {
    hunger: overrides.hunger ?? 0.2,
    fatigue: overrides.fatigue ?? 0.2,
    company: overrides.company ?? 0.3,
    fun: overrides.fun ?? 0.4,
    safety: overrides.safety ?? 0.8,
  };
}

export function updateNeeds(needs, activity, dt, ctx = {}) {
  const r = dt;
  const { danger = 0, weather = 'clear' } = ctx;
  needs.hunger = clamp01(needs.hunger + 0.004 * r);
  const fatDelta = activity === 'sleep' ? -0.02
                  : activity === 'rest'  ? -0.008
                  : activity === 'work'  ? 0.008
                  : 0.006;
  needs.fatigue = clamp01(needs.fatigue + fatDelta * r);
  const compDelta = activity === 'social' ? -0.03 : 0.005;
  needs.company = clamp01(needs.company + compDelta * r);
  const funDelta = (activity === 'recreate' || activity === 'social') ? -0.02 : 0.004;
  needs.fun = clamp01(needs.fun + funDelta * r);
  // Safety: восстанавливается, когда угроза исчезла
  if (danger > 0.3) needs.safety = clamp01(needs.safety - 0.02 * r);
  else needs.safety = clamp01(needs.safety + 0.01 * r);
  if (weather === 'storm') needs.safety = clamp01(needs.safety - 0.005 * r);
  return needs;
}

// Реальное удовлетворение при завершении занятия
export function satisfyNeed(needs, activity) {
  switch (activity) {
    case 'eat':      needs.hunger  = clamp01(needs.hunger - 0.85); break;
    case 'sleep':    needs.fatigue = clamp01(needs.fatigue - 0.90); break;
    case 'rest':     needs.fatigue = clamp01(needs.fatigue - 0.40); break;
    case 'social':   needs.company = clamp01(needs.company - 0.60);
                     needs.fun     = clamp01(needs.fun - 0.20); break;
    case 'recreate': needs.fun     = clamp01(needs.fun - 0.55); break;
    case 'work':     needs.fun     = clamp01(needs.fun - 0.10); break;
    case 'hide':     needs.safety  = clamp01(needs.safety + 0.30); break;
  }
  return needs;
}

// ─── Эмоции / настроение ─────────────────────────────────────────────────
export function createEmotions() {
  return { joy: 0, sadness: 0, anger: 0, fear: 0, trust: 0.5 };
}

export function updateEmotions(em, personality, needs, dt, ctx = {}) {
  const decay = Math.exp(-0.008 * dt);
  em.joy *= decay; em.sadness *= decay; em.anger *= decay; em.fear *= decay;
  if (needs.hunger > 0.7) em.sadness = clamp01(em.sadness + 0.001 * dt);
  if (needs.fatigue > 0.7) em.anger = clamp01(em.anger + 0.001 * dt);
  if (needs.company > 0.7) em.sadness = clamp01(em.sadness + 0.0005 * dt);
  if (needs.safety < 0.4) em.fear = clamp01(em.fear + 0.002 * dt);
  if (ctx.danger > 0.3) em.fear = clamp01(em.fear + 0.01 * dt);
  return em;
}

export function computeMood(personality, needs, em) {
  const ns = ((1 - needs.hunger) + (1 - needs.fatigue) + (1 - needs.company) + (1 - needs.fun) + needs.safety) / 5;
  const es = (em.joy - em.sadness - em.anger - em.fear + em.trust) / 5;
  return clamp((ns - 0.5) * 1.2 + es * 0.6, -1, 1);
}
