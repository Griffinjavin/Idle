export const ITEMS = {
  // T0 - T1 Starter & Early Equipment
  t0_rusty_sword: {
    id: 't0_rusty_sword',
    name: 'Rusty Shortsword',
    tier: 'T0',
    category: 'weapon',
    slot: 'weapon',
    style: 'melee',
    reqLevel: 1,
    stats: { atk: 6, speed: 1.0 },
    value: 15,
    source: 'Starter Gear / Sunveil Town Shop'
  },
  t1_sunveil_blade: {
    id: 't1_sunveil_blade',
    name: 'Sunveil Blade',
    tier: 'T1',
    category: 'weapon',
    slot: 'weapon',
    style: 'melee',
    reqLevel: 15,
    stats: { atk: 16, speed: 1.05 },
    value: 95,
    source: 'Smithing (Lv 15) • Sunveil Crossing'
  },
  t1_timber_staff: {
    id: 't1_timber_staff',
    name: 'Timber Focus Staff',
    tier: 'T1',
    category: 'weapon',
    slot: 'weapon',
    style: 'magic',
    reqLevel: 12,
    stats: { atk: 15, speed: 1.05 },
    value: 85,
    source: 'Crafting (Lv 12) • Sunveil Crossing'
  },
  t1_scout_bow: {
    id: 't1_scout_bow',
    name: 'Copse Longbow',
    tier: 'T1',
    category: 'weapon',
    slot: 'weapon',
    style: 'ranged',
    reqLevel: 12,
    stats: { atk: 15, speed: 1.1 },
    value: 85,
    source: 'Briarhollow Watch Drop • Sunveil Crossing'
  },

  // Mid-to-Endgame Tier Anchors (T3 - T9)
  t3_ironridge_plate: {
    id: 't3_ironridge_plate',
    name: 'Ironridge Chestplate',
    tier: 'T3',
    category: 'armor',
    slot: 'chest',
    style: 'melee',
    reqLevel: 65,
    stats: { def: 48, hp: 120 },
    value: 640,
    source: 'Smithing / Gorgoncoil Boss • Timberline & Iron Ridge'
  },
  t5_sanctum_robes: {
    id: 't5_sanctum_robes',
    name: 'Sanctum Vestments',
    tier: 'T5',
    category: 'armor',
    slot: 'chest',
    style: 'magic',
    reqLevel: 120,
    stats: { def: 96, atk: 34 },
    value: 2400,
    source: 'Vespera of the Mire • Sunken Marsh & Ruined Sanctum'
  },
  t7_flameborn_greatsword: {
    id: 't7_flameborn_greatsword',
    name: 'Flameborn Greatsword',
    tier: 'T7',
    category: 'weapon',
    slot: 'weapon',
    style: 'melee',
    reqLevel: 185,
    stats: { atk: 195, speed: 1.1 },
    value: 9200,
    source: 'Ignis the Flameborn • Scorched Crags'
  },
  t9_sovereign_relic: {
    id: 't9_sovereign_relic',
    name: 'Crown of the Sovereign',
    tier: 'T9',
    category: 'accessory',
    slot: 'accessory',
    style: 'all',
    reqLevel: 245,
    stats: { atk: 140, def: 140, hp: 650 },
    value: 45000,
    source: 'Malakor, Sovereign of the Spire • Abyssal Spire Frontier'
  },

  // Gathered & Refined Materials
  rune_essence: {
    id: 'rune_essence',
    name: 'Rune Essence',
    tier: 'T0',
    category: 'material',
    reqLevel: 1,
    value: 6,
    source: 'Mining (Lv 1+) • All Zones'
  },
  copper_ore: {
    id: 'copper_ore',
    name: 'Copper Ore',
    tier: 'T1',
    category: 'material',
    reqLevel: 10,
    value: 12,
    source: 'Mining (Lv 10) • Copperstone Quarry'
  },
  copper_bar: {
    id: 'copper_bar',
    name: 'Copper Bar',
    tier: 'T1',
    category: 'material',
    reqLevel: 10,
    value: 30,
    source: 'Smithing (Lv 10)'
  },
  iron_ore: {
    id: 'iron_ore',
    name: 'Iron Ore',
    tier: 'T2',
    category: 'material',
    reqLevel: 35,
    value: 28,
    source: 'Mining (Lv 35) • Ironvein Ledge'
  },
  magma_ore: {
    id: 'magma_ore',
    name: 'Magma Ore',
    tier: 'T6',
    category: 'material',
    reqLevel: 75,
    value: 95,
    source: 'Mining (Lv 75) • Magma Quarry'
  },
  astral_ore: {
    id: 'astral_ore',
    name: 'Astral Ore',
    tier: 'T9',
    category: 'material',
    reqLevel: 105,
    value: 260,
    source: 'Mining (Lv 105) • Starfall Terrace'
  },
  sunveil_logs: {
    id: 'sunveil_logs',
    name: 'Sunveil Logs',
    tier: 'T0',
    category: 'material',
    reqLevel: 1,
    value: 8,
    source: 'Woodcutting (Lv 1) • Whispering Copse'
  },
  ironridge_logs: {
    id: 'ironridge_logs',
    name: 'Ironridge Logs',
    tier: 'T2',
    category: 'material',
    reqLevel: 30,
    value: 24,
    source: 'Woodcutting (Lv 30) • Timberline Clearing'
  },
  ashwood_logs: {
    id: 'ashwood_logs',
    name: 'Ashwood Logs',
    tier: 'T6',
    category: 'material',
    reqLevel: 77,
    value: 90,
    source: 'Woodcutting (Lv 77) • Ashwood Grove'
  },
  spire_logs: {
    id: 'spire_logs',
    name: 'Spire Logs',
    tier: 'T9',
    category: 'material',
    reqLevel: 106,
    value: 250,
    source: 'Woodcutting (Lv 106) • Starfall Terrace'
  },

  // Fish, Food, Potions, Runes & Boss Cores
  raw_minnow: {
    id: 'raw_minnow',
    name: 'Raw Minnow',
    tier: 'T0',
    category: 'material',
    reqLevel: 1,
    value: 7,
    source: 'Fishing (Lv 1) • Dewdrop Shallows'
  },
  raw_pike: {
    id: 'raw_pike',
    name: 'Raw Pike',
    tier: 'T2',
    category: 'material',
    reqLevel: 25,
    value: 22,
    source: 'Fishing (Lv 25) • Deepcreek Basin'
  },
  raw_marsh_eel: {
    id: 'raw_marsh_eel',
    name: 'Raw Marsh Eel',
    tier: 'T4',
    category: 'material',
    reqLevel: 55,
    value: 60,
    source: 'Fishing (Lv 55) • Sunken Reedbeds'
  },
  raw_starfin: {
    id: 'raw_starfin',
    name: 'Raw Starfin',
    tier: 'T9',
    category: 'material',
    reqLevel: 105,
    value: 240,
    source: 'Fishing (Lv 105) • Starfall Terrace'
  },
  cooked_minnow: {
    id: 'cooked_minnow',
    name: 'Cooked Minnow',
    tier: 'T0',
    category: 'consumable',
    heal: 25,
    value: 14,
    source: 'Cooking (Lv 1)'
  },
  minor_vitality_vial: {
    id: 'minor_vitality_vial',
    name: 'Minor Vitality Vial',
    tier: 'T1',
    category: 'consumable',
    heal: 60,
    value: 35,
    source: 'Alchemy (Lv 5)'
  },
  spark_rune: {
    id: 'spark_rune',
    name: 'Spark Rune',
    tier: 'T0',
    category: 'rune',
    value: 10,
    source: 'Runecrafting (Lv 1)'
  },
  grovewarden_core: {
    id: 'grovewarden_core',
    name: 'Grovewarden Core',
    tier: 'T1',
    category: 'catalyst',
    value: 320,
    source: 'Timed Map Boss: Bramblemaw the Grovewarden'
  }
};

export const ITEM_LIST = Object.values(ITEMS);

export function getItem(itemId) {
  return ITEMS[itemId] ?? null;
}
