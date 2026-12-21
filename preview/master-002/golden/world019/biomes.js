// world019/biomes.js
// LIVE WORLD ENGINE — MASTER-019B.2 (Namespace: world019)
// 2.18x Linear World Expansion, Non-Overlapping Biomes, Entrances & Caravan Routes

export const WORLD019_BOUNDS = Object.freeze({
  // Existing world core [-220..220, -190..190] (440x380m) is strictly protected.
  core: Object.freeze({ minX: -220, maxX: 220, minZ: -190, maxZ: 190 }),
  // Expanded map [-480..480, -420..420] (960x840m) — hard boundary enforced in terrain & placement.
  expanded: Object.freeze({ minX: -480, maxX: 480, minZ: -420, maxZ: 420 }),
  linearScaleFactor: 2.18
});

export const BIOMES_019 = Object.freeze({
  magic_forest: {
    id: 'magic_forest',
    name: 'Магический лес',
    center: [-350, -290],
    radius: 110,
    siteRadius: 16,
    entrance: [-262, -235],
    ruinsCenter: [-350, -290],
    ruinsRadius: 14,
    innerTrails: [
      { id: 'mf_entry_to_ruins', width: 2.0, points: [[-262, -235], [-292, -252], [-318, -268], [-334, -280]] },
      { id: 'mf_ruins_to_glade', width: 1.8, points: [[-366, -298], [-388, -312], [-410, -322]] }
    ],
    elevation: { base: 3.5, amp: 3.6 },
    palette: { ground: 0x264842, foliage: 0x2d7a68, glow: 0x5afdd4, fog: 0x3b6366 }
  },
  castle_highlands: {
    id: 'castle_highlands',
    name: 'Замок рыцарей',
    center: [-355, 30],
    radius: 95,
    siteRadius: 20,
    entrance: [-325, 30],
    elevation: { base: 13.5, amp: 5.5 },
    palette: { ground: 0x5c7a52, stone: 0x8b868e, roof: 0x3b5878, banner: 0xb83b3b }
  },
  mage_spire: {
    id: 'mage_spire',
    name: 'Башня магов',
    center: [350, 290],
    radius: 85,
    siteRadius: 14,
    entrance: [328, 275],
    elevation: { base: 11.0, amp: 4.5 },
    palette: { ground: 0x486e68, stone: 0x766c85, roof: 0x3f4d8a, crystal: 0x7ae8ff }
  },
  vampire_manor: {
    id: 'vampire_manor',
    name: 'Особняк вампира',
    center: [355, -45],
    radius: 80,
    siteRadius: 17,
    entrance: [330, -45],
    elevation: { base: 9.0, amp: 3.4 },
    palette: { ground: 0x3a424a, stone: 0x544b5c, roof: 0x382838, window: 0xd94848 }
  },
  old_graveyard: {
    id: 'old_graveyard',
    name: 'Старое кладбище',
    center: [315, -210],
    radius: 55,
    siteRadius: 15,
    entrance: [292, -198],
    elevation: { base: 6.2, amp: 2.0 },
    palette: { ground: 0x3f4f4a, stone: 0x73767d, mist: 0x7d999e, glow: 0x8af5c8 }
  },
  dragon_peaks: {
    id: 'dragon_peaks',
    name: 'Пещера дракона',
    center: [380, -340],
    radius: 70,
    siteRadius: 20,
    entrance: [380, -310],
    elevation: { base: 19.5, amp: 10.5 },
    palette: { ground: 0x5c5358, rock: 0x4d4652, gold: 0xffc845, ember: 0xff6a2b }
  },
  werewolf_hollow: {
    id: 'werewolf_hollow',
    name: 'Территория оборотней',
    center: [40, -315],
    radius: 85,
    siteRadius: 16,
    entrance: [40, -290],
    elevation: { base: 8.2, amp: 4.5 },
    palette: { ground: 0x354d42, rock: 0x5e5c63, pine: 0x234740, eyes: 0xffb84d }
  },
  witch_glade: {
    id: 'witch_glade',
    name: 'Уединённая хижина ведьмы (эталон 250–254)',
    center: [0, 0],
    radius: 36,
    siteRadius: 12,
    protectedReference: true,
    elevation: { base: 2.5, amp: 0.0 },
    palette: { ground: 0x578c56, roof: 0x407b89, glow: 0x5afdd4 }
  }
});

// Every caravan route starts at the protected core boundary and terminates at a site entrance
// strictly outside the building footprint, with a dedicated waystation stop off the roadbed.
export const CARAVAN_ROUTES_019 = Object.freeze([
  {
    id: 'west_castle_road',
    label: 'Тракт к Замку',
    target: 'castle_highlands',
    width: 3.2,
    points: [[-220, 4], [-255, 14], [-290, 24], [-325, 30]],
    waystation: { id: 'ws_castle', x: -268, z: 28, radius: 4.5 }
  },
  {
    id: 'nw_magic_trail',
    label: 'Тропа в Магический лес',
    target: 'magic_forest',
    width: 2.4,
    points: [[-220, -190], [-235, -208], [-248, -222], [-262, -235]],
    waystation: { id: 'ws_magic', x: -245, z: -204, radius: 4.5 }
  },
  {
    id: 'se_mage_road',
    label: 'Дорога к Башне магов',
    target: 'mage_spire',
    width: 3.0,
    points: [[220, 190], [255, 218], [292, 248], [328, 275]],
    waystation: { id: 'ws_mage', x: 270, z: 244, radius: 4.5 }
  },
  {
    id: 'east_manor_road',
    label: 'Аллея к Особняку',
    target: 'vampire_manor',
    width: 2.8,
    points: [[220, -90], [258, -75], [294, -58], [330, -45]],
    waystation: { id: 'ws_manor', x: 275, z: -52, radius: 4.5 }
  },
  {
    id: 'graveyard_spur',
    label: 'Сворот к Кладбищу',
    target: 'old_graveyard',
    width: 2.2,
    points: [[258, -75], [264, -125], [274, -168], [292, -198]],
    waystation: { id: 'ws_grave', x: 254, z: -155, radius: 4.5 }
  },
  {
    id: 'ne_dragon_pass',
    label: 'Перевал к Пещере дракона',
    target: 'dragon_peaks',
    width: 2.6,
    points: [[220, -190], [242, -230], [295, -275], [345, -298], [380, -310]],
    waystation: { id: 'ws_dragon', x: 305, z: -292, radius: 4.5 }
  },
  {
    id: 'north_wolf_trail',
    label: 'Северная тропа',
    target: 'werewolf_hollow',
    width: 2.2,
    points: [[76, -190], [65, -225], [52, -260], [40, -290]],
    waystation: { id: 'ws_wolf', x: 74, z: -242, radius: 4.5 }
  }
]);

export function getBiomeAt(x, z) {
  let best = null;
  let bestDist = Infinity;
  for (const b of Object.values(BIOMES_019)) {
    const d = Math.hypot(x - b.center[0], z - b.center[1]);
    if (d <= b.radius && d < bestDist) {
      best = b;
      bestDist = d;
    }
  }
  return best;
}
