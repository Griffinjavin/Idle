export const VERDANT_FRONTIER_DATA = {
  mapId: 'map_1_verdant_frontier',
  name: 'Verdant Frontier',
  tiersLabel: 'T1–T3 Biomes',
  world: {
    size: 5400,
    outerBorder: { min: 220, max: 5180 },
    playableBounds: { min: 360, max: 5040 },
    mobSpreadRadius: 320
  },
  spawnAndBank: {
    id: 't1_spawn_bank',
    name: 'Player Spawn & Bank',
    x: 780,
    y: 4520,
    safeRadius: 260
  },
  mobPockets: {
    tier1: [
      { id: 't1_mob_1', x: 820, y: 3880 },
      { id: 't1_mob_2', x: 720, y: 3100 },
      { id: 't1_mob_3', x: 1420, y: 3320 },
      { id: 't1_mob_4', x: 2360, y: 4560 },
      { id: 't1_mob_5', x: 1580, y: 1520 },
      { id: 't1_mob_6', x: 1020, y: 980 },
      { id: 't1_mob_7', x: 960, y: 2150 },
      { id: 't1_mob_8', x: 4520, y: 3820 }
    ],
    tier2: [
      { id: 't2_mob_1', x: 2220, y: 2280 },
      { id: 't2_mob_2', x: 1920, y: 2880 },
      { id: 't2_mob_3', x: 3350, y: 2980 },
      { id: 't2_mob_4', x: 3320, y: 3620 },
      { id: 't2_mob_5', x: 2650, y: 2020 },
      { id: 't2_mob_6', x: 3180, y: 2350 },
      { id: 't2_mob_7', x: 2150, y: 3350 },
      { id: 't2_mob_8', x: 2850, y: 3780 }
    ],
    tier3: [
      { id: 't3_mob_1', x: 4480, y: 1120 },
      { id: 't3_mob_2', x: 3920, y: 2080 },
      { id: 't3_mob_3', x: 3150, y: 1150 },
      { id: 't3_mob_4', x: 2520, y: 980 },
      { id: 't3_mob_5', x: 3980, y: 780 },
      { id: 't3_mob_6', x: 4650, y: 1750 },
      { id: 't3_mob_7', x: 4280, y: 2750 },
      { id: 't3_mob_8', x: 3520, y: 1620 }
    ]
  },
  skillingCamps: {
    tier1: [
      { id: 't1_skill_1', x: 1480, y: 4620 },
      { id: 't1_skill_2', x: 1220, y: 2880 },
      { id: 't1_skill_3', x: 2120, y: 3620 },
      { id: 't1_skill_4', x: 2920, y: 4120 },
      { id: 't1_skill_5', x: 4420, y: 4680 }
    ],
    tier2: [
      { id: 't2_skill_1', x: 2450, y: 3120 }
    ],
    tier3: [
      { id: 't3_skill_1', x: 3250, y: 720 },
      { id: 't3_skill_2', x: 2620, y: 1480 },
      { id: 't3_skill_3', x: 4560, y: 2320 }
    ]
  },
  bridges: [
    { id: 'bridge_1', x: 1120, y: 4380 },
    { id: 'bridge_2', x: 1420, y: 3740 },
    { id: 'bridge_3', x: 2450, y: 4320 },
    { id: 'bridge_4', x: 3350, y: 4520 },
    { id: 'bridge_5', x: 880, y: 2820 },
    { id: 'bridge_6', x: 1080, y: 1680 },
    { id: 'bridge_7', x: 2120, y: 960 },
    { id: 'bridge_8', x: 2920, y: 2380 },
    { id: 'bridge_9', x: 2980, y: 3180 },
    { id: 'bridge_10', x: 3880, y: 980 },
    { id: 'bridge_11', x: 4450, y: 1640 },
    { id: 'bridge_12', x: 4420, y: 2980 }
  ]
};

