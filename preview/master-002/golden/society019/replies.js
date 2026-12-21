const GREET_FIRST = [
  'О, новый человек. Меня зовут {name}.',
  'Приветствую, странник. Я {name}.',
  'Рад знакомству. Я {name}, живу здесь.',
];
const GREET_FRIEND = [
  'Рад тебя видеть, {name}!',
  'Снова ты! Доброго дня.',
  'О, {name}, заходи.',
];
const GREET_NEUTRAL = [
  'Здравствуй.',
  'Доброго дня.',
  'Приветствую.',
];
const GREET_IRRITATED = [
  'Опять ты? Не до тебя сейчас.',
  'Ты что, издеваешься?',
  'Уходи, я занят.',
];
const GREET_NIGHT = [
  'Ты с ума сошёл? Ночь на дворе.',
  'Уходи, я сплю.',
  'Чего тебе в такой час?',
];
const KNOCK_BUSY = [
  'Я работаю, не отвлекай.',
  'Некогда мне.',
  'Занят, зайди позже.',
];
const KNOCK_OPEN = [
  'Входи.',
  'Открыто, заходи.',
  'Заходи, раз пришёл.',
];
const KNOCK_REFUSE = [
  'Не сейчас.',
  'Уходи.',
  'Не открою.',
];

function pick(list, seed) {
  const i = seed % list.length;
  return list[i];
}

export function replyGreet(intent, personality, name, seed = 0) {
  if (!intent) return '';
  switch (intent.type) {
    case 'FIRST_MEETING': return pick(GREET_FIRST, seed).replace('{name}', name);
    case 'MEET_FRIEND':   return pick(GREET_FRIEND, seed).replace('{name}', name);
    case 'MEET_ACQUAINTANCE': return pick(GREET_NEUTRAL, seed);
    case 'NEUTRAL_GREET': return pick(GREET_NEUTRAL, seed);
    case 'IRRITATED':     return pick(GREET_IRRITATED, seed);
    case 'UNWILLING':     return pick(KNOCK_REFUSE, seed);
    case 'NIGHT_VISIT':   return pick(GREET_NIGHT, seed);
    case 'TIRED':         return 'Устал я... Давай позже.';
    case 'BUSY_WORKING':  return pick(KNOCK_BUSY, seed);
    default: return '';
  }
}

export function replyKnock(intent, personality, name, seed = 0) {
  if (!intent) return '';
  switch (intent.type) {
    case 'OPEN_DOOR':      return pick(KNOCK_OPEN, seed);
    case 'FREQUENT_KNOCK': return pick(GREET_IRRITATED, seed);
    case 'UNWILLING':      return pick(KNOCK_REFUSE, seed);
    case 'NIGHT_VISIT':    return pick(GREET_NIGHT, seed);
    default: return '';
  }
}

export function replyContext(intent, personality, mood, ctx, seed = 0) {
  let base = replyGreet(intent, personality, ctx.name ?? 'друг', seed);
  if (mood > 0.3) base += ' Настроение доброе.';
  else if (mood < -0.3) base += ' Что-то мне нехорошо.';
  if (ctx.activity === 'work') base += ' Работа ждёт.';
  return base;
}
