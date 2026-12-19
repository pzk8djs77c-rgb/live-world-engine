// events259.js — события и последствия для LIVE WORLD ENGINE, сборка 259.
// Источники прочитаны с master-015-touch @ a87e25e72f1b40d0cd04341e79959902e07b3266
// (world255 stops, geography243 den/manor, villages sites, expanse255 reservations,
// cemetery255 vampire night, night256 fraction 0 = 06:00, life255 witch anchor).
// Модуль не импортирует графику, не пишет экономику и не ведёт память NPC.
// GitHub-репозиторий не изменяется.

// @ts-nocheck

export const MODULE = Object.freeze({
  id: "events259",
  build: 259,
  version: "259.1.0",
  controlCommit: "a87e25e72f1b40d0cd04341e79959902e07b3266",
  branchRead: "master-015-touch",
  readsWorldThrough: 258,
});

export const SEASON_LENGTH = 90;
export const YEAR_LENGTH = 360;
export const SEASONS = Object.freeze(["spring", "summer", "autumn", "winter"]);
const SEASON_RU = Object.freeze({
  spring: "весна",
  summer: "лето",
  autumn: "осень",
  winter: "зима",
});
const WEATHER_RU = Object.freeze({
  clear: "ясно",
  rain: "дождь",
  storm: "буря",
  snow: "снег",
});

/** Доля суток: 0 = 06:00, 0.5 = 18:00. Как в night256.js. */
export const SLOTS = Object.freeze([
  Object.freeze({ id: "dawn", at: 0.04 }),
  Object.freeze({ id: "morning", at: 0.16 }),
  Object.freeze({ id: "midday", at: 0.32 }),
  Object.freeze({ id: "afternoon", at: 0.46 }),
  Object.freeze({ id: "dusk", at: 0.56 }),
  Object.freeze({ id: "night", at: 0.72 }),
  Object.freeze({ id: "deep", at: 0.92 }),
]);

const THRESHOLD = Object.freeze({
  common: 0.28,
  uncommon: 0.12,
  rare: 0.045,
  legendary: 0.012,
});

const MAX_CATCHUP_DAYS = 48;
const MAX_LOG = 200;
const MAX_PROPOSALS = 80;
const SPONTANEOUS_CAP = 2;
const ENVELOPE = "events259 не меняет экономику и не пишет память NPC. Это только конверт.";

const ATLAS = Object.freeze([
  site("willow-ford", "settlement", "Ивовый Брод", -6, 1, "world255.stops.home"),
  site("north-forest", "settlement", "Северный лес", 38, -62, "world-art-001a-villages region 1"),
  site("river-valley", "settlement", "Речная долина", -26, 54, "world-art-001a-villages region 2"),
  site("stone-edge", "settlement", "Каменный край", 81, -10, "world-art-001a-villages region 3"),
  site("witch-cottage", "witch", "Дом ведьмы", 16, -87, "life255 witch anchor"),
  site("cemetery", "cemetery", "Кладбище усадьбы", 122, -53, "cemetery255 / geography243.manor"),
  site("manor", "manor", "Багряная усадьба", 122, -53, "geography243.manor, vampire home"),
  site("werewolf-den", "den", "Ущелье оборотня", 76, -110, "geography243.den"),
  site("dragon-approach", "reservation", "Дальние горы", 178, -177, "expanse255 dragon-approach, cave not built"),
  site("dragon-cave", "dragon", "Пещера дракона", 178, -177, "absent in build 258", false),
  site("old-road", "road", "Старый тракт", 15.3, -60.65, "world255.stops.road"),
  site("glade", "glade", "Оленья поляна", 24, -49, "world255.stops.glade"),
  site("hunter-lodge", "lodge", "Охотничья заимка", -26, 30, "world255.stops.lodge"),
  site("moon-lake", "lake", "Лунное озеро", -36, -70, "world255.stops.lake"),
  site("stone-gate", "gate", "Каменные врата", 67, 14, "world255.stops.gate"),
  site("south-bridge", "crossing", "Южный мост", 16, 49, "world255.stops.crossing"),
  site("sanctuary", "ruins", "Руины святилища", 23, -34, "world255.stops.ruins"),
  site("enchanted-forest", "wild", "Северная чаща", -153, -183, "expanse255 enchanted-forest reservation"),
]);

function site(id, kind, name, x, z, source, present = true) {
  return Object.freeze({ id, kind, name, x, z, source, present });
}

function hashString(value) {
  let h = 2166136261;
  const text = String(value);
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mix(seed, ...parts) {
  let h = seed >>> 0;
  for (const part of parts) {
    const n = typeof part === "number" ? part | 0 : hashString(part);
    h ^= n;
    h = Math.imul(h, 0x9e3779b1);
    h ^= h >>> 16;
  }
  return h >>> 0;
}

function unit(seed, ...parts) {
  return mix(seed, ...parts) / 4294967296;
}

export function seasonFromDay(day) {
  const wrapped = ((Math.floor(day) % YEAR_LENGTH) + YEAR_LENGTH) % YEAR_LENGTH;
  return SEASONS[Math.floor(wrapped / SEASON_LENGTH)];
}

export function seasonDay(day) {
  const wrapped = ((Math.floor(day) % YEAR_LENGTH) + YEAR_LENGTH) % YEAR_LENGTH;
  return wrapped % SEASON_LENGTH;
}

export function yearOf(day) {
  return Math.floor(Math.floor(day) / YEAR_LENGTH);
}

export function formatWhen(day, fraction) {
  const f = ((Number(fraction) % 1) + 1) % 1;
  const mins = Math.round(f * 24 * 60) % (24 * 60);
  const total = (6 * 60 + mins) % (24 * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function seasonLabel(dayOrName) {
  const name = SEASONS.includes(dayOrName) ? dayOrName : seasonFromDay(dayOrName);
  return SEASON_RU[name] || "весна";
}

function normWeather(value) {
  const s = String(value || "Ясно").toLowerCase();
  if (s.includes("бур") || s === "storm") return "storm";
  if (s.includes("дож") || s === "rain") return "rain";
  if (s.includes("сне") || s === "snow") return "snow";
  return "clear";
}

function normSeasonName(value) {
  if (!value) return null;
  if (typeof value === "string") {
    const s = value.toLowerCase();
    if (s.startsWith("spr") || s.startsWith("вес")) return "spring";
    if (s.startsWith("sum") || s.startsWith("лет")) return "summer";
    if (s.startsWith("aut") || s.startsWith("ос")) return "autumn";
    if (s.startsWith("win") || s.startsWith("зим")) return "winter";
    return SEASONS.includes(s) ? s : null;
  }
  if (typeof value.index === "number") return SEASONS[((value.index % 4) + 4) % 4];
  if (value.name) return normSeasonName(value.name);
  return null;
}

export function normalizeClock(clock = {}) {
  let day = Math.floor(Number(clock.day) || 0);
  let fraction = Number(clock.dayFraction ?? clock.fraction ?? 0);
  if (!Number.isFinite(fraction)) fraction = 0;
  day += Math.floor(fraction);
  fraction -= Math.floor(fraction);
  if (fraction < 0) {
    fraction += 1;
    day -= 1;
  }
  return {
    day,
    fraction,
    weather: normWeather(clock.weather),
    season: normSeasonName(clock.season),
    firstDay: clock.firstDay===1?1:0,
  };
}

function absTime(point) {
  return point.day + point.fraction;
}

function cmp(a, b) {
  return absTime(a) - absTime(b);
}

function nextSlotAfter(cursor) {
  for (const slot of SLOTS) {
    if (slot.at > cursor.fraction + 1e-12) {
      return { day: cursor.day, fraction: slot.at, id: slot.id };
    }
  }
  return { day: cursor.day + 1, fraction: SLOTS[0].at, id: SLOTS[0].id };
}

function nextPhase(phase, after) {
  const at = SLOTS.find((slot) => slot.id === phase)?.at ?? SLOTS[0].at;
  if (after.fraction < at - 1e-12 || Math.abs(after.fraction - at) < 1e-9) {
    return { day: after.day, fraction: at };
  }
  return { day: after.day + 1, fraction: at };
}

function laterPhase(phase, after) {
  const at = SLOTS.find((slot) => slot.id === phase)?.at ?? SLOTS[0].at;
  if (after.fraction < at - 1e-12) return { day: after.day, fraction: at };
  return { day: after.day + 1, fraction: at };
}

export function advanceSlot(day, fraction) {
  const slot = nextSlotAfter({ day, fraction });
  return { day: slot.day, fraction: slot.fraction };
}

function fill(template, tokens) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) =>
    tokens[key] == null ? `{${key}}` : String(tokens[key]),
  );
}

function pickWeighted(weights, roll) {
  let acc = 0;
  for (const [id, weight] of weights) {
    acc += weight;
    if (roll <= acc + 1e-12) return id;
  }
  return weights[weights.length - 1][0];
}

function envelope(instanceId, index, partial) {
  return {
    id: `${instanceId}:p${index}`,
    instanceId,
    apply: false,
    note: ENVELOPE,
    ...partial,
  };
}

function hint(role, text) {
  return { target: "npc-memory", op: "suggest-hint", role, hint: text };
}

function goods(siteId, resource, delta, reason) {
  return { target: "economy", op: "suggest-delta", siteId, resource, delta, reason };
}

function caution(siteId, text) {
  return { target: "travel", op: "suggest-caution", siteId, hint: text };
}