export const ZONES = [
  {
    id: 'sunveil_crossing',
    name: 'Sunveil Crossing',
    tiers: 'T0–T1',
    levelRange: 'Lv 1–40',
    town: { id: 'sunveil_town', name: 'Sunveil Town', safe: true },
    subAreas: [
      { id: 'whispering_copse', name: 'Whispering Copse', levels: 'Lv 1–12', actionType: 'woodcutting', nodeId: 'sunveil_timber_node' },
      { id: 'dewdrop_shallows', name: 'Dewdrop Shallows', levels: 'Lv 10–22', actionType: 'fishing', nodeId: 'dewdrop_spot' },
      { id: 'copperstone_quarry', name: 'Copperstone Quarry', levels: 'Lv 18–30', actionType: 'mining', nodeId: 'copper_ore_node' },
      { id: 'briarhollow_watch', name: 'Briarhollow Watch', levels: 'Lv 28–40', actionType: 'combat', mobLevel: 32 }
    ],
    boss: {
      id: 'bramblemaw_grovewarden',
      name: 'Bramblemaw the Grovewarden',
      respawnSeconds: 3600,
      drops: ['grovewarden_core', 'sunveil_logs', 'rune_essence']
    }
  },
  {
    id: 'timberline_iron_ridge',
    name: 'Timberline & Iron Ridge',
    tiers: 'T2–T3',
    levelRange: 'Lv 41–96',
    town: { id: 'ironridge_outpost', name: 'Ironridge Outpost', safe: true },
    subAreas: [
      { id: 'timberline_clearing', name: 'Timberline Clearing', levels: 'Lv 41–56', actionType: 'woodcutting', nodeId: 'ironridge_timber_node' },
      { id: 'deepcreek_basin', name: 'Deepcreek Basin', levels: 'Lv 52–68', actionType: 'fishing', nodeId: 'deepcreek_spot' },
      { id: 'ironvein_ledge', name: 'Ironvein Ledge', levels: 'Lv 65–82', actionType: 'mining', nodeId: 'iron_ore_node' },
      { id: 'duskwood_ruin', name: 'Duskwood Ruin', levels: 'Lv 80–96', actionType: 'combat', mobLevel: 88 }
    ],
    boss: {
      id: 'gorgoncoil_ironbound',
      name: 'Gorgoncoil the Ironbound',
      respawnSeconds: 5400,
      drops: ['t3_ironridge_plate', 'iron_ore', 'ironridge_logs']
    }
  },
  {
    id: 'sunken_marsh_sanctum',
    name: 'Sunken Marsh & Ruined Sanctum',
    tiers: 'T4–T5',
    levelRange: 'Lv 97–152',
    town: { id: 'sanctum_refuge', name: 'Sanctum Refuge', safe: true },
    subAreas: [
      { id: 'sunken_reedbeds', name: 'Sunken Reedbeds', levels: 'Lv 97–114', actionType: 'fishing', nodeId: 'reedbed_spot' },
      { id: 'essence_rift', name: 'Essence Rift', levels: 'Lv 110–126', actionType: 'mining', nodeId: 'rune_essence_node' },
      { id: 'mirewatch_causeway', name: 'Mirewatch Causeway', levels: 'Lv 124–138', actionType: 'combat', mobLevel: 132 },
      { id: 'flooded_cloister', name: 'Flooded Cloister', levels: 'Lv 136–152', actionType: 'combat', mobLevel: 145 }
    ],
    boss: {
      id: 'vespera_of_the_mire',
      name: 'Vespera of the Mire',
      respawnSeconds: 7200,
      drops: ['t5_sanctum_robes', 'raw_marsh_eel', 'rune_essence']
    }
  },
  {
    id: 'scorched_crags',
    name: 'Scorched Crags',
    tiers: 'T6–T7',
    levelRange: 'Lv 153–208',
    town: { id: 'cinder_outpost', name: 'Cinder Outpost', safe: true },
    subAreas: [
      { id: 'ashwood_grove', name: 'Ashwood Grove', levels: 'Lv 153–166', actionType: 'woodcutting', nodeId: 'ashwood_node' },
      { id: 'magma_quarry', name: 'Magma Quarry', levels: 'Lv 162–178', actionType: 'mining', nodeId: 'magma_ore_node' },
      { id: 'sulfur_pools', name: 'Sulfur Pools', levels: 'Lv 175–192', actionType: 'combat', mobLevel: 184 },
      { id: 'obsidian_vault', name: 'Obsidian Vault', levels: 'Lv 190–208', actionType: 'combat', mobLevel: 200 }
    ],
    boss: {
      id: 'ignis_the_flameborn',
      name: 'Ignis the Flameborn',
      respawnSeconds: 9000,
      drops: ['t7_flameborn_greatsword', 'magma_ore', 'ashwood_logs']
    }
  },
  {
    id: 'abyssal_spire_frontier',
    name: 'Abyssal Spire Frontier',
    tiers: 'T8–T9',
    levelRange: 'Lv 209–250+',
    town: { id: 'spire_bastion', name: 'Spire Bastion', safe: true },
    subAreas: [
      { id: 'starfall_terrace', name: 'Starfall Terrace', levels: 'Lv 209–222', actionType: 'mining', nodeId: 'astral_ore_node' },
      { id: 'voidrift_chasm', name: 'Voidrift Chasm', levels: 'Lv 220–235', actionType: 'combat', mobLevel: 228 },
      { id: 'astral_sanctum', name: 'Astral Sanctum', levels: 'Lv 234–246', actionType: 'combat', mobLevel: 242 },
      { id: 'crown_of_the_spire', name: 'Crown of the Spire', levels: 'Lv 245–250+', actionType: 'combat', mobLevel: 250 }
    ],
    boss: {
      id: 'malakor_sovereign',
      name: 'Malakor, Sovereign of the Spire',
      respawnSeconds: 10800,
      drops: ['t9_sovereign_relic', 'astral_ore', 'spire_logs']
    }
  }
];

export function getZoneById(zoneId) {
  return ZONES.find((z) => z.id === zoneId) ?? ZONES[0];
}

export function getVerdantFrontierData() {
  return VERDANT_FRONTIER_DATA;
}