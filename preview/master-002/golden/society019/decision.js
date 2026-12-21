import { clamp01, DAY_SECONDS } from './core.js';
import { routineSlot, satisfyNeed } from './personality.js';

const SWITCH_COOLDOWN = 5;       // игровых секунд
const SWITCH_THRESHOLD = 0.15;
const ACTIVITY_DURATION = {
  eat: 6, sleep: 30, rest: 15, social: 8, recreate: 10, work: 20, hide: 5, idle: 3,
};

export function createDecisionEngine(options = {}) {
  const switchCooldown = options.switchCooldown ?? SWITCH_COOLDOWN;
  const switchThreshold = options.switchThreshold ?? SWITCH_THRESHOLD;

  // Вычисляет «полезность» конкретной потребности в текущем контексте.
  function scoreOf(need, personality, needs, ctx) {
    const { weather = 'clear', timeOfDay = 0.5, danger = 0, nearbySocial = 0, routine = null } = ctx;
    let s = 0;
    switch (need) {
      case 'eat':
        s = needs.hunger * (0.8 + 0.4 * personality.habits.workEthic);
        break;
      case 'sleep':
        s = needs.fatigue * (1.1 - 0.3 * (personality.habits.morningPerson ? 1 : 0));
        break;
      case 'social':
        s = needs.company * (0.5 + 0.5 * personality.traits.extraversion) * (1 + 0.5 * nearbySocial);
        break;
      case 'recreate':
        s = needs.fun * (0.5 + 0.5 * personality.traits.openness) * (weather === 'clear' ? 1.1 : 0.9);
        break;
      case 'hide':
        s = (1 - needs.safety) * (0.8 + 0.4 * personality.traits.neuroticism) + danger * 2;
        break;
      case 'work':
        s = personality.habits.workEthic * (0.6 + 0.4 * Math.sin(timeOfDay * Math.PI));
        break;
      case 'rest':
        s = needs.fatigue * 0.6;
        break;
      case 'idle':
        s = 0.05;
        break;
    }
    // Бонус от распорядка: «естественные» занятия приоритетнее
    if (routine) {
      const natural = routineSlot(routine, timeOfDay);
      if (need === natural) s += natural === 'sleep' ? .85 : .55;
      if (need === 'work' && natural !== 'work') s *= .24;
      if (need === 'eat' && needs.hunger >= .85) s += 1.5;
    }
    return s;
  }

  function chooseBest(personality, needs, ctx) {
    const candidates = ['eat','sleep','social','recreate','hide','work','rest'];
    let best = { need: 'idle', score: 0.05 };
    for (const need of candidates) {
      const s = scoreOf(need, personality, needs, ctx);
      if (s > best.score) best = { need, score: s };
    }
    return best;
  }

  // ─── Главный вход: пересчитывает score текущего намерения каждый раз ────
  function decide(state, ctx = {}, now) {
    const { personality, needs, currentIntent, intentSince, routine } = state;
    ctx = {...ctx,routine};
    const elapsed = now - intentSince;
    const danger = ctx.danger ?? 0;

    // Экстренное прерывание
    if (danger > 0.8) {
      return { type: 'hide', score: 10, duration: ACTIVITY_DURATION.hide, switched: true, reason: 'danger' };
    }

    // Пересчёт score текущего намерения (исправление №8!)
    const currentType = currentIntent?.type ?? 'idle';
    const currentScore = currentIntent
      ? scoreOf(currentType, personality, needs, ctx) * 0.95 // лёгкий бонус инерции
      : -1;

    

    // Проверка: пора ли завершить текущее занятие?
    const currentDuration = currentIntent?.duration ?? ACTIVITY_DURATION[currentType] ?? 3;
    if (currentIntent && elapsed >= currentDuration) {
      // Завершение — удовлетворяем потребность!
      if (!ctx.preview) satisfyNeed(needs, currentType);
      const candidate = chooseBest(personality,needs,ctx);
      return {
        type: candidate.need, score: candidate.score,
        duration: ACTIVITY_DURATION[candidate.need] ?? 5,
        switched: true, reason: 'completed',
        completedType: currentType,
      };
    }

    // Проверка на переключение
    const candidate = chooseBest(personality,needs,ctx);
    const canSwitch = !currentIntent || needs.hunger >= .85 || elapsed >= switchCooldown;
    if (canSwitch && candidate.score > currentScore + switchThreshold) {
      return {
        type: candidate.need, score: candidate.score,
        duration: ACTIVITY_DURATION[candidate.need] ?? 5,
        switched: true, reason: 'better_option',
      };
    }

    return {
      type: currentType, score: currentScore,
      duration: currentDuration, switched: false,
    };
  }

  return { decide, scoreOf, chooseBest };
}