const DEFS = [
  {
    id: "market-quarrel",
    title: "Ссора у прилавка",
    summary: "На площади спорят о мере зерна. Можно разнять или пройти мимо.",
    tags: ["settlement"],
    rarity: "common",
    mode: "roll",
    siteKinds: ["settlement"],
    cooldownDays: 6,
    stages: [
      {
        phase: "morning",
        title: "Ссора у прилавка",
        text: "На площади {gen} два голоса поднялись выше петухов: про меру зерна и про честь. Никто не зовёт вас по имени.",
        options: [
          {
            id: "soothe",
            label: "Разнять спокойным словом",
            playerText: "Вы встали между ними, пока спор не стал толчком. К полудню оба сделали вид, что так и задумано.",
            worldText: "Пекарь поставил между спорящими тёплый хлеб. Голоса в {loc} сели сами.",
            proposals: [hint("торговец", "Утром на площади спор погас, никто не остался должен.")],
          },
          {
            id: "pass",
            label: "Пройти мимо",
            playerText: "Вы прошли вдоль прилавков. Спор догорел без вас и без драки.",
            worldText: "Соседи увели обоих к колодцу. Площадь {gen} снова слышит только телеги.",
            proposals: [],
          },
        ],
        auto: [["soothe", 0.45], ["pass", 0.55]],
      },
    ],
  },
  {
    id: "well-ribbon",
    title: "Лента у колодца",
    summary: "У колодца висит детская лента. Её можно вернуть на крыльцо или оставить ветру.",
    tags: ["settlement", "plea"],
    rarity: "uncommon",
    mode: "roll",
    siteKinds: ["settlement"],
    cooldownDays: 9,
    stages: [
      {
        phase: "midday",
        title: "Лента у колодца",
        text: "На срубе колодца в {loc} зацепилась красная лента. Детский смех уже во дворе, а лента ещё мокрая.",
        options: [
          {
            id: "return",
            label: "Отнести на ближнее крыльцо",
            playerText: "Вы повесили ленту на гвоздь у двери. Из сеней донеслось короткое «нашли».",
            worldText: "Водонос зацепил ленту ведром и отнёс её на крыльцо. В {loc} этого никто не объявлял.",
            effects: { kindness: 1 },
            proposals: [hint("житель", "Чужая лента с колодца вернулась на крыльцо.")],
          },
          {
            id: "leave",
            label: "Не трогать",
            playerText: "Лента осталась на ветру. К вечеру её забрал кто-то свой.",
            worldText: "Ветер сам стащил ленту в траву. К вечеру в {loc} её уже не было.",
            proposals: [],
          },
        ],
        auto: [["return", 0.6], ["leave", 0.4]],
      },
    ],
  },
  {
    id: "roof-after-rain",
    title: "Течь после дождя",
    summary: "После дождя или бури просит помощи крыша. Мир чинит её и без игрока.",
    tags: ["settlement", "plea"],
    rarity: "uncommon",
    mode: "roll",
    siteKinds: ["settlement"],
    weather: ["rain", "storm"],
    cooldownDays: 8,
    stages: [
      {
        phase: "morning",
        title: "Течь после дождя",
        text: "В {loc} с карниза падает частая капель, хотя небо уже редеет. На пороге стоит таз и никого, кто умеет держать лестницу.",
        options: [
          {
            id: "cover",
            label: "Подставить плечо под лестницу",
            playerText: "Вы держали лестницу, пока дранку поправили. Таз унесли пустым.",
            worldText: "Двое соседей сами выставили лестницу. К полудню капель в {loc} стала редкой.",
            effects: { kindness: 1 },
            proposals: [goods("{site}", "wood", -1, "На заплатку крыши ушла одна плаха. Леджер не тронут модулем.")],
          },
          {
            id: "watch",
            label: "Только подать таз",
            playerText: "Вы подвинули таз под струйку и ушли. Дом справился без геройства.",
            worldText: "Таз уже стоял где надо. С течью справились своими силами.",
            proposals: [],
          },
        ],
        auto: [["cover", 0.5], ["watch", 0.5]],
      },
    ],
  },
  {
    id: "hearth-firewood",
    title: "Очаг просит дров",
    summary: "Трёхчастная просьба о вязанке: рассвет, переноска, вечерний дым.",
    tags: ["settlement", "plea", "chain"],
    rarity: "common",
    mode: "roll",
    siteKinds: ["settlement"],
    cooldownDays: 12,
    stages: [
      {
        phase: "morning",
        title: "Просьба о дровах",
        text: "У калитки {gen} сложены сырые чурки. Хозяин очага просит одну сухую вязанку и не держит вас за рукав.",
        options: [
          {
            id: "help",
            label: "Принести вязанку",
            playerText: "Вы принесли сухие поленья к порогу. Смола запахла сильнее сырости.",
            effects: { kindness: 1 },
            proposals: [
              goods("{site}", "wood", -1, "Вязанка ушла к очагу. Это предложение, не списание."),
              hint("лесоруб", "Кто-то принёс сухие дрова к чужому очагу."),
            ],
          },
          {
            id: "decline",
            label: "Отказать",
            playerText: "Вы отказали спокойно. Просьба осталась на крыльце, без обиды вслух.",
            proposals: [hint("житель", "Просьба о дровах была отклонена тем, кого спросили.")],
          },
          {
            id: "neighbors",
            hidden: true,
            worldText: "Сосед принёс охапку сам. Очаг в {loc} взялся без игрока.",
            proposals: [goods("{site}", "wood", -1, "Соседская вязанка. Леджер пусть решит сам.")],
          },
          {
            id: "cold",
            hidden: true,
            worldText: "До вечера вязанку так никто и не принёс. В {loc} греются у чужого забора.",
            proposals: [caution("{site}", "Очаг стынет. Это предупреждение для расписаний, не приказ.")],
          },
        ],
        auto: [["neighbors", 0.72], ["cold", 0.28]],
      },
      {
        phase: "midday",
        title: "Дорога с вязанкой",
        line(ctx) {
          const c = ctx.choices[0];
          if (c === "help") return "Вязанка уже у порога {gen}. Щепки светлые, дым ложится ровно.";
          if (c === "neighbors") return "Пока площади жили своим днём, сосед отряхнул рукавицы. Очаг в {loc} дышит.";
          if (c === "decline") return "Чурки так и темнеют у калитки {gen}. Отказ услышан, дверь не хлопнула.";
          return "Сырые дрова шипят. В {loc} окно запотело изнутри.";
        },
      },
      {
        phase: "dusk",
        title: "Дым к вечеру",
        line(ctx) {
          const c = ctx.choices[0];
          if (c === "help" || c === "neighbors") return "К сумеркам из трубы {gen} идёт низкий тёплый дым. На окне стоит кружка, никому не обещанная.";
          return "Вечер в {loc} холоднее соседних. Свет в окне есть, а тепла мало.";
        },
      },
    ],
  },
  {
    id: "sick-lamb",
    title: "Ягнёнок и трава",
    summary: "Пастух просит траву. Цепочка ведёт либо к ведьме, либо на луг — без чужой памяти.",
    tags: ["settlement", "plea", "witch", "chain"],
    rarity: "uncommon",
    mode: "roll",
    siteKinds: ["settlement"],
    requires: ["witch-cottage"],
    cooldownDays: 14,
    maxPerYear: 3,
    stages: [
      {
        phase: "morning",
        title: "Просьба пастуха",
        text: "В {loc} ягнёнок дышит часто. Пастух просит горькой травы и сразу говорит: можно не ходить.",
        options: [
          {
            id: "witch",
            label: "Спросить ведьму",
            playerText: "Вы свернули к дому ведьмы. Она не вышла на порог, только выставила пучок через ставень.",
            effects: { helpedLamb: 1 },
            proposals: [hint("ведьма", "У ставни спрашивали траву для ягнёнка. Ответ уже отдан.")],
          },
          {
            id: "meadow",
            label: "Искать на лугу",
            playerText: "Вы нашли горький лист у межи. Пастух узнал его без чужих имён.",
            effects: { helpedLamb: 1 },
            proposals: [goods("{site}", "herbs", -1, "Пучок травы. Экономика может не согласиться.")],
          },
          {
            id: "world-witch",
            hidden: true,
            worldText: "Травница сама дошла до ведьмы. Пучок для {gen} передан через плетень.",
            proposals: [hint("ведьма", "За травой приходили не вы. Пучок всё равно отдан.")],
          },
          {
            id: "world-wait",
            hidden: true,
            worldText: "Пастух решил ждать росы. К полудню ягнёнок сам нашёл лист у канавы {gen}.",
            proposals: [],
          },
        ],
        auto: [["world-witch", 0.55], ["world-wait", 0.45]],
      },
      {
        phase: "afternoon",
        title: "Пучок в дороге",
        line(ctx) {
          const c = ctx.choices[0];
          if (c === "witch" || c === "world-witch") return "От дома ведьмы к {dat} тянется запах сухой мяты и железа. Пучок завёрнут в лоскут, не в письмо.";
          if (c === "meadow") return "Луг отдал лист без сделки. В {loc} его уже растирают на ладони.";
          return "Ягнёнок дремлет у канавы. Тревогу поднимать не стали.";
        },
      },
      {
        phase: "dusk",
        title: "Дыхание ровнее",
        line(ctx) {
          const c = ctx.choices[0];
          if (c === "world-wait") return "К ночи ягнёнок пьёт сам. В {loc} это сочли удачей росы, не чудом.";
          return "Дыхание ягнёнка выровнялось. Пастух кивнул в темноту {gen} и не стал искать, кого благодарить.";
        },
      },
    ],
  },
  {
    id: "bridge-watch",
    title: "Караул у моста",
    summary: "На одну сумерку просят постоять у Южного моста. Охотник с заимки заменит, если игрока нет.",
    tags: ["road", "plea"],
    rarity: "uncommon",
    mode: "roll",
    siteIds: ["south-bridge"],
    requires: ["hunter-lodge"],
    cooldownDays: 10,
    stages: [
      {
        phase: "dusk",
        title: "Караул у моста",
        text: "У {gen} оставили фонарь без хозяина. Просьба короткая: постоять, пока не проедет последняя телега.",
        options: [
          {
            id: "stand",
            label: "Постоять с фонарём",
            playerText: "Вы подержали фонарь. Телега прошла, и мост снова стал просто мостом.",
            effects: { kindness: 1 },
            proposals: [caution("south-bridge", "Караул этой ночью уже был. Повтор не нужен.")],
          },
          {
            id: "home",
            label: "Вернуться в тепло",
            playerText: "Вы оставили фонарь. С заимки уже спускался охотник.",
            proposals: [],
          },
          {
            id: "hunter",
            hidden: true,
            worldText: "Охотник с заимки сам взял фонарь. Ждать подмоги не пришлось.",
            proposals: [hint("охотник", "Ночью фонарь у Южного моста был в знакомых руках.")],
          },
        ],
        auto: [["hunter", 1]],
      },
    ],
  },
  {
    id: "caravan",
    title: "Торговый караван",
    summary: "Каждые пять суток: слух, приход, торг, уход. Буря сокращает торг, но не отменяет путь.",
    tags: ["trade", "chain"],
    mode: "calendar",
    cooldownDays: 5,
    minSettlements: 2,
    calendar(day, slot, seed) {
      return slot.id === "dawn" && (day + (seed % 5)) % 5 === 0;
    },
    pickSite(sites) {
      return sites.find((s) => s.id === "south-bridge" && s.present)
        || sites.find((s) => s.kind === "settlement" && s.present && s.population !== 0);
    },
    stages: [
      {
        phase: "dawn",
        title: "Слух о телегах",
        text: "На рассвете в сторону {gen} тянет пыль и запах смолы. Караван ещё не виден, но колокол уже считает оси.",
      },
      {
        phase: "midday",
        title: "Телеги у моста",
        line(ctx) {
          if (ctx.weather === "storm") return "Буря держит тент низко. Караван всё же встал у {gen}, лошади мокрые, торг будет коротким.";
          return "Караван встал у {gen}. На пологе соль, нитки, сухие яблоки и место, куда можно не подходить.";
        },
        options: [
          {
            id: "greet",
            label: "Встретить караван",
            playerText: "Вы кивнули старшему вознице. Он ответил ценой, не именем.",
            proposals: [goods("willow-ford", "salt", 1, "Возможная мера соли. Сделка не заключена модулем.")],
          },
          {
            id: "salt",
            label: "Спросить редкую соль",
            playerText: "Соль нашлась в углу телеги. Цену назвали шёпотом и не записали: это ещё не обмен.",
            proposals: [
              goods("willow-ford", "salt", 1, "Предложение соли."),
              goods("willow-ford", "coin", -2, "Предложение платы. Леджер пусть подтвердит."),
            ],
          },
          {
            id: "aside",
            label: "Не мешать торгу",
            playerText: "Вы остались на обочине. Караван торговал с теми, кто и так ждал.",
            proposals: [goods("river-valley", "salt", 1, "Мир торгует сам. Дельта только в конверте.")],
          },
          {
            id: "world-trade",
            hidden: true,
            worldText: "Пока игрока не было, возницы разложили соль и нитки. Торг пошёл своим чередом.",
            proposals: [goods("river-valley", "salt", 1, "Автономный торг. Не проводить без хозяйского модуля экономики.")],
          },
        ],
        auto: [["world-trade", 1]],
      },
      {
        phase: "afternoon",
        title: "Короткий торг",
        line(ctx) {
          if (ctx.facts.delayed || ctx.weather === "storm") return "Под тентом успели только соль и нитки. Яблоки оставили на следующий край {gen}.";
          const c = ctx.choices.at(-1);
          if (c === "salt") return "Редкая соль перешла из рук в руки как обещание. Запись в книгу каравана не сделана.";
          return "Полосы полотна и мешочки соли сменили хозяев у {gen}. Ни одна цифра не записана этим модулем.";
        },
      },
      {
        phase: "dusk",
        title: "Пыль уходит",
        text: "Караван снялся до темноты. На {loc} остались солома, обрывок верёвки и тишина, в которой уже считают домашний ужин.",
      },
    ],
  },
  {
    id: "whispering-glade",
    title: "Шёпот на Оленьей поляне",
    summary: "Редкий сумеречный знак в лесу. Смотреть можно, входить в круг не обязательно.",
    tags: ["forest"],
    rarity: "rare",
    mode: "roll",
    siteIds: ["glade"],
    cooldownDays: 16,
    maxPerYear: 4,
    stages: [
      {
        phase: "dusk",
        title: "Шёпот на поляне",
        text: "На {loc} олени не вышли, зато мох сложился кругом. Шёпот похож на чужие имена и ни одного не договаривает. Это можно обойти тропой.",
      },
    ],
  },
  {
    id: "pine-lanterns",
    title: "Огоньки между сосен",
    summary: "Ночные блуждающие огни у Северного леса или в Северной чаще.",
    tags: ["forest"],
    rarity: "rare",
    mode: "roll",
    siteIds: ["north-forest", "enchanted-forest"],
    cooldownDays: 11,
    maxPerYear: 6,
    stages: [
      {
        phase: "night",
        title: "Огоньки между сосен",
        text: "Между стволами у {gen} зажглись три низких огонька. Они не греют и не зовут по имени. Дорога рядом остаётся дорогой.",
      },
    ],
  },
  {
    id: "missing-traveler",
    title: "Опоздавший путник",
    summary: "Четыре такта: слух, поиск, находка у поляны или у края ущелья, возвращение живым.",
    tags: ["forest", "chain", "plea"],
    rarity: "rare",
    mode: "roll",
    siteIds: ["old-road"],
    requires: ["north-forest"],
    cooldownDays: 18,
    maxPerYear: 2,
    stages: [
      {
        phase: "afternoon",
        title: "Путник не вышел к тракту",
        text: "На {loc} не досчитались одного плаща. Просьба тихая: поискать до сумерек. Можно остаться у обочины.",
        options: [
          {
            id: "search",
            label: "Идти искать",
            playerText: "Вы сошли с тракта по свежей колее. Никто не обещал награды.",
            proposals: [caution("old-road", "Поиск идёт. Новые выходы на тракт лучше не множить.")],
          },
          {
            id: "stay",
            label: "Остаться на тракте",
            playerText: "Вы остались у колеи. Поиск ушёл без вас.",
            effects: { travelerUnfound: 1 },
            proposals: [],
          },
          {
            id: "watch",
            hidden: true,
            worldText: "Дозор с тракта сам свернул в лес. Ждать подмоги не пришлось.",
            proposals: [caution("old-road", "Дозор уже ищет. Второй отряд не нужен.")],
          },
        ],
        auto: [["watch", 1]],
      },
      {
        phase: "dusk",
        title: "След уходит с тракта",
        line(ctx) {
          if (ctx.facts.where === "den") return "След путается к ущелью, но не входит в него. Искать дальше можно только по кромке.";
          return "След выводит к Оленьей поляне и обрывается у мха, будто человек сел переждать.";
        },
      },
      {
        phase: "night",
        title: "Нашли живым",
        line(ctx) {
          const where = ctx.facts.where === "den" ? "у края ущелья, без шляпы и без ран" : "на Оленьей поляне, сонный и целый";
          const who = ctx.choices[0] === "search" ? "Вы вывели его на тропу" : "Дозор вывел его на тропу";
          return `${who}: путник ${where}. Имя пусть останется при нём.`;
        },
      },
      {
        phase: "dawn",
        title: "Плащ снова на тракте",
        line(ctx) {
          if (ctx.choices[0] === "stay") return "К утру плащ сушится у {gen}. Вас в этой истории нет, и путник не в обиде: он просто пил воду.";
          return "На рассвете путник пьёт у {gen} и кивает всем сразу. Шляпа, если пропала, не стала легендой.";
        },
      },
    ],
  },
  {
    id: "witch-hour",
    title: "Час у ставни",
    summary: "Ведьма открывает час для визита. Неявка не ломает её день.",
    tags: ["witch"],
    rarity: "uncommon",
    mode: "roll",
    siteIds: ["witch-cottage"],
    cooldownDays: 7,
    stages: [
      {
        phase: "afternoon",
        title: "Час у ставни",
        text: "Ставень {gen} приоткрыт на ладонь. Это не вызов. Можно подойти, можно оставить час пустым.",
        options: [
          {
            id: "visit",
            label: "Подойти к ставне",
            playerText: "Ведьма кивнула на котёл и не спросила имени. Час кончился, когда ставень закрылся сам.",
            proposals: [hint("ведьма", "К ставне подходили в отведённый час. Разговор был коротким и никуда не записан.")],
          },
          {
            id: "skip",
            label: "Оставить час пустым",
            playerText: "Вы не пошли. К вечеру ставень закрылся, и тропа не обиделась.",
            proposals: [],
          },
          {
            id: "empty",
            hidden: true,
            worldText: "Час у {gen} прошёл пустым. Ведьма перемешала котёл для себя.",
            proposals: [],
          },
        ],
        auto: [["empty", 1]],
      },
    ],
  },
  {
    id: "witch-bargain",
    title: "Сделка без подписи",
    summary: "Редкая цепочка: просьба о лунной воде, дорога, порог. Отказ закрывает дом на две недели.",
    tags: ["witch", "chain"],
    rarity: "rare",
    mode: "roll",
    siteIds: ["witch-cottage"],
    requires: ["moon-lake"],
    cooldownDays: 40,
    maxPerYear: 2,
    stages: [
      {
        phase: "dusk",
        title: "Ведьма просит воду",
        text: "У {gen} на перилах стоит пустая склянка. Ведьма просит воды с Лунного озера и говорит, что отказ честнее пустого обещания.",
        options: [
          {
            id: "agree",
            label: "Согласиться сходить",
            playerText: "Вы взяли склянку. Ведьма не улыбнулась и не угрожала.",
            proposals: [caution("moon-lake", "Склянка в дороге. Озеро не должно становиться рынком.")],
          },
          {
            id: "refuse",
            label: "Отказать",
            playerText: "Вы отказали. Склянка осталась на перилах, ставень закрылся мягко и надолго.",
            effects: { witchShutDays: 14, endChain: true },
            proposals: [hint("ведьма", "От склянки отказались. Дом не ждёт гостей две недели.")],
          },
          {
            id: "world-close",
            hidden: true,
            worldText: "Склянку никто не взял. Ведьма сама закрыла ставень.",
            effects: { witchShutDays: 7, endChain: true },
            proposals: [],
          },
        ],
        auto: [["world-close", 1]],
      },
      {
        phase: "afternoon",
        title: "Склянка у озера",
        text: "Лунное озеро отдало горсть воды без сделки и без свидетелей. Склянка холодная, даже если день тёплый.",
      },
      {
        phase: "dusk",
        title: "Порог ведьмы",
        line(ctx) {
          if (ctx.choices[0] === "agree") return "Ведьма приняла воду, капнула в котёл и вернула вам сухой лист вместо платы. Лист ни к чему не обязывает экономику.";
          return "Порог {gen} темен. Сделка не состоялась, и это тоже конец.";
        },
        proposals: [hint("ведьма", "Лунная вода дошла до котла. Плата — сухой лист, не долг.")],
      },
    ],
  },
  {
    id: "familiar-roof",
    title: "Знакомец на крыше",
    summary: "Фамильяр ведьмы виден на кровле. Это наблюдение, не разговор.",
    tags: ["witch"],
    rarity: "uncommon",
    mode: "roll",
    siteIds: ["witch-cottage"],
    cooldownDays: 5,
    stages: [
      {
        phase: "night",
        title: "На крыше коттеджа",
        line(ctx) {
          if (ctx.marks.witchShutUntil > ctx.day) return "На крыше {gen} темно. Даже хвост не мелькнул: дом держит слово и не зовёт.";
          return "По коньку {gen} прошёл рыжий хвост и сел у трубы. Глаза блеснули и погасли. Стучать не нужно.";
        },
      },
    ],
  },
  {
    id: "graves-stir",
    title: "Холмики дышат",
    summary: "Ночь кладбища у усадьбы. Реже, чем визуальный подъём в cemetery255: это слух, не анимация.",
    tags: ["cemetery", "night"],
    rarity: "uncommon",
    mode: "roll",
    siteIds: ["cemetery"],
    requires: ["manor"],
    cooldownDays: 3,
    stages: [
      {
        phase: "night",
        title: "Холмики дышат",
        line(ctx) {
          if (ctx.marks.lanternDawn === ctx.day) return "У {gen} тихо. Вчерашний фонарь ещё тёплый, и земля не поднимает плеч.";
          return "Ночью у {gen} четыре холмика едва дышат землёй. Это не зов. Тропа рядом остаётся тропой.";
        },
      },
    ],
  },
  {
    id: "lantern-for-the-dead",
    title: "Фонарь для холмиков",
    summary: "Цепочка кладбища: слух, ночь, рассвет. Фонарь меняет только следующую ночь хроники.",
    tags: ["cemetery", "chain"],
    rarity: "rare",
    mode: "roll",
    siteIds: ["cemetery"],
    requires: ["manor"],
    cooldownDays: 21,
    maxPerYear: 3,
    stages: [
      {
        phase: "dusk",
        title: "Слух у ограды",
        text: "У ограды {gen} шепчут, что одному холмику сегодня легче с огоньком. Имени не называют.",
      },
      {
        phase: "night",
        title: "Ночь у холмиков",
        text: "Четыре холмика темны. Фонарь можно поставить у тропы, не сходя к двери усадьбы.",
        options: [
          {
            id: "light",
            label: "Поставить фонарь у тропы",
            playerText: "Вы оставили фонарь у тропы. Дверь усадьбы не открылась и не должна была.",
            effects: { lantern: 1 },
            proposals: [hint("хранитель усадьбы", "У тропы кладбища всю ночь горел чужой фонарь. Это не визит.")],
          },
          {
            id: "watch",
            label: "Только смотреть",
            playerText: "Вы смотрели с тропы. Холмики дышали, как дышат каждую такую ночь, и не подошли.",
            proposals: [],
          },
          {
            id: "dark",
            hidden: true,
            worldText: "Фонарь никто не ставил. До утра стояла тишина.",
            proposals: [],
          },
        ],
        auto: [["dark", 1]],
      },
      {
        phase: "dawn",
        title: "Рассвет у ограды",
        line(ctx) {
          if (ctx.choices.includes("light")) return "На рассвете фонарь погас сам. На ближайшем холмике лежит еловая лапа — не дар игроку, а тишина.";
          return "Рассвет застал {place} без огня. Ограда мокрая, и этого достаточно.";
        },
      },
    ],
  },
  {
    id: "vampire-round",
    title: "Обход хранителя",
    summary: "В ночи, когда day%3===2, как тайный выход вампира в cemetery255. Только хроника, не маршрут.",
    tags: ["vampire", "night"],
    mode: "calendar",
    siteIds: ["manor"],
    requires: ["cemetery"],
    cooldownDays: 1,
    calendar(day, slot) {
      return slot.id === "night" && ((day % 3) + 3) % 3 === 2;
    },
    stages: [
      {
        phase: "night",
        title: "Хранитель вышел к тропе",
        text: "Хранитель усадьбы вышел из {gen} к нижней тропе и вернётся до рассвета. Он не стучит в деревни. Это его ночь обхода, не охота.",
      },
    ],
  },
  {
    id: "vampire-at-gate",
    title: "Тень у Каменных врат",
    summary: "Редкая ночь: хранитель доходит только до врат. Поклон, укрытие или тишина.",
    tags: ["vampire", "night"],
    rarity: "rare",
    mode: "roll",
    siteIds: ["stone-gate"],
    requires: ["manor"],
    cooldownDays: 21,
    maxPerYear: 3,
    stages: [
      {
        phase: "night",
        title: "Тень у врат",
        text: "У {gen} стоит высокая тень в чужом плаще. Это хранитель усадьбы, и он не переступает черту деревни.",
        options: [
          {
            id: "bow",
            label: "Поклониться и отойти",
            playerText: "Вы поклонились. Тень ответила едва заметно и осталась за чертой.",
            effects: { vampireGreet: 1 },
            proposals: [hint("хранитель усадьбы", "У Каменных врат кто-то поклонился и не попросил крови, соли или входа.")],
          },
          {
            id: "hide",
            label: "Скрыться за кладкой",
            playerText: "Вы переждали за кладкой. Тень не искала вас и ушла вдоль стены.",
            proposals: [],
          },
          {
            id: "pass",
            hidden: true,
            worldText: "Стража у {gen} опустила глаза, как будто так и надо. Хранитель не вошёл.",
            proposals: [caution("stone-gate", "Ночной гость был у черты и не перешёл её.")],
          },
        ],
        auto: [["pass", 1]],
      },
    ],
  },
  {
    id: "werewolf-howl",
    title: "Вой из ущелья",
    summary: "Ночной вой. Дороги пустеют сами, расписание NPC модуль не трогает.",
    tags: ["werewolf", "night"],
    rarity: "uncommon",
    mode: "roll",
    siteIds: ["werewolf-den"],
    cooldownDays: 4,
    stages: [
      {
        phase: "night",
        title: "Вой из ущелья",
        text: "Из {gen} поднялся один длинный вой. Он не называет имён. Кто был на тропе, сам решит, сворачивать ли к заимке.",
        proposals: [caution("werewolf-den", "Ночной вой. Осторожность для дорог, не отмена чужих дел.")],
      },
    ],
  },
  {
    id: "moon-hunt",
    title: "Лунный круг",
    summary: "Редкая цепочка оборотня: вой, встреча на кромке, рассветный знак. Никто не погибает.",
    tags: ["werewolf", "chain", "night"],
    rarity: "rare",
    mode: "roll",
    siteIds: ["werewolf-den"],
    cooldownDays: 28,
    maxPerYear: 2,
    stages: [
      {
        phase: "dusk",
        title: "Первый вой",
        text: "Ещё до полной тьмы {gen} ответило луне. Это начало круга, не приговор тропе.",
      },
      {
        phase: "night",
        title: "Кромка ущелья",
        text: "На кромке мелькнула спина выше волка. Можно уйти к заимке или остаться на дороге. Ни то, ни другое не зовёт зверя по имени.",
        options: [
          {
            id: "lodge",
            label: "Уйти к заимке",
            playerText: "Вы дошли до заимки. Снаружи пахло мокрой шерстью, внутри — дымом.",
            proposals: [caution("hunter-lodge", "На ночь лучше держать ставни. Это совет, не запись в план.")],
          },
          {
            id: "road",
            label: "Остаться на дороге",
            playerText: "Дорога осталась пустой. Царапина на столбе свежая и ничья.",
            proposals: [caution("old-road", "Ночью по тракту лучше не водить лишние телеги.")],
          },
          {
            id: "empty-road",
            hidden: true,
            worldText: "Тракт опустел сам. Зверь закончил обход без свидетелей.",
            proposals: [caution("old-road", "Дороги сами стихли на одну ночь.")],
          },
        ],
        auto: [["empty-road", 1]],
      },
      {
        phase: "dawn",
        title: "Знак на рассвете",
        line(ctx) {
          const sign = ctx.facts.sign === "tracks" ? "мокрые следы, которые кончаются у ручья" : "клок шерсти на столбе заимки";
          if (ctx.choices.includes("lodge")) return `К утру остался только ${sign}. В заимке все целы, и модуль никого не вычёркивает.`;
          return `На тропе к рассвету: ${sign}. Жители на месте. Это след ночи, не список потерь.`;
        },
      },
    ],
  },
  {
    id: "ridge-smoke",
    title: "Дым над дальними горами",
    summary: "Легендарный слух у резерва dragon-approach. Молчит, если пещера уже отмечена в мире.",
    tags: ["dragon"],
    rarity: "legendary",
    mode: "roll",
    siteIds: ["dragon-approach"],
    forbids: ["dragon-cave"],
    cooldownDays: 60,
    maxPerYear: 1,
    stages: [
      {
        phase: "dusk",
        title: "Дым над хребтом",
        text: "Над {ins} на миг встал тонкий дым без костра. Пещеры в мире ещё нет: это только кромка дальних гор и чужой слух.",
      },
    ],
  },
  {
    id: "cave-mouth",
    title: "Устье пещеры",
    summary: "Три такта у настоящей пещеры. В сборке 258 места нет, цепочка не родится сама.",
    tags: ["dragon", "chain"],
    rarity: "legendary",
    mode: "roll",
    siteIds: ["dragon-cave"],
    cooldownDays: 90,
    maxPerYear: 1,
    stages: [
      {
        phase: "night",
        title: "Гул в камне",
        text: "Из {gen} донёсся низкий гул, похожий на далёкую печь. Деревни его почти не слышат.",
      },
      {
        phase: "dusk",
        title: "Тёплые камни",
        text: "На подходе к {dat} камни теплее земли. Копоти мало, следа когтя нет, и подходить к зеву не обязательно.",
      },
      {
        phase: "dawn",
        title: "Что оставить у тропы",
        text: "У тропы лежит {giftRu}. Его можно оставить как дар или пройти, не беря и не отдавая.",
        options: [
          {
            id: "gift",
            label: "Оставить краюху у тропы",
            playerText: "Вы оставили краюху на тёплом камне и ушли. Никто не вышел благодарить.",
            proposals: [goods("dragon-cave", "bread", -1, "Краюха у тропы. Дракон ничего не подписал.")],
          },
          {
            id: "leave",
            label: "Пройти мимо",
            playerText: "Вы прошли мимо. {giftRu} остался лежать, и гора не обиделась.",
            proposals: [],
          },
          {
            id: "untouched",
            hidden: true,
            worldText: "Тропа к {dat} осталась пустой. Дар не приносили, и мир от этого не стал хуже.",
            proposals: [],
          },
        ],
        auto: [["untouched", 1]],
      },
    ],
  },
  {
    id: "spring-fair",
    title: "Ярмарка лепестков",
    summary: "Первые сутки весны: канун и утро в Ивовом Броде.",
    tags: ["festival", "chain"],
    mode: "calendar",
    yearly: true,
    siteIds: ["willow-ford"],
    cooldownDays: 360,
    calendar(day, slot) {
      return seasonFromDay(day) === "spring" && seasonDay(day) === 0 && slot.id === "dusk";
    },
    stages: [
      {
        phase: "dusk",
        title: "Канун лепестков",
        text: "В {loc} на верёвках сушат ленты. Завтра ярмарка, сегодня только запах мокрой коры и сдобного теста.",
      },
      {
        phase: "morning",
        title: "Утро ярмарки",
        text: "Площадь {gen} в лепестках. Можно принести ленту или смотреть с моста, не становясь героем праздника.",
        options: [
          {
            id: "ribbon",
            label: "Повесить ленту",
            playerText: "Ваша лента вплелась в общую верёвку. Имени на ней нет.",
            effects: { kindness: 1 },
            proposals: [hint("житель", "На весенней верёвке стало на одну ленту больше.")],
          },
          {
            id: "watch",
            label: "Смотреть со стороны",
            playerText: "Вы смотрели на праздник с моста. Этого хватило.",
            proposals: [],
          },
          {
            id: "town",
            hidden: true,
            worldText: "Праздник лепестков прошёл без гостя. Хлеб разошёлся по своим.",
            proposals: [goods("willow-ford", "bread", -2, "Праздничный хлеб разошёлся. Только предложение.")],
          },
        ],
        auto: [["town", 1]],
      },
    ],
  },
  {
    id: "midsummer-lanterns",
    title: "Фонари середины лета",
    summary: "Середина лета у Лунного озера: канун и ночные плошки.",
    tags: ["festival", "chain"],
    mode: "calendar",
    yearly: true,
    siteIds: ["moon-lake"],
    cooldownDays: 360,
    calendar(day, slot) {
      return seasonFromDay(day) === "summer" && seasonDay(day) === 44 && slot.id === "dusk";
    },
    stages: [
      {
        phase: "dusk",
        title: "Берег перед ночью",
        text: "У {gen} складывают плошки. Середина лета пахнет смолой и тёплой водой.",
      },
      {
        phase: "night",
        title: "Плошки на воде",
        text: "Вода берёт огонь и не топит его сразу. Можно пустить свою плошку или посидеть на камнях.",
        options: [
          {
            id: "float",
            label: "Пустить плошку",
            playerText: "Ваша плошка ушла к середине озера и стала такой же, как остальные.",
            effects: { kindness: 1 },
            proposals: [],
          },
          {
            id: "sit",
            label: "Сидеть на камнях",
            playerText: "Вы сидели, пока берег сам отпускал огни. Озеро не потребовало участия.",
            proposals: [],
          },
          {
            id: "shore",
            hidden: true,
            worldText: "Берег {gen} сам отпустил плошки. Середина лета прошла без гостя и без потери.",
            proposals: [],
          },
        ],
        auto: [["shore", 1]],
      },
    ],
  },
  {
    id: "harvest-loaf",
    title: "Каравай Речной долины",
    summary: "Осенний каравай: утро дележки и вечер крошек.",
    tags: ["festival", "chain"],
    mode: "calendar",
    yearly: true,
    siteIds: ["river-valley"],
    cooldownDays: 360,
    calendar(day, slot) {
      return seasonFromDay(day) === "autumn" && seasonDay(day) === 20 && slot.id === "morning";
    },
    stages: [
      {
        phase: "morning",
        title: "Каравай на меже",
        text: "В {loc} первый каравай разрезают на меже. Кусок можно принять, можно принести свой.",
        options: [
          {
            id: "bring",
            label: "Принести свой хлеб",
            playerText: "Ваш хлеб лёг рядом с караваем. Никто не записал вес.",
            effects: { kindness: 1 },
            proposals: [goods("river-valley", "bread", -1, "Хлеб к караваю. Не списывать без согласия экономики.")],
          },
          {
            id: "taste",
            label: "Принять кусок",
            playerText: "Вы взяли краюху. Она была тёплой и ни к чему не обязывала.",
            proposals: [],
          },
          {
            id: "shared",
            hidden: true,
            worldText: "Жители разделили каравай между своими. Праздник сыт и без гостя.",
            proposals: [goods("river-valley", "bread", -3, "Осенняя дележка. Конверт, не проводка.")],
          },
        ],
        auto: [["shared", 1]],
      },
      {
        phase: "dusk",
        title: "Крошки на меже",
        text: "К вечеру на меже {gen} только крошки для птиц. Каравай кончился честно.",
      },
    ],
  },
  {
    id: "winter-feast",
    title: "Зимний очаг",
    summary: "Зимний праздник очага: канун огней и утро кружек. Рядом по духу с зимним убранством, но без подмены визуального модуля.",
    tags: ["festival", "chain"],
    mode: "calendar",
    yearly: true,
    siteIds: ["willow-ford"],
    cooldownDays: 360,
    calendar(day, slot) {
      return seasonFromDay(day) === "winter" && seasonDay(day) === 10 && slot.id === "dusk";
    },
    stages: [
      {
        phase: "dusk",
        title: "Огни на снегу",
        text: "В {loc} на снег ставят плошки с жиром. Окна уже тёплые. Это канун, не обязанность.",
      },
      {
        phase: "morning",
        title: "Кружка у очага",
        text: "Утром у общего очага {gen} хватает кружек. Одну можно взять, можно просто погреть руки.",
        options: [
          {
            id: "cup",
            label: "Взять кружку",
            playerText: "Кружка грела ладони. Вас усадили на край скамьи и не расспрашивали.",
            effects: { kindness: 1 },
            proposals: [],
          },
          {
            id: "hands",
            label: "Только погреть руки",
            playerText: "Вы погрели руки и уступили место тому, кто живёт здесь всю зиму.",
            proposals: [],
          },
          {
            id: "village",
            hidden: true,
            worldText: "Зимний вечер прошёл без гостя. Снег за окном не стал от этого злее.",
            proposals: [goods("willow-ford", "bread", -1, "Зимний хлеб у очага. Предложение для экономики.")],
          },
        ],
        auto: [["village", 1]],
      },
    ],
  },
  {
    id: "remembered-kindness",
    title: "Тихое спасибо",
    summary: "Следствие доброго выбора: одно утро спустя, без записи в чужую память.",
    tags: ["consequence"],
    mode: "pending",
    cooldownDays: 1,
    stages: [
      {
        phase: "morning",
        title: "Тихое спасибо",
        text: "В {loc} на калитке висит сухая груша и ничего не написано. Это не долг и не квест: мир заметил помощь и на этом умеет остановиться.",
      },
    ],
  },
  {
    id: "cottage-stays-shut",
    title: "Ставень закрыт",
    summary: "Следствие отказа ведьме: дом молчит отмеченный срок.",
    tags: ["consequence", "witch"],
    mode: "pending",
    siteIds: ["witch-cottage"],
    cooldownDays: 1,
    stages: [
      {
        phase: "morning",
        title: "Ставень закрыт",
        text: "Утром {place} не открывает ставень. Тропа протоптана только лисой. Ведьма хочет побыть одна.",
      },
    ],
  },
  {
    id: "vampire-token",
    title: "Чёрная лента",
    summary: "Следствие поклона у врат: на следующий вечер лента, не укус и не договор.",
    tags: ["consequence", "vampire"],
    mode: "pending",
    siteIds: ["stone-gate"],
    requires: ["manor"],
    cooldownDays: 1,
    stages: [
      {
        phase: "dusk",
        title: "Лента на вратах",
        text: "На {loc} завязана узкая чёрная лента. Она не пускает и не зовёт. Хранитель усадьбы таким образом кончает разговор, которого почти не было.",
      },
    ],
  },
];

