export const VISUAL_INTERFACE = {
  common: {
    id: 'string',
    kind: 'dragon | werewolf | vampire | undead | knight | mage | forest_spirit | firefly | fairy_animal | hidden_creature',
    state: 'string',
    position: '{ x, y, z }',
    velocity: '{ x, z }',
    direction: 'number (radians)',
    speed: 'number (units/sec)',
    inside: 'boolean',
    visible: 'boolean',
    animPhase: 'number',
  },
  perKind: {
    dragon: {
      pose: 'curled | sprawled',
      state: 'sleeping | waking | alert | threatening | exiting_cave | taking_off | flying | landing | entering_cave',
      inside: 'true в пещере, false в полёте',
    },
    werewolf: {
      form: 'human | wolf | transforming | reverting',
      transformProgress: '0..1 (прогресс превращения)',
      state: 'idle | cautious | waking | hunting | howling | resting | stalking',
    },
    vampire: {
      state: 'resting | waking | roaming | graveyard_visit | bat_swarm | returning',
      batSwarm: 'boolean',
    },
    undead: {
      state: 'resting | rising | wandering | reacting | procession | returning',
      risen: 'boolean',
      visible: 'boolean (false в могиле)',
    },
    knight: {
      state: 'idle | changing_shift | patrolling | resting | training | responding | escorting',
      shift: 'day | night',
    },
    mage: {
      state: 'studying | walking | ritual | observing_storm | traveling_to_gathering',
    },
    forest_spirit: {
      state: 'visible | hiding | migrating',
      visible: 'boolean',
    },
    firefly: {
      state: 'glowing | resting',
      glowPhase: 'number',
      glow: 'boolean',
    },
    fairy_animal: {
      state: 'wandering | playing | hiding',
      visible: 'boolean',
    },
    hidden_creature: {
      state: 'peeking | vanished',
      visible: 'boolean',
    },
  },
  events: {
    dragon_flight: 'dragon exiting_cave → flying → landing → entering_cave',
    full_moon: 'ночное усиление свечения',
    ghost_procession: 'undead procession',
    magic_storm: 'частицы, вспышки',
    mage_gathering: 'mage traveling_to_gathering',
    knight_procession: 'knight patrolling с маршрутом',
    forest_migration: 'forest_spirit migrating',
  },
};
