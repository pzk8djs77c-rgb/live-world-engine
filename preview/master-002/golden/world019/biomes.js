// world019/biomes.js
// LIVE WORLD ENGINE — MASTER-019B.2 (Namespace: world019)
// 2.18x Linear World Expansion, Non-Overlapping Biomes, Entrances & Caravan Routes

export const WORLD019_BOUNDS = Object.freeze({
  // Bounds measured from the presentation lattice in terrain255.js.
  core: Object.freeze({ minX:-284.0500000000007, maxX:258.70000000000067, minZ:-159.2500000000002, maxZ:460.200000000001 }),
  expanded: Object.freeze({minX:-600,maxX:570,minZ:-500,maxZ:800}),
  linearScaleFactor: 1300/619.45
});

export const BIOMES_019 = Object.freeze({
  magic_forest: {
    id: 'magic_forest',
    name: 'Магический лес',
    center: [-460, -355],
    radius: 110,
    siteRadius: 16,
    entrance: [-372, -300],
    ruinsCenter: [-460, -355],
    ruinsRadius: 14,
    innerTrails: [
      { id: 'mf_entry_to_ruins', width: 2.0, points: [[-372, -300], [-402, -317], [-428, -333], [-444, -345]] },
      { id: 'mf_ruins_to_glade', width: 1.8, points: [[-476, -363], [-498, -377], [-520, -387]] }
    ],
    elevation: { base: 3.5, amp: 3.6 },
    palette: { ground: 0x264842, foliage: 0x2d7a68, glow: 0x5afdd4, fog: 0x3b6366 }
  },
  castle_highlands: {
    id: 'castle_highlands',
    name: 'Замок рыцарей',
    center: [-465, 130],
    radius: 95,
    siteRadius: 20,
    entrance: [-435, 130],
    elevation: { base: 13.5, amp: 5.5 },
    palette: { ground: 0x5c7a52, stone: 0x8b868e, roof: 0x3b5878, banner: 0xb83b3b }
  },
  mage_spire: {
    id: 'mage_spire',
    name: 'Башня магов',
    center: [455, 680],
    radius: 85,
    siteRadius: 14,
    entrance: [433, 665],
    elevation: { base: 11.0, amp: 4.5 },
    palette: { ground: 0x486e68, stone: 0x766c85, roof: 0x3f4d8a, crystal: 0x7ae8ff }
  },
  vampire_manor: {
    id: 'vampire_manor',
    name: 'Особняк вампира',
    center: [460, 55],
    radius: 80,
    siteRadius: 17,
    entrance: [435, 55],
    elevation: { base: 9.0, amp: 3.4 },
    palette: { ground: 0x3a424a, stone: 0x544b5c, roof: 0x382838, window: 0xd94848 }
  },
  old_graveyard: {
    id: 'old_graveyard',
    name: 'Старое кладбище',
    center: [420, -275],
    radius: 55,
    siteRadius: 15,
    entrance: [397, -263],
    elevation: { base: 6.2, amp: 2.0 },
    palette: { ground: 0x3f4f4a, stone: 0x73767d, mist: 0x7d999e, glow: 0x8af5c8 }
  },
  dragon_peaks: {
    id: 'dragon_peaks',
    name: 'Пещера дракона',
    center: [485, -405],
    radius: 70,
    siteRadius: 20,
    entrance: [485, -375],
    elevation: { base: 19.5, amp: 10.5 },
    palette: { ground: 0x5c5358, rock: 0x4d4652, gold: 0xffc845, ember: 0xff6a2b }
  },
  werewolf_hollow: {
    id: 'werewolf_hollow',
    name: 'Территория оборотней',
    center: [40, -380],
    radius: 85,
    siteRadius: 16,
    entrance: [40, -355],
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
    points: [[-284.0500000000007, 104], [-365, 114], [-400, 124], [-435, 130]],
    waystation: { id: 'ws_castle', x: -378, z: 128, radius: 4.5 }
  },
  {
    id: 'nw_magic_trail',
    label: 'Тропа в Магический лес',
    target: 'magic_forest',
    width: 2.4,
    points: [[-284.0500000000007, -159.2500000000002], [-345, -273], [-358, -287], [-372, -300]],
    waystation: { id: 'ws_magic', x: -355, z: -269, radius: 4.5 }
  },
  {
    id: 'se_mage_road',
    label: 'Дорога к Башне магов',
    target: 'mage_spire',
    width: 3.0,
    points: [[258.70000000000067, 460.200000000001], [360, 608], [397, 638], [433, 665]],
    waystation: { id: 'ws_mage', x: 375, z: 634, radius: 4.5 }
  },
  {
    id: 'east_manor_road',
    label: 'Аллея к Особняку',
    target: 'vampire_manor',
    width: 2.8,
    points: [[258.70000000000067, 10], [363, 25], [399, 42], [435, 55]],
    waystation: { id: 'ws_manor', x: 380, z: 48, radius: 4.5 }
  },
  {
    id: 'graveyard_spur',
    label: 'Сворот к Кладбищу',
    target: 'old_graveyard',
    width: 2.2,
    points: [[363, 25], [369, -125], [379, -208], [397, -263]],
    waystation: { id: 'ws_grave', x: 359, z: -155, radius: 4.5 }
  },
  {
    id: 'ne_dragon_pass',
    label: 'Перевал к Пещере дракона',
    target: 'dragon_peaks',
    width: 2.6,
    points: [[258.70000000000067, -159.2500000000002], [347, -295], [400, -340], [450, -363], [485, -375]],
    waystation: { id: 'ws_dragon', x: 410, z: -357, radius: 4.5 }
  },
  {
    id: 'north_wolf_trail',
    label: 'Северная тропа',
    target: 'werewolf_hollow',
    width: 2.2,
    points: [[76, -159.2500000000002], [65, -290], [52, -325], [40, -355]],
    waystation: { id: 'ws_wolf', x: 74, z: -307, radius: 4.5 }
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

// Presentation-space junctions surveyed against world255.line and placement270.
// Only a removable surface ribbon crosses the unoccupied outer margin.
export const links020={
 castle_highlands:[-229,107.2],magic_forest:[-169,-96],mage_spire:[194,368],
 vampire_manor:[194,-40],dragon_peaks:[194,-40],werewolf_hollow:[156.91304347826087,-85.69565217391303]
}
export const approaches020={
 castle_highlands:[[ -453,130],[-455,130]],
 dragon_peaks:[[485,-401]],
 mage_spire:[[449,677]],
 vampire_manor:[[446,65],[460,68],[460,65]],
 old_graveyard:[[410,-263],[420,-264]],
 werewolf_hollow:[[40,-368]]
}
export const spurs020=CARAVAN_ROUTES_019.flatMap(r=>{
 const links=[],b=sitesForRoute(r)
 if(links020[r.target])links.push({width:1.55,points:[links020[r.target],r.points[0]],legacy:true})
 if(approaches020[r.target])links.push({width:1.8,points:[b.entrance,...approaches020[r.target]]})
 return links
})
function sitesForRoute(r){return BIOMES_019[r.target]}