const DEF_BY_ID = new Map(DEFS.map((def) => [def.id, def]));

function rollFacts(def, seed, day, siteId) {
  const roll = unit(seed, "facts", def.id, siteId, day);
  if (def.id === "missing-traveler") return { where: roll < 0.5 ? "glade" : "den", delayed: false };
  if (def.id === "moon-hunt") return { sign: roll < 0.5 ? "cloth" : "tracks", delayed: false };
  if (def.id === "cave-mouth") return { gift: roll < 0.5 ? "scale" : "warm-stone", delayed: false };
  return { where: "glade", sign: "cloth", gift: "scale", delayed: false };
}

const placeForms={
  "Ивовый Брод": [
    "Ивового Брода",
    "Ивовом Броде",
    "Ивовому Броду"
  ],
  "Северный лес": [
    "Северного леса",
    "Северном лесу",
    "Северному лесу"
  ],
  "Речная долина": [
    "Речной долины",
    "Речной долине",
    "Речной долине"
  ],
  "Каменный край": [
    "Каменного края",
    "Каменном крае",
    "Каменному краю"
  ],
  "Дом ведьмы": [
    "дома ведьмы",
    "доме ведьмы",
    "дому ведьмы"
  ],
  "Кладбище усадьбы": [
    "кладбища усадьбы",
    "кладбище усадьбы",
    "кладбищу усадьбы"
  ],
  "Багряная усадьба": [
    "Багряной усадьбы",
    "Багряной усадьбе",
    "Багряной усадьбе"
  ],
  "Ущелье оборотня": [
    "ущелья оборотня",
    "ущелье оборотня",
    "ущелью оборотня"
  ],
  "Дальние горы": [
    "Дальних гор",
    "Дальних горах",
    "Дальним горам"
  ],
  "Пещера дракона": [
    "пещеры дракона",
    "пещере дракона",
    "пещере дракона"
  ],
  "Старый тракт": [
    "Старого тракта",
    "Старом тракте",
    "Старому тракту"
  ],
  "Оленья поляна": [
    "Оленьей поляны",
    "Оленьей поляне",
    "Оленьей поляне"
  ],
  "Охотничья заимка": [
    "Охотничьей заимки",
    "Охотничьей заимке",
    "Охотничьей заимке"
  ],
  "Лунное озеро": [
    "Лунного озера",
    "Лунном озере",
    "Лунному озеру"
  ],
  "Каменные врата": [
    "Каменных врат",
    "Каменных вратах",
    "Каменным вратам"
  ],
  "Южный мост": [
    "Южного моста",
    "Южном мосту",
    "Южному мосту"
  ],
  "Руины святилища": [
    "руин святилища",
    "руинах святилища",
    "руинам святилища"
  ],
  "Северная чаща": [
    "Северной чащи",
    "Северной чаще",
    "Северной чаще"
  ]
};
function tokensOf(placeName, season, weather, facts) {
  const whereRu = facts.where === "den" ? "у края ущелья" : "на Оленьей поляне";
  const signRu = facts.sign === "tracks" ? "мокрые следы" : "клок шерсти";
  const giftRu = facts.gift === "warm-stone" ? "тёплый камень" : "тонкая чешуйка";
  return {
    place: placeName,
    gen: placeForms[placeName]?.[0] ?? placeName,
    loc: placeForms[placeName]?.[1] ?? placeName,
    dat: placeForms[placeName]?.[2] ?? placeName,
    ins: placeName==="Дальние горы"?"Дальними горами":placeName==="Ущелье оборотня"?"ущельем оборотня":placeName,
    seasonRu: SEASON_RU[season] || season,
    weatherRu: WEATHER_RU[weather] || weather,
    whereRu,
    signRu,
    giftRu,
    herbRu: "мята",
  };
}

