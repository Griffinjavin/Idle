import { MAX_SKILL_LEVEL } from './progression.js';

export const SKILLS = {
  mining: {
    id: 'mining',
    name: 'Mining',
    category: 'gathering',
    maxLevel: MAX_SKILL_LEVEL,
    harvestMin: 1,
    harvestMax: 8,
    nodes: [
      { id: 'rune_essence_node', name: 'Rune Essence Vein', reqLevel: 1, xp: 18, baseMs: 2400, itemId: 'rune_essence' },
      { id: 'copper_ore_node', name: 'Copper Ore Vein', reqLevel: 10, xp: 34, baseMs: 3000, itemId: 'copper_ore' },
      { id: 'iron_ore_node', name: 'Iron Ore Vein', reqLevel: 35, xp: 75, baseMs: 3600, itemId: 'iron_ore' },
      { id: 'magma_ore_node', name: 'Magma Ore Vein', reqLevel: 75, xp: 180, baseMs: 4200, itemId: 'magma_ore' },
      { id: 'astral_ore_node', name: 'Astral Ore Vein', reqLevel: 105, xp: 340, baseMs: 4800, itemId: 'astral_ore' }
    ]
  },
  woodcutting: {
    id: 'woodcutting',
    name: 'Woodcutting',
    category: 'gathering',
    maxLevel: MAX_SKILL_LEVEL,
    harvestMin: 1,
    harvestMax: 8,
    nodes: [
      { id: 'sunveil_timber_node', name: 'Sunveil Sapling', reqLevel: 1, xp: 18, baseMs: 2400, itemId: 'sunveil_logs' },
      { id: 'ironridge_timber_node', name: 'Ironridge Timber', reqLevel: 30, xp: 68, baseMs: 3200, itemId: 'ironridge_logs' },
      { id: 'ashwood_node', name: 'Ashwood Tree', reqLevel: 77, xp: 190, baseMs: 4000, itemId: 'ashwood_logs' },
      { id: 'spire_bough_node', name: 'Spire Bough', reqLevel: 106, xp: 350, baseMs: 4600, itemId: 'spire_logs' }
    ]
  },
  fishing: {
    id: 'fishing',
    name: 'Fishing',
    category: 'gathering',
    maxLevel: MAX_SKILL_LEVEL,
    harvestMin: 1,
    harvestMax: 8,
    nodes: [
      { id: 'dewdrop_spot', name: 'Dewdrop Shallows', reqLevel: 1, xp: 20, baseMs: 2500, itemId: 'raw_minnow' },
      { id: 'deepcreek_spot', name: 'Deepcreek Waters', reqLevel: 25, xp: 55, baseMs: 3300, itemId: 'raw_pike' },
      { id: 'reedbed_spot', name: 'Sunken Reedbeds', reqLevel: 55, xp: 130, baseMs: 3900, itemId: 'raw_marsh_eel' },
      { id: 'starfall_spot', name: 'Starfall Current', reqLevel: 105, xp: 345, baseMs: 4600, itemId: 'raw_starfin' }
    ]
  },
  smithing: {
    id: 'smithing',
    name: 'Smithing',
    category: 'production',
    maxLevel: MAX_SKILL_LEVEL,
    recipes: [
      { id: 'smelt_copper_bar', name: 'Copper Bar', reqLevel: 10, xp: 40, baseMs: 2600, inputs: [{ itemId: 'copper_ore', qty: 2 }], output: { itemId: 'copper_bar', qty: 1 } },
      { id: 'forge_t1_blade', name: 'T1 Sunveil Blade', reqLevel: 15, xp: 75, baseMs: 3400, inputs: [{ itemId: 'copper_bar', qty: 3 }], output: { itemId: 't1_sunveil_blade', qty: 1 } }
    ]
  },
  crafting: {
    id: 'crafting',
    name: 'Crafting',
    category: 'production',
    maxLevel: MAX_SKILL_LEVEL,
    recipes: [
      { id: 'craft_t1_focus', name: 'T1 Timber Staff', reqLevel: 12, xp: 65, baseMs: 3000, inputs: [{ itemId: 'sunveil_logs', qty: 3 }], output: { itemId: 't1_timber_staff', qty: 1 } }
    ]
  },
  cooking: {
    id: 'cooking',
    name: 'Cooking',
    category: 'production',
    maxLevel: MAX_SKILL_LEVEL,
    recipes: [
      { id: 'cook_minnow', name: 'Cooked Minnow', reqLevel: 1, xp: 24, baseMs: 2000, inputs: [{ itemId: 'raw_minnow', qty: 1 }], output: { itemId: 'cooked_minnow', qty: 1 } }
    ]
  },
  alchemy: {
    id: 'alchemy',
    name: 'Alchemy',
    category: 'production',
    maxLevel: MAX_SKILL_LEVEL,
    recipes: [
      { id: 'brew_minor_vitality', name: 'Minor Vitality Vial', reqLevel: 5, xp: 42, baseMs: 2800, inputs: [{ itemId: 'rune_essence', qty: 2 }], output: { itemId: 'minor_vitality_vial', qty: 1 } }
    ]
  },
  runecrafting: {
    id: 'runecrafting',
    name: 'Runecrafting',
    category: 'production',
    maxLevel: MAX_SKILL_LEVEL,
    recipes: [
      { id: 'infuse_spark_rune', name: 'Spark Rune', reqLevel: 1, xp: 30, baseMs: 2500, inputs: [{ itemId: 'rune_essence', qty: 2 }], output: { itemId: 'spark_rune', qty: 2 } }
    ]
  },
  slayer: {
    id: 'slayer',
    name: 'Slayer',
    category: 'bounty',
    maxLevel: MAX_SKILL_LEVEL,
    bounties: [
      { id: 'bounty_grove_1', title: 'Clear Whispering Copse', reqLevel: 1, xp: 50, rewardGold: 45, targetCount: 15 }
    ]
  }
};

export const SKILL_LIST = Object.values(SKILLS);

export function rollGatherYield(skillId, rng = Math.random) {
  const skill = SKILLS[skillId];
  if (!skill || skill.category !== 'gathering') return 1;
  const min = skill.harvestMin ?? 1;
  const max = skill.harvestMax ?? 8;
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function pickNextNode(nodes, currentNodeId, playerSkillLevel = 1) {
  if (!Array.isArray(nodes) || nodes.length === 0) return null;
  const eligible = nodes.filter((n) => n.reqLevel <= playerSkillLevel);
  const pool = eligible.length > 0 ? eligible : [nodes[0]];
  const currentIdx = pool.findIndex((n) => n.id === currentNodeId);
  const nextIdx = currentIdx >= 0 ? (currentIdx + 1) % pool.length : 0;
  return pool[nextIdx];
}
