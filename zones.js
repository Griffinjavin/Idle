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