function lineOf(stage, ctx) {
  const raw = typeof stage.line === "function" ? stage.line(ctx) : stage.text;
  return fill(raw, ctx.tokens);
}

function eligibleSites(def, sites) {
  return sites.filter((place) => {
    if (!place.present || place.population === 0) return false;
    if (def.siteIds?.length && !def.siteIds.includes(place.id)) return false;
    if (def.siteKinds?.length && !def.siteKinds.includes(place.kind)) return false;
    return true;
  });
}

function requirementsFail(def, sites) {
  for (const id of def.requires || []) {
    const found = sites.find((place) => place.id === id);
    if (!found?.present) return "requirements";
  }
  for (const id of def.forbids || []) {
    const found = sites.find((place) => place.id === id);
    if (found?.present) return "forbidden";
  }
  if (def.minSettlements) {
    const count = sites.filter((place) => place.kind === "settlement" && place.present && place.population !== 0).length;
    if (count < def.minSettlements) return "settlements";
  }
  return null;
}

function climateFor(clock, day) {
  return {
    season: clock.season || seasonFromDay(day-(clock.firstDay||0)),
    weather: clock.weather,
  };
}

export function createEventState(seed = 259) {
  return {
    version: 259,
    seed: seed >>> 0,
    cursor: { day: 0, fraction: 0 },
    cooldowns: {},
    chains: [],
    prompts: [],
    pending: [],
    once: {},
    marks: {
      kindness: 0,
      lastKindSite: null,
      witchShutUntil: 0,
      lanternDawn: 0,
      vampireGreeting: 0,
      travelerUnfound: 0,
      helpedLamb: 0,
    },
    log: [],
    proposalLog: [],
    stats: { born: 0, resolved: 0, player: 0, world: 0, proposals: 0 },
  };
}

