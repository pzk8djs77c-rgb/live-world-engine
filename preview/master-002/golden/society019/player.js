import { clamp01 } from './core.js';

export function createPlayerModel(options = {}) {
  const cfg = {
    greetingCooldown: options.greetingCooldown ?? 18,
    knockCooldown: options.knockCooldown ?? 12,
    knockAnnoyThreshold: options.knockAnnoyThreshold ?? 3,
    friendFamiliarity: options.friendFamiliarity ?? 0.6,
    friendTrust: options.friendTrust ?? 0.6,
    friendAffection: options.friendAffection ?? 0.5,
    acquaintanceFamiliarity: options.acquaintanceFamiliarity ?? 0.1,
  };

  function createState() {
    return {
      firstMet: false, familiarity: 0, trust: 0.35, affection: 0.2, annoyance: 0,
      lastGreetingAt: null, lastKnockAt: null,
      greetingCount: 0, knockCount: 0, knockStreak: 0, totalInteractions: 0,
    };
  }

  function observeGreet(p, personality, now) {
    const wasFirst = !p.firstMet;
    p.firstMet = true;
    p.totalInteractions++;
    p.greetingCount++;
    const repeated = p.lastGreetingAt != null && (now - p.lastGreetingAt) < cfg.greetingCooldown;
    if (!repeated) {
      p.familiarity = clamp01(p.familiarity + 0.06 * (1 - p.familiarity * 0.5));
      p.trust = clamp01(p.trust + 0.02 * personality.traits.agreeableness);
      p.affection = clamp01(p.affection + 0.015 * personality.traits.extraversion);
      p.annoyance = clamp01(p.annoyance - 0.02);
    } else {
      p.familiarity = clamp01(p.familiarity + 0.002);
      p.annoyance = clamp01(p.annoyance + 0.12 * (1 - personality.traits.agreeableness * 0.6));
    }
    p.lastGreetingAt = now;
    return { wasFirst, repeated };
  }

  function observeKnock(p, personality, now) {
    const recent = p.lastKnockAt != null && (now - p.lastKnockAt) < cfg.knockCooldown;
    p.knockStreak = recent ? p.knockStreak + 1 : 1;
    p.knockCount++;
    p.totalInteractions++;
    p.familiarity = clamp01(p.familiarity + 0.03);
    if (p.knockStreak > 1) {
      p.annoyance = clamp01(p.annoyance + 0.15 * (0.5 + 0.5 * personality.traits.neuroticism));
      if (p.knockStreak >= cfg.knockAnnoyThreshold) p.annoyance = clamp01(p.annoyance + 0.2);
    } else {
      p.annoyance = clamp01(p.annoyance + 0.03);
    }
    p.lastKnockAt = now;
    return { streak: p.knockStreak };
  }

  function willingness(p, personality, ctx = {}) {
    let w = 0.5;
    w += 0.25 * personality.traits.extraversion + 0.15 * personality.traits.agreeableness;
    w += 0.20 * p.familiarity + 0.20 * p.trust + 0.15 * p.affection;
    w -= 0.35 * p.annoyance;
    if (ctx.isNight) w -= 0.15 * (1 - personality.traits.openness * 0.5);
    return clamp01(w);
  }

  function decideGreet(p, personality, now, ctx = {}) {
    if (ctx.wasFirst === true) {
      return { type: 'FIRST_MEETING', intensity: 0.55 + 0.25 * personality.traits.openness };
    }
    if (!p.firstMet && ctx.repeated !== true) {
      return { type: 'FIRST_MEETING', intensity: 0.55 + 0.25 * personality.traits.openness };
    }
    let repeated;
    if (typeof ctx.repeated === 'boolean') repeated = ctx.repeated;
    else repeated = p.lastGreetingAt != null && (now - p.lastGreetingAt) < cfg.greetingCooldown;

    const w = willingness(p, personality, ctx);
    if (repeated) {
      if (p.annoyance > 0.35 || personality.traits.neuroticism > 0.55 || p.greetingCount >= 4) {
        return { type: 'IRRITATED', intensity: clamp01(p.annoyance + 0.2) };
      }
      if (p.greetingCount >= 2) return { type: 'UNWILLING', intensity: clamp01(1 - w + 0.3) };
    }
    if (ctx.isNight && w < 0.4) return { type: 'NIGHT_VISIT', intensity: clamp01(1 - w) };
    if (w < 0.3) return { type: 'UNWILLING', intensity: clamp01(1 - w) };
    if (p.familiarity >= cfg.friendFamiliarity && p.trust >= cfg.friendTrust && p.affection >= cfg.friendAffection) {
      return { type: 'MEET_FRIEND', intensity: w };
    }
    if (p.familiarity >= cfg.acquaintanceFamiliarity) return { type: 'MEET_ACQUAINTANCE', intensity: w };
    return { type: 'NEUTRAL_GREET', intensity: w };
  }

  function decideKnock(p, personality, now, ctx = {}) {
    const recent = p.lastKnockAt != null && (now - p.lastKnockAt) < cfg.knockCooldown;
    const streak = recent ? p.knockStreak : 0;
    if (streak >= cfg.knockAnnoyThreshold || p.annoyance > 0.55) {
      return { type: 'FREQUENT_KNOCK', intensity: clamp01(p.annoyance + 0.15 * personality.traits.neuroticism) };
    }
    if (ctx.isNight && personality.traits.extraversion < 0.5 && !p.firstMet) {
      return { type: 'NIGHT_VISIT', intensity: 0.7 };
    }
    const w = willingness(p, personality, ctx);
    return w > 0.5 ? { type: 'OPEN_DOOR', intensity: w } : { type: 'UNWILLING', intensity: clamp01(1 - w) };
  }

  function decay(p, dt) {
    p.annoyance = clamp01(p.annoyance - 0.00012 * dt);
    p.trust = clamp01(p.trust - 0.00005 * dt);
    p.familiarity = clamp01(p.familiarity - 0.00008 * dt);
    p.affection = clamp01(p.affection - 0.00004 * dt);
  }

  return { createState, observeGreet, observeKnock, decideGreet, decideKnock, willingness, decay };
}