function pushLog(state, entry) {
  state.log.push(entry);
  if (state.log.length > MAX_LOG) state.log.splice(0, state.log.length - MAX_LOG);
}

function pushProposals(state, list) {
  for (const item of list) {
    state.proposalLog.push(item);
    state.stats.proposals += 1;
  }
  if (state.proposalLog.length > MAX_PROPOSALS) {
    state.proposalLog.splice(0, state.proposalLog.length - MAX_PROPOSALS);
  }
}

function makeCtx(state, chain, place, climate, choice, resolver, now) {
  const facts = chain?.facts || { where: "glade", sign: "cloth", gift: "scale", delayed: false };
  return {
    place: place.name,
    siteId: place.id,
    season: climate.season,
    weather: climate.weather,
    facts,
    choices: chain?.choices ? [...chain.choices] : [],
    choice,
    resolver,
    day: now.day,
    marks: state.marks,
    tokens: tokensOf(place.name, climate.season, climate.weather, facts),
  };
}

function concreteSite(def, sites, requestedId, seed, day) {
  const gate = requirementsFail(def, sites);
  if (!requestedId && typeof def.pickSite === "function") {
    const picked = def.pickSite(sites);
    if (!picked) return { error: gate || "requirements" };
    if (gate) return { error: gate };
    return { site: picked };
  }
  if (requestedId) {
    const found = sites.find((place) => place.id === requestedId);
    if (!found?.present) return { error: "absent" };
    if (found.population === 0) return { error: "uninhabited" };
    const pool = eligibleSites(def, sites);
    if (!pool.some((place) => place.id === found.id)) return { error: gate || "requirements" };
    if (gate) return { error: gate };
    return { site: found };
  }
  const pool = eligibleSites(def, sites);
  if (!pool.length) {
    if ((def.siteIds || []).length && (def.siteIds || []).every((id) => !sites.find((place) => place.id === id)?.present)) {
      return { error: "absent" };
    }
    return { error: gate || "requirements" };
  }
  if (gate) return { error: gate };
  const index = Math.floor(unit(seed, "site", def.id, day) * pool.length) % pool.length;
  return { site: pool[index] };
}

function tryStart(state, def, slot, sites, climate, requestedId) {
  if (def.seasons?.length && !def.seasons.includes(climate.season)) return { ok: false, reason: "season" };
  if (def.weather?.length && !def.weather.includes(climate.weather)) return { ok: false, reason: "weather" };
  if (def.id === "witch-bargain" && state.marks.witchShutUntil > slot.day) return { ok: false, reason: "shut" };
  const picked = concreteSite(def, sites, requestedId, state.seed, slot.day);
  if (picked.error) return { ok: false, reason: picked.error };
  const place = picked.site;
  const key = `${def.id}@${place.id}`;
  if ((state.cooldowns[key] ?? -1) > slot.day) return { ok: false, reason: "cooldown" };
  if (state.chains.some((chain) => chain.defId === def.id && chain.siteId === place.id)) return { ok: false, reason: "active" };
  if (def.maxPerYear) {
    const yearKey = `year:${def.id}:${place.id}:${yearOf(slot.day)}`;
    if (state.once[yearKey]) return { ok: false, reason: "year" };
    state.once[yearKey] = true;
  }
  if (def.yearly) {
    const yearKey = `cal:${def.id}:${yearOf(slot.day)}`;
    if (state.once[yearKey]) return { ok: false, reason: "year" };
    state.once[yearKey] = true;
  }
  state.cooldowns[key] = slot.day + (def.cooldownDays ?? 1);
  state.chains.push({
    chainId: `${def.id}:${place.id}:${slot.day}`,
    defId: def.id,
    siteId: place.id,
    stage: 0,
    spawned: -1,
    spawnAt: { day: slot.day, fraction: slot.fraction },
    facts: rollFacts(def, state.seed, slot.day, place.id),
    choices: [],
    startDay: slot.day,
  });
  return { ok: true, siteId: place.id };
}

function applyEffects(state, effects, ctx, now) {
  if (!effects) return { endChain: false };
  if (effects.kindness && ctx.resolver === "player") {
    state.marks.kindness += effects.kindness;
    state.marks.lastKindSite = ctx.siteId;
    scheduleOnce(state, "remembered-kindness", ctx.siteId, laterPhase("morning", now));
  }
  if (effects.helpedLamb) state.marks.helpedLamb += effects.helpedLamb;
  if (effects.travelerUnfound) state.marks.travelerUnfound += effects.travelerUnfound;
  if (effects.witchShutDays) {
    const until = now.day + effects.witchShutDays;
    state.marks.witchShutUntil = Math.max(state.marks.witchShutUntil, until);
    const key = "witch-bargain@witch-cottage";
    state.cooldowns[key] = Math.max(state.cooldowns[key] ?? 0, until);
    schedulePending(state, "cottage-stays-shut", "witch-cottage", laterPhase("morning", now));
  }
  if (effects.lantern) state.marks.lanternDawn = now.day + 1;
  if (effects.vampireGreet) {
    state.marks.vampireGreeting += effects.vampireGreet;
    scheduleOnce(state, "vampire-token", "stone-gate", laterPhase("dusk", now));
  }
  return { endChain: Boolean(effects.endChain) };
}

function scheduleOnce(state, defId, siteId, spawnAt) {
  const key = `pend:${defId}`;
  if (state.once[key]) return;
  state.once[key] = true;
  schedulePending(state, defId, siteId, spawnAt);
}

function schedulePending(state, defId, siteId, spawnAt) {
  if (state.pending.some((item) => item.defId === defId && item.siteId === siteId)) return;
  if (state.chains.some((chain) => chain.defId === defId && chain.siteId === siteId)) return;
  state.pending.push({ defId, siteId, spawnAt: { day: spawnAt.day, fraction: spawnAt.fraction } });
}

function siteById(sites, id) {
  return sites.find((place) => place.id === id);
}

function publicOptions(stage) {
  return (stage.options || []).filter((option) => !option.hidden).map((option) => ({
    id: option.id,
    label: option.label,
  }));
}

function resolveProposals(instanceId, partials, siteId) {
  return partials.map((partial, index) => {
    const copy = { ...partial };
    if (copy.siteId === "{site}") copy.siteId = siteId;
    if (typeof copy.reason === "string") copy.reason = copy.reason;
    return envelope(instanceId, index, copy);
  });
}

function spawnStage(state, chain, slot, sites, climate, present, report) {
  const def = DEF_BY_ID.get(chain.defId);
  const stage = def.stages[chain.stage];
  const place = siteById(sites, chain.siteId);
  if (!place) return;
  if (chain.defId === "caravan" && stage.phase === "midday") chain.facts.delayed = climate.weather === "storm";
  const optional = (stage.options || []).some((option) => !option.hidden);
  const prompt = {
    instanceId: `${chain.chainId}:${chain.stage}`,
    chainId: chain.chainId,
    defId: chain.defId,
    siteId: chain.siteId,
    stage: chain.stage,
    stageCount: def.stages.length,
    status: "open",
    choice: null,
    resolver: null,
    title: stage.title || def.title,
    rarity: def.rarity || "calendar",
    placeName: place.name,
    x: place.x,
    z: place.z,
    options: publicOptions(stage),
    participation: optional ? "optional" : "observe",
    respondBy: optional && present ? nextSlotAfter(slot) : { day: slot.day, fraction: slot.fraction },
    invite: "",
  };
  const ctx = makeCtx(state, chain, place, climate, null, null, slot);
  prompt.invite = lineOf(stage, ctx);
  prompt.text = prompt.invite;
  prompt.place = { id: place.id, name: place.name, x: place.x, z: place.z };
  state.prompts.push(prompt);
  state.stats.born += 1;
  chain.spawned = chain.stage;
  const born = publishPrompt(prompt);
  report.born.push(born);
  if (optional) {
    pushLog(state, {
      day: slot.day,
      fraction: slot.fraction,
      kind: "born",
      instanceId: prompt.instanceId,
      defId: prompt.defId,
      siteId: prompt.siteId,
      stage: prompt.stage,
      title: prompt.title,
      text: prompt.invite,
      resolver: null,
      choice: null,
    });
  }
  if (!optional || !present) {
    if (optional && !present) {
      prompt.choice = pickAuto(stage, state.seed, prompt.instanceId);
      prompt.resolver = "world";
    } else {
      prompt.resolver = "world";
    }
    prompt.respondBy = { day: slot.day, fraction: slot.fraction };
  }
}

function pickAuto(stage, seed, instanceId) {
  const roll = unit(seed, "auto", instanceId);
  if (stage.auto?.length) return pickWeighted(stage.auto, roll);
  return stage.options?.[0]?.id || null;
}

function closePrompt(state, prompt, now, sites, climate, report) {
  if (prompt.status !== "open") return;
  const def = DEF_BY_ID.get(prompt.defId);
  const stage = def.stages[prompt.stage];
  const chain = state.chains.find((item) => item.chainId === prompt.chainId);
  const place = siteById(sites, prompt.siteId);
  if (!chain || !place) {
    prompt.status = "resolved";
    return;
  }
  let choice = prompt.choice;
  let resolver = prompt.resolver;
  if (!choice && stage.options?.length) {
    choice = pickAuto(stage, state.seed, prompt.instanceId);
    resolver = "world";
  }
  if (!resolver) resolver = "world";
  const option = stage.options?.find((item) => item.id === choice);
  if (choice) chain.choices.push(choice);
  const ctx = makeCtx(state, chain, place, climate, choice, resolver, now);
  let text;
  if (option) {
    const raw = resolver === "player"
      ? (option.playerText || option.text || "")
      : (option.worldText || option.playerText || option.text || "");
    text = fill(raw, ctx.tokens);
  } else {
    text = lineOf(stage, ctx);
  }
  const rawProposals = [
    ...(option?.proposals || []),
    ...(option ? [] : stage.proposals || []),
  ];
  const proposals = resolveProposals(prompt.instanceId, rawProposals, place.id);
  const effect = applyEffects(state, option?.effects, ctx, now);
  prompt.status = "resolved";
  prompt.choice = choice;
  prompt.resolver = resolver;
  state.prompts = state.prompts.filter((item) => item.instanceId !== prompt.instanceId);
  state.stats.resolved += 1;
  if (resolver === "player") state.stats.player += 1;
  else state.stats.world += 1;
  pushProposals(state, proposals);
  const resolved = {
    instanceId: prompt.instanceId,
    chainId: prompt.chainId,
    defId: prompt.defId,
    siteId: prompt.siteId,
    stage: prompt.stage,
    stageCount: prompt.stageCount,
    title: prompt.title,
    text,
    resolver,
    choice,
    day: now.day,
    fraction: now.fraction,
    terminal: effect.endChain || prompt.stage + 1 >= def.stages.length,
    place: { id: place.id, name: place.name, x: place.x, z: place.z },
  };
  report.resolved.push(resolved);
  report.proposals.push(...proposals);
  pushLog(state, {
    day: now.day,
    fraction: now.fraction,
    kind: "resolved",
    instanceId: prompt.instanceId,
    defId: prompt.defId,
    siteId: prompt.siteId,
    stage: prompt.stage,
    title: prompt.title,
    text,
    resolver,
    choice,
  });
  if (effect.endChain || prompt.stage + 1 >= def.stages.length) {
    state.chains = state.chains.filter((item) => item.chainId !== chain.chainId);
    return;
  }
  chain.stage += 1;
  const next = def.stages[chain.stage];
  chain.spawnAt = nextPhase(next.phase, now);
}

function resolveDue(state, now, sites, climate, report) {
  const due = state.prompts.filter((prompt) => prompt.status === "open" && cmp(prompt.respondBy, now) <= 1e-9);
  for (const prompt of due) closePrompt(state, prompt, now, sites, climate, report);
}

function spawnDue(state, slot, sites, climate, present, report) {
  for (const chain of [...state.chains]) {
    if (chain.spawned >= chain.stage) continue;
    if (cmp(chain.spawnAt, slot) > 1e-9) continue;
    spawnStage(state, chain, slot, sites, climate, present, report);
  }
}

function flushAt(state, now, sites, climate, present, report) {
  let guard = 0;
  while (guard < 8) {
    guard += 1;
    const pendingSpawn = state.chains.some((chain) => chain.spawned < chain.stage && cmp(chain.spawnAt, now) <= 1e-9);
    const pendingClose = state.prompts.some((prompt) => prompt.status === "open" && cmp(prompt.respondBy, now) <= 1e-9);
    if (!pendingSpawn && !pendingClose) break;
    if (pendingSpawn) spawnDue(state, now, sites, climate, present, report);
    resolveDue(state, now, sites, climate, report);
  }
}

function publishPrompt(prompt) {
  return {
    instanceId: prompt.instanceId,
    chainId: prompt.chainId,
    defId: prompt.defId,
    siteId: prompt.siteId,
    stage: prompt.stage,
    stageCount: prompt.stageCount,
    title: prompt.title,
    text: prompt.invite,
    rarity: prompt.rarity,
    participation: prompt.participation,
    options: prompt.options,
    respondBy: prompt.respondBy,
    place: { id: prompt.siteId, name: prompt.placeName, x: prompt.x, z: prompt.z },
  };
}

function buildSites(world = {}) {
  const list = ATLAS.map((place) => ({ ...place }));
  const byId = new Map(list.map((place) => [place.id, place]));
  for (const id of world.absent || []) {
    const place = byId.get(id);
    if (place) place.present = false;
  }
  for (const id of world.present || []) {
    const place = byId.get(id);
    if (place) place.present = true;
  }
  for (const extra of world.sites || []) {
    if (!extra?.id) continue;
    if (byId.has(extra.id)) Object.assign(byId.get(extra.id), extra);
    else {
      list.push({ present: true, ...extra });
      byId.set(extra.id, list[list.length - 1]);
    }
  }
  if (world.populations) {
    for (const [id, count] of Object.entries(world.populations)) {
      const place = byId.get(id);
      if (place) place.population = count;
    }
  }
  return list;
}

function processSlot(state, slot, sites, clock, present, report, queue) {
  const climate = climateFor(clock, slot.day);
  resolveDue(state, slot, sites, climate, report);
  const stillPending = [];
  for (const item of state.pending) {
    const def = DEF_BY_ID.get(item.defId);
    if (!def) continue;
    if (cmp(item.spawnAt, slot) > 1e-9 || def.stages[0].phase !== slot.id) {
      stillPending.push(item);
      continue;
    }
    tryStart(state, def, slot, sites, climate, item.siteId);
  }
  state.pending = stillPending;
  for (const def of DEFS) {
    if (def.mode !== "calendar") continue;
    if (def.stages[0].phase !== slot.id) continue;
    if (!def.calendar(slot.day-(def.yearly?clock.firstDay:0), slot, state.seed)) continue;
    tryStart(state, def, slot, sites, climate);
  }
  const rolled = [];
  for (const def of DEFS) {
    if (def.mode !== "roll") continue;
    if (def.stages[0].phase !== slot.id) continue;
    if (def.seasons?.length && !def.seasons.includes(climate.season)) continue;
    if (def.weather?.length && !def.weather.includes(climate.weather)) continue;
    const roll = unit(state.seed, "roll", def.id, slot.day, slot.id);
    if (roll >= (THRESHOLD[def.rarity] ?? 0)) continue;
    rolled.push({ def, roll });
  }
  rolled.sort((a, b) => a.roll - b.roll || a.def.id.localeCompare(b.def.id));
  for (const item of rolled.slice(0, SPONTANEOUS_CAP)) {
    tryStart(state, item.def, slot, sites, climate);
  }
  const left = [];
  for (const force of queue) {
    const def = DEF_BY_ID.get(force.id);
    if (!def) {
      report.unmetForces.push({ id: force.id, reason: "unknown" });
      continue;
    }
    if (def.stages[0].phase !== slot.id) {
      left.push(force);
      continue;
    }
    const started = tryStart(state, def, slot, sites, climate, force.siteId);
    if (!started.ok) report.unmetForces.push({ id: force.id, siteId: force.siteId || null, reason: started.reason });
  }
  queue.splice(0, queue.length, ...left);
  flushAt(state, slot, sites, climate, present, report);
}

function applyChoices(state, choices, now, sites, clock, report) {
  const climate = climateFor(clock, now.day);
  for (const choice of choices || []) {
    const prompt = state.prompts.find((item) => item.instanceId === choice.instanceId && item.status === "open");
    if (!prompt) {
      report.ignoredChoices.push({ ...choice, reason: "not-open" });
      continue;
    }
    const stage = DEF_BY_ID.get(prompt.defId).stages[prompt.stage];
    const option = (stage.options || []).find((item) => item.id === choice.optionId && !item.hidden);
    if (!option) {
      report.ignoredChoices.push({ ...choice, reason: "bad-option" });
      continue;
    }
    prompt.choice = option.id;
    prompt.resolver = "player";
    closePrompt(state, prompt, now, sites, climate, report);
  }
}

function emptyReport(from, to) {
  return {
    from,
    to,
    truncated: false,
    born: [],
    resolved: [],
    proposals: [],
    ignoredChoices: [],
    unmetForces: [],
    open: [],
    chronicle: [],
    state: null,
  };
}

export function stepEvents(state, clock = {}, world = {}, input = {}) {
  const next = structuredClone(state);
  const target = normalizeClock(clock);
  const sites = buildSites(world);
  const from = { day: next.cursor.day, fraction: next.cursor.fraction };
  const report = emptyReport(from, { day: target.day, fraction: target.fraction });
  if (cmp(target, next.cursor) < -1e-9) {
    report.state = next;
    report.rewound = true;
    report.open = next.prompts.filter((prompt) => prompt.status === "open").map(publishPrompt);
    report.chronicle = [];
    return report;
  }
  const present = input.present !== false;
  applyChoices(next, input.choices, next.cursor, sites, target, report);
  if (!present) {
    for (const prompt of [...next.prompts]) {
      if (prompt.status !== "open") continue;
      const stage = DEF_BY_ID.get(prompt.defId).stages[prompt.stage];
      if (stage.options?.length && !prompt.choice) {
        prompt.choice = pickAuto(stage, next.seed, prompt.instanceId);
        prompt.resolver = "world";
      }
      closePrompt(next, prompt, next.cursor, sites, climateFor(target, next.cursor.day), report);
    }
  }
  flushAt(next, next.cursor, sites, climateFor(target, next.cursor.day), present, report);
  const queue = (input.force || []).map((force) => ({ id: force.id, siteId: force.siteId }));
  const maxDays = input.maxDays ?? MAX_CATCHUP_DAYS;
  const startDay = from.day;
  let guard = 0;
  while (cmp(next.cursor, target) < -1e-12 && guard < maxDays * SLOTS.length + SLOTS.length) {
    const slot = nextSlotAfter(next.cursor);
    if (cmp(slot, target) > 1e-9) {
      next.cursor = { day: target.day, fraction: target.fraction };
      break;
    }
    if (slot.day >= startDay + maxDays) {
      report.truncated = true;
      break;
    }
    processSlot(next, slot, sites, target, present, report, queue);
    next.cursor = { day: slot.day, fraction: slot.fraction };
    guard += 1;
  }
  for (const force of queue) {
    const def = DEF_BY_ID.get(force.id);
    report.unmetForces.push({
      id: force.id,
      siteId: force.siteId || null,
      reason: "phase-not-reached",
      need: def?.stages?.[0]?.phase || null,
    });
  }
  report.chronicle = next.log.filter((entry) => {
    if (report.born.some((item) => item.instanceId === entry.instanceId && entry.kind === "born")) return true;
    if (report.resolved.some((item) => item.instanceId === entry.instanceId && entry.kind === "resolved")) return true;
    return false;
  });
  report.open = next.prompts.filter((prompt) => prompt.status === "open").map(publishPrompt);
  report.state = next;
  return report;
}

export function atlas() {
  return ATLAS.map((place) => ({ ...place }));
}

export function catalog() {
  return DEFS.map((def) => ({
    id: def.id,
    title: def.title,
    summary: def.summary,
    tags: [...(def.tags || [])],
    rarity: def.rarity || "calendar",
    mode: def.mode,
    kind: def.stages.length > 1 ? "chain" : "single",
    stages: def.stages.length,
    participation: def.stages.some((stage) => (stage.options || []).some((option) => !option.hidden)) ? "optional" : "observe",
    requires: [...(def.requires || [])],
    forbids: [...(def.forbids || [])],
    siteKinds: [...(def.siteKinds || [])],
    siteIds: [...(def.siteIds || [])],
    cooldownDays: def.cooldownDays ?? 0,
    maxPerYear: def.maxPerYear ?? null,
    weather: [...(def.weather || [])],
    startPhase: def.stages[0].phase,
  }));
}

export function limitations() {
  return [
    "Модуль не пишет экономику, расписание и память NPC. Наружу выходят события, хроника и конверты с apply:false.",
    "Пещеры дракона в сборке 258 нет. В expanse255.js это резерв dragon-approach (178, -177). Цепочка cave-mouth молчит, пока интегратор не отметит dragon-cave как present.",
    "Имена, нужды и память жителей принадлежат другому модулю. Здесь только роли: пастух, торговец, ведьма как место, хранитель усадьбы, оборотень.",
    "Визуальные обходы вампира, холмиков и оборотня в cemetery255 и life255 не двигаются этим файлом. Совпадает только календарь ночи day%3===2 у хранителя.",
    "Доля дня: 0 = 06:00, 0.5 = 18:00, как в night256.js. Сезон по умолчанию — 90 суток, год — 360. Явный clock.season перекрывает расчёт на весь шаг.",
    "Погода на догоне нескольких суток одна: та, что передана в целевых часах. Истории погоды модуль не хранит.",
    "Время не отматывается. Догон длиннее 48 суток обрезается, курсор остаётся на границе.",
    "Участие игрока всегда добровольное. Если игрока нет, мир закрывает развилки сам и живёт дальше.",
    "Жители не погибают и не вычёркиваются. Пропавший путник находится живым.",
    "Повтор ограничен кулдауном на место и, у редких событий, потолком на год. Состояние лежит только внутри событий.",
    "Приветствия и стук в дверь сборок 257–258 не заменяются. Внешних платных сервисов нет.",
  ];
}

export function integrationContract() {
  return {
    module: MODULE,
    call: "stepEvents(state, clock, world, input) => report",
    clock: {
      day: "integer game day",
      dayFraction: "0 at 06:00, 0.5 at 18:00",
      weather: "Ясно | Дождь | Буря | Снег, optional",
      season: "optional override; omit to use 90-day seasons",
    },
    world: {
      present: "ids forced present, e.g. dragon-cave",
      absent: "ids forced absent",
      populations: "settlement id -> count; 0 suppresses settlement events",
      sites: "optional extra or overlay site records",
    },
    input: {
      present: "false runs the world without a player",
      choices: "[{ instanceId, optionId }] voluntary",
      force: "test/hook [{ id, siteId }] bypasses probability only",
      maxDays: "catch-up cap, default 48",
    },
    report: ["state", "born", "resolved", "open", "proposals", "chronicle", "unmetForces", "truncated"],
    proposalRule: "Every proposal has apply:false. Economy and NPC memory must opt in elsewhere.",
  };
}
