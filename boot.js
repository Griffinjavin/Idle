const chatFeed = document.getElementById('chat-feed');
const chatChannel = document.getElementById('chat-channel');
const chatInput = document.getElementById('chat-input');
const chatSendBtn = document.getElementById('chat-send-btn');

const worldStage = document.getElementById('world-stage');
const canvas = document.getElementById('field-canvas');
const areaLabel = document.getElementById('area-label');
const playersHere = document.getElementById('players-here');
const activeStatus = document.getElementById('active-status');

const mapBtn = document.getElementById('open-map-btn');
const primaryBtn = document.getElementById('primary-action-btn');
const bountyBtn = document.getElementById('open-bounty-btn');
const xpFill = document.getElementById('xp-fill');
const xpText = document.getElementById('xp-text');

const drawer = document.getElementById('tab-drawer');
const drawerTitle = document.getElementById('drawer-title');
const drawerBody = document.getElementById('drawer-body');
const closeDrawerBtn = document.getElementById('close-drawer-btn');
const navTabs = document.querySelectorAll('.nav-tab');

const modalBackdrop = document.getElementById('modal-backdrop');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const closeModalBtn = document.getElementById('close-modal-btn');

if (canvas) {
  canvas.style.touchAction = 'none';
}

// Zoom Out (-) and Zoom In (+) controls on top-right of the field (no camera pan)
const zoomBar = document.createElement('div');
zoomBar.style.cssText =
  'position:absolute;top:106px;right:8px;z-index:16;display:flex;align-items:center;gap:4px;background:rgba(16,21,28,0.88);border:1px solid #2c3b4e;border-radius:8px;padding:4px 6px;';

const zoomOutBtn = document.createElement('button');
zoomOutBtn.type = 'button';
zoomOutBtn.textContent = '−';
zoomOutBtn.style.cssText =
  'width:24px;height:24px;border-radius:6px;border:1px solid #384b63;background:#233042;color:#f1f5f9;font-weight:700;font-size:14px;line-height:1;';

const zoomLabel = document.createElement('span');
zoomLabel.textContent = '100%';
zoomLabel.style.cssText =
  'min-width:38px;text-align:center;color:#e5b84b;font-weight:700;font-size:11px;';

const zoomInBtn = document.createElement('button');
zoomInBtn.type = 'button';
zoomInBtn.textContent = '+';
zoomInBtn.style.cssText =
  'width:24px;height:24px;border-radius:6px;border:1px solid #384b63;background:#233042;color:#f1f5f9;font-weight:700;font-size:14px;line-height:1;';

zoomBar.append(zoomOutBtn, zoomLabel, zoomInBtn);
worldStage?.appendChild(zoomBar);

// Combat Style Switcher Bar (Melee / Range / Magic)
const styleBar = document.createElement('div');
styleBar.style.cssText =
  'position:absolute;top:144px;right:8px;z-index:16;display:flex;gap:4px;background:rgba(16,21,28,0.88);border:1px solid #2c3b4e;border-radius:8px;padding:4px;';

const COMBAT_STYLES = ['Melee', 'Range', 'Magic'];
const styleBtns = {};

for (const styleName of COMBAT_STYLES) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = styleName;
  b.style.cssText =
    'padding:4px 7px;border-radius:6px;border:1px solid #384b63;background:#1b2532;color:#94a3b8;font-weight:700;font-size:10px;';
  b.addEventListener('click', () => {
    state.combatStyle = styleName;
    updateCombatStyleButtons();
    saveProgress();
    addChat('Near', `Combat style switched to ${styleName}.`);
  });
  styleBtns[styleName] = b;
  styleBar.appendChild(b);
}
worldStage?.appendChild(styleBar);

const SAVE_KEY = 'idlemmo_save_v28';
const PREV_SAVE_KEYS = [
  'idlemmo_save_v27',
  'idlemmo_save_v26',
  'idlemmo_save_v25',
  'idlemmo_save_v24',
  'idlemmo_save_v23',
  'idlemmo_save_v22',
  'idlemmo_save_v21',
  'idlemmo_save_v20',
  'idlemmo_save_v19',
  'idlemmo_save_v18',
  'idlemmo_save_v17',
  'idlemmo_save_v16',
  'idlemmo_save_v15',
  'idlemmo_save_v14',
  'idlemmo_save_v13',
  'idlemmo_save_v12'
];
const WORLD_SIZE = 1200;
const PLAYER_SPEED = 175;
const MIN_ZOOM = 0.65;
const MAX_ZOOM = 1.65;
const ZOOM_STEP = 0.15;
const MAX_OFFLINE_SEC = 4 * 60 * 60;

// Gather radius & RuneScape-paced swing/cast intervals
const GATHER_RADIUS = 135;
const DEFAULT_GATHER_SWING_MS = 3400;
const NEXT_TO_GATHER_DIST = 64;
const NEXT_TO_MELEE_DIST = 64;
const NEXT_TO_RANGED_MAGIC_DIST = 190;
const STAND_NEXT_STOP_DIST = 28;
const NODE_RESPAWN_SEC = 6;

const TIER_NAMES = [
  'Copper',
  'Iron',
  'Steel',
  'Mithril',
  'Adamant',
  'Runic',
  'Dragonic',
  'Aetherite'
];

const MARKET_ITEMS = [
  { item: 'Rune Essence', price: 12, bg: '#0c4a6e', fg: '#7dd3fc' },
  { item: 'Pine Logs', price: 10, bg: '#14532d', fg: '#86efac' },
  { item: 'Oak Logs', price: 15, bg: '#e5b84b', fg: '#111827' },
  { item: 'Willow Logs', price: 22, bg: '#38b26f', fg: '#071926' },
  { item: 'Creek Trout', price: 14, bg: '#22d3ee', fg: '#071926' },
  { item: 'Lake Bass', price: 22, bg: '#38bdf8', fg: '#071926' },
  { item: 'Copper Ore', price: 18, bg: '#d97706', fg: '#ffffff' },
  { item: 'Iron Ore', price: 28, bg: '#94a3b8', fg: '#0f172a' },
  { item: 'Titan Core', price: 95, bg: '#e879f9', fg: '#0f172a' }
];

const ITEM_ICONS = {
  'Rune Essence': { glyph: '✦', bg: '#0c4a6e', fg: '#7dd3fc' },
  'Copper Ore': { glyph: '◆', bg: '#78350f', fg: '#fbbf24' },
  'Iron Ore': { glyph: '◆', bg: '#334155', fg: '#e2e8f0' },
  'Pine Logs': { glyph: '🪵', bg: '#14532d', fg: '#86efac' },
  'Oak Logs': { glyph: '🪵', bg: '#3f2e18', fg: '#fcd34d' },
  'Willow Logs': { glyph: '🪵', bg: '#365314', fg: '#bef264' },
  'Creek Trout': { glyph: '🐟', bg: '#164e63', fg: '#67e8f9' },
  'Lake Bass': { glyph: '🐟', bg: '#1e3a8a', fg: '#93c5fd' },
  'Grilled Trout': { glyph: '🍖', bg: '#14532d', fg: '#4ade80' },
  'Trail Stew': { glyph: '🍲', bg: '#7c2d12', fg: '#fdba74' },
  'Wyvern Roast': { glyph: '🍗', bg: '#7f1d1d', fg: '#fca5a5' },
  'Copper Bar': { glyph: '▬', bg: '#78350f', fg: '#f59e0b' },
  'Iron Bar': { glyph: '▬', bg: '#334155', fg: '#cbd5e1' },
  'Steel Bar': { glyph: '▬', bg: '#1e293b', fg: '#94a3b8' },
  'Mithril Bar': { glyph: '▬', bg: '#1e3a8a', fg: '#60a5fa' },
  'Adamant Bar': { glyph: '▬', bg: '#065f46', fg: '#34d399' },
  'Runic Bar': { glyph: '▬', bg: '#312e81', fg: '#a5b4fc' },
  'Dragonic Bar': { glyph: '▬', bg: '#7f1d1d', fg: '#f87171' },
  'Aetherite Bar': { glyph: '▬', bg: '#4c1d95', fg: '#e879f9' },
  'Oak Shortbow': { glyph: '🏹', bg: '#3f2e18', fg: '#fbbf24' },
  'Willow Longbow': { glyph: '🏹', bg: '#365314', fg: '#a3e635' },
  'Magic Bow': { glyph: '🏹', bg: '#1e1b4b', fg: '#818cf8' },
  'Aetherite Bow': { glyph: '🏹', bg: '#4c1d95', fg: '#f0abfc' },
  'Wooden Arrows': { glyph: '➶', bg: '#451a03', fg: '#fde68a' },
  'Runic Arrows': { glyph: '➶', bg: '#1e1b4b', fg: '#c7d2fe' },
  'Runic Focus': { glyph: '🔮', bg: '#312e81', fg: '#c4b5fd' },
  'Astral Staff': { glyph: '🔮', bg: '#4c1d95', fg: '#f5d0fe' },
  'Essence Ring': { glyph: '💍', bg: '#0f766e', fg: '#5eead4' },
  'Aetherite Signet': { glyph: '💍', bg: '#581c87', fg: '#f0abfc' },
  'Melee Plategear': { glyph: '🛡', bg: '#334155', fg: '#f8fafc' },
  'Ranger Brigandine': { glyph: '🎯', bg: '#14532d', fg: '#86efac' },
  'Mystic Robes': { glyph: '✨', bg: '#312e81', fg: '#c4b5fd' },
  'Titan Core': { glyph: '💠', bg: '#7f1d1d', fg: '#fca5a5' }
};

const FOOD_HEAL_VALUES = {
  'Grilled Trout': 15,
  'Trail Stew': 35,
  'Wyvern Roast': 85
};

const PRODUCTION_RECIPES = [
  {
    id: 'smelt_copper',
    skill: 'Smithing',
    title: 'Smelt Copper Bar',
    outItem: 'Copper Bar',
    outQty: 1,
    xp: 28,
    costText: '2 Copper Ore',
    canCraft: (bag, count = 1) => (bag['Copper Ore'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Copper Ore'] -= 2 * count;
    }
  },
  {
    id: 'smelt_iron',
    skill: 'Smithing',
    title: 'Smelt Iron Bar',
    outItem: 'Iron Bar',
    outQty: 1,
    xp: 44,
    costText: '2 Iron Ore',
    canCraft: (bag, count = 1) => (bag['Iron Ore'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Iron Ore'] -= 2 * count;
    }
  },
  {
    id: 'smelt_steel',
    skill: 'Smithing',
    title: 'Smelt Steel Bar',
    outItem: 'Steel Bar',
    outQty: 1,
    xp: 68,
    costText: '2 Iron Ore + 1 Rune Essence',
    canCraft: (bag, count = 1) =>
      (bag['Iron Ore'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 1 * count,
    consume: (bag, count = 1) => {
      bag['Iron Ore'] -= 2 * count;
      bag['Rune Essence'] -= 1 * count;
    }
  },
  {
    id: 'smelt_mithril',
    skill: 'Smithing',
    title: 'Smelt Mithril Bar',
    outItem: 'Mithril Bar',
    outQty: 1,
    xp: 95,
    costText: '2 Steel Bar + 2 Rune Essence',
    canCraft: (bag, count = 1) =>
      (bag['Steel Bar'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Steel Bar'] -= 2 * count;
      bag['Rune Essence'] -= 2 * count;
    }
  },
  {
    id: 'smelt_adamant',
    skill: 'Smithing',
    title: 'Smelt Adamant Bar',
    outItem: 'Adamant Bar',
    outQty: 1,
    xp: 130,
    costText: '2 Mithril Bar + 3 Rune Essence',
    canCraft: (bag, count = 1) =>
      (bag['Mithril Bar'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 3 * count,
    consume: (bag, count = 1) => {
      bag['Mithril Bar'] -= 2 * count;
      bag['Rune Essence'] -= 3 * count;
    }
  },
  {
    id: 'smelt_runic',
    skill: 'Smithing',
    title: 'Smelt Runic Bar',
    outItem: 'Runic Bar',
    outQty: 1,
    xp: 175,
    costText: '2 Adamant Bar + 4 Rune Essence',
    canCraft: (bag, count = 1) =>
      (bag['Adamant Bar'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 4 * count,
    consume: (bag, count = 1) => {
      bag['Adamant Bar'] -= 2 * count;
      bag['Rune Essence'] -= 4 * count;
    }
  },
  {
    id: 'smelt_dragonic',
    skill: 'Smithing',
    title: 'Smelt Dragonic Bar',
    outItem: 'Dragonic Bar',
    outQty: 1,
    xp: 230,
    costText: '2 Runic Bar + 5 Rune Essence',
    canCraft: (bag, count = 1) =>
      (bag['Runic Bar'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 5 * count,
    consume: (bag, count = 1) => {
      bag['Runic Bar'] -= 2 * count;
      bag['Rune Essence'] -= 5 * count;
    }
  },
  {
    id: 'smelt_aetherite',
    skill: 'Smithing',
    title: 'Smelt Aetherite Bar',
    outItem: 'Aetherite Bar',
    outQty: 1,
    xp: 300,
    costText: '2 Dragonic Bar + 6 Rune Essence',
    canCraft: (bag, count = 1) =>
      (bag['Dragonic Bar'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 6 * count,
    consume: (bag, count = 1) => {
      bag['Dragonic Bar'] -= 2 * count;
      bag['Rune Essence'] -= 6 * count;
    }
  },
  {
    id: 'craft_melee_plate',
    skill: 'Smithing',
    title: 'Forge Melee Plategear (+Armor Tier)',
    outItem: 'Melee Plategear',
    outQty: 1,
    xp: 75,
    costText: '2 Iron Bar + 2 Copper Ore',
    canCraft: (bag, count = 1) =>
      (bag['Iron Bar'] || 0) >= 2 * count && (bag['Copper Ore'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Iron Bar'] -= 2 * count;
      bag['Copper Ore'] -= 2 * count;
    },
    onCraft: (count = 1) => {
      if (state.gear.armorTier < 8) {
        state.gear.armorTier = Math.min(8, state.gear.armorTier + count);
        recalculateMaxHp();
      }
    }
  },
  {
    id: 'craft_ranger_gear',
    skill: 'Fletching',
    title: 'Craft Ranger Brigandine (+Weapon Tier)',
    outItem: 'Ranger Brigandine',
    outQty: 1,
    xp: 75,
    costText: '2 Oak Logs + 2 Willow Logs',
    canCraft: (bag, count = 1) =>
      (bag['Oak Logs'] || 0) >= 2 * count && (bag['Willow Logs'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Oak Logs'] -= 2 * count;
      bag['Willow Logs'] -= 2 * count;
    },
    onCraft: (count = 1) => {
      if (state.gear.weaponTier < 8) {
        state.gear.weaponTier = Math.min(8, state.gear.weaponTier + count);
      }
    }
  },
  {
    id: 'craft_mystic_robes',
    skill: 'Crafting',
    title: 'Weave Mystic Robes (+Off-Hand Tier)',
    outItem: 'Mystic Robes',
    outQty: 1,
    xp: 75,
    costText: '4 Rune Essence + 2 Willow Logs',
    canCraft: (bag, count = 1) =>
      (bag['Rune Essence'] || 0) >= 4 * count && (bag['Willow Logs'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Rune Essence'] -= 4 * count;
      bag['Willow Logs'] -= 2 * count;
    },
    onCraft: (count = 1) => {
      if (state.gear.offhandTier < 8) {
        state.gear.offhandTier = Math.min(8, state.gear.offhandTier + count);
      }
    }
  },
  {
    id: 'fletch_oak_bow',
    skill: 'Fletching',
    title: 'Fletch Oak Shortbow',
    outItem: 'Oak Shortbow',
    outQty: 1,
    xp: 32,
    costText: '2 Oak Logs',
    canCraft: (bag, count = 1) => (bag['Oak Logs'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Oak Logs'] -= 2 * count;
    }
  },
  {
    id: 'fletch_willow_bow',
    skill: 'Fletching',
    title: 'Fletch Willow Longbow',
    outItem: 'Willow Longbow',
    outQty: 1,
    xp: 56,
    costText: '2 Willow Logs + 1 Oak Logs',
    canCraft: (bag, count = 1) =>
      (bag['Willow Logs'] || 0) >= 2 * count && (bag['Oak Logs'] || 0) >= 1 * count,
    consume: (bag, count = 1) => {
      bag['Willow Logs'] -= 2 * count;
      bag['Oak Logs'] -= 1 * count;
    }
  },
  {
    id: 'fletch_magic_bow',
    skill: 'Fletching',
    title: 'Fletch Magic Bow (T5–T6)',
    outItem: 'Magic Bow',
    outQty: 1,
    xp: 120,
    costText: '2 Willow Logs + 2 Mithril Bar',
    canCraft: (bag, count = 1) =>
      (bag['Willow Logs'] || 0) >= 2 * count && (bag['Mithril Bar'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Willow Logs'] -= 2 * count;
      bag['Mithril Bar'] -= 2 * count;
    }
  },
  {
    id: 'fletch_aetherite_bow',
    skill: 'Fletching',
    title: 'Fletch Aetherite Bow (T7–T8)',
    outItem: 'Aetherite Bow',
    outQty: 1,
    xp: 220,
    costText: '2 Dragonic Bar + 2 Aetherite Bar',
    canCraft: (bag, count = 1) =>
      (bag['Dragonic Bar'] || 0) >= 2 * count && (bag['Aetherite Bar'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Dragonic Bar'] -= 2 * count;
      bag['Aetherite Bar'] -= 2 * count;
    }
  },
  {
    id: 'fletch_arrows',
    skill: 'Fletching',
    title: 'Fletch Wooden Arrows (x10)',
    outItem: 'Wooden Arrows',
    outQty: 10,
    xp: 24,
    costText: '1 Pine Logs',
    canCraft: (bag, count = 1) => (bag['Pine Logs'] || 0) >= 1 * count,
    consume: (bag, count = 1) => {
      bag['Pine Logs'] -= 1 * count;
    }
  },
  {
    id: 'fletch_runic_arrows',
    skill: 'Fletching',
    title: 'Fletch Runic Arrows (x15)',
    outItem: 'Runic Arrows',
    outQty: 15,
    xp: 90,
    costText: '1 Runic Bar + 2 Rune Essence',
    canCraft: (bag, count = 1) =>
      (bag['Runic Bar'] || 0) >= 1 * count && (bag['Rune Essence'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Runic Bar'] -= 1 * count;
      bag['Rune Essence'] -= 2 * count;
    }
  },
  {
    id: 'cook_trout',
    skill: 'Cooking',
    title: 'Cook Grilled Trout (+15 HP)',
    outItem: 'Grilled Trout',
    outQty: 1,
    xp: 26,
    costText: '1 Creek Trout',
    canCraft: (bag, count = 1) => (bag['Creek Trout'] || 0) >= 1 * count,
    consume: (bag, count = 1) => {
      bag['Creek Trout'] -= 1 * count;
    }
  },
  {
    id: 'cook_stew',
    skill: 'Cooking',
    title: 'Cook Trail Stew (+35 HP)',
    outItem: 'Trail Stew',
    outQty: 1,
    xp: 48,
    costText: '1 Lake Bass + 1 Oak Logs',
    canCraft: (bag, count = 1) =>
      (bag['Lake Bass'] || 0) >= 1 * count && (bag['Oak Logs'] || 0) >= 1 * count,
    consume: (bag, count = 1) => {
      bag['Lake Bass'] -= 1 * count;
      bag['Oak Logs'] -= 1 * count;
    }
  },
  {
    id: 'cook_wyvern_roast',
    skill: 'Cooking',
    title: 'Cook Wyvern Roast (+85 HP)',
    outItem: 'Wyvern Roast',
    outQty: 1,
    xp: 85,
    costText: '2 Lake Bass + 2 Willow Logs',
    canCraft: (bag, count = 1) =>
      (bag['Lake Bass'] || 0) >= 2 * count && (bag['Willow Logs'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Lake Bass'] -= 2 * count;
      bag['Willow Logs'] -= 2 * count;
    }
  },
  {
    id: 'craft_focus',
    skill: 'Crafting',
    title: 'Craft Runic Focus (+1 Off-Hand)',
    outItem: 'Runic Focus',
    outQty: 1,
    xp: 40,
    costText: '3 Rune Essence + 2 Oak Logs',
    canCraft: (bag, count = 1) =>
      (bag['Rune Essence'] || 0) >= 3 * count && (bag['Oak Logs'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Rune Essence'] -= 3 * count;
      bag['Oak Logs'] -= 2 * count;
    }
  },
  {
    id: 'craft_astral_staff',
    skill: 'Crafting',
    title: 'Craft Astral Staff (T6–T8)',
    outItem: 'Astral Staff',
    outQty: 1,
    xp: 165,
    costText: '2 Runic Bar + 4 Rune Essence',
    canCraft: (bag, count = 1) =>
      (bag['Runic Bar'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 4 * count,
    consume: (bag, count = 1) => {
      bag['Runic Bar'] -= 2 * count;
      bag['Rune Essence'] -= 4 * count;
    }
  },
  {
    id: 'craft_ring',
    skill: 'Crafting',
    title: 'Craft Essence Ring (+1 Ring)',
    outItem: 'Essence Ring',
    outQty: 1,
    xp: 42,
    costText: '3 Rune Essence + 2 Copper Ore',
    canCraft: (bag, count = 1) =>
      (bag['Rune Essence'] || 0) >= 3 * count && (bag['Copper Ore'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Rune Essence'] -= 3 * count;
      bag['Copper Ore'] -= 2 * count;
    }
  },
  {
    id: 'craft_aetherite_signet',
    skill: 'Crafting',
    title: 'Craft Aetherite Signet (T7–T8)',
    outItem: 'Aetherite Signet',
    outQty: 1,
    xp: 210,
    costText: '2 Dragonic Bar + 4 Rune Essence',
    canCraft: (bag, count = 1) =>
      (bag['Dragonic Bar'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 4 * count,
    consume: (bag, count = 1) => {
      bag['Dragonic Bar'] -= 2 * count;
      bag['Rune Essence'] -= 4 * count;
    }
  }
];

const AREA_MOBS = {
  whisper_woods: {
    name: 'Woodland Stalker',
    archetype: 'stalker',
    tier: 1,
    isBoss: false,
    hp: 36,
    maxHp: 36,
    atk: 5,
    lootItem: 'Oak Logs',
    goldBase: 7
  },
  sunveil_quarry: {
    name: 'Quarry Golem',
    archetype: 'golem',
    tier: 2,
    isBoss: false,
    hp: 55,
    maxHp: 55,
    atk: 8,
    lootItem: 'Copper Ore',
    goldBase: 11
  },
  sunveil_creek: {
    name: 'Creek Serpent',
    archetype: 'serpent',
    tier: 2,
    isBoss: false,
    hp: 48,
    maxHp: 48,
    atk: 7,
    lootItem: 'Creek Trout',
    goldBase: 10
  },
  iron_crag: {
    name: 'Crag Titan (Boss)',
    archetype: 'golem',
    tier: 5,
    isBoss: true,
    hp: 190,
    maxHp: 190,
    atk: 16,
    lootItem: 'Titan Core',
    goldBase: 40
  },
  ridge_outpost: {
    name: 'Elder Wyvern',
    archetype: 'wyvern',
    tier: 6,
    isBoss: false,
    hp: 140,
    maxHp: 140,
    atk: 18,
    lootItem: 'Rune Essence',
    goldBase: 26
  },
  titan_sanctum: {
    name: 'Sunveil Wyvern Lord (Boss)',
    archetype: 'wyvern',
    tier: 8,
    isBoss: true,
    hp: 280,
    maxHp: 280,
    atk: 24,
    lootItem: 'Titan Core',
    goldBase: 65
  }
};

const SLAYER_CONTRACTS = [
  { areaId: 'ridge_outpost', label: 'Elder Wyverns', targetCount: 5, bonusXp: 140, bonusGold: 65, bonusItem: 'Rune Essence', bonusQty: 3 },
  { areaId: 'titan_sanctum', label: 'Sunveil Wyvern Lords', targetCount: 3, bonusXp: 240, bonusGold: 120, bonusItem: 'Titan Core', bonusQty: 2 },
  { areaId: 'iron_crag', label: 'Crag Titans', targetCount: 3, bonusXp: 175, bonusGold: 85, bonusItem: 'Titan Core', bonusQty: 1 },
  { areaId: 'whisper_woods', label: 'Woodland Stalkers', targetCount: 5, bonusXp: 70, bonusGold: 30, bonusItem: 'Oak Logs', bonusQty: 2 }
];

const SKILL_UNLOCKS = {
  Mining: [
    { lv: 1, name: 'Rune Essence Rock & Copper Vein (Sunveil Quarry)' },
    { lv: 10, name: 'Iron Crag Veins & Pure Rune Essence (Iron Crag)' },
    { lv: 55, name: 'Mithril & Adamantite Seams (T4–T5 Pickaxe)' },
    { lv: 105, name: 'Dragonic & Aetherite Veins (T8 Pickaxe)' }
  ],
  Woodcutting: [
    { lv: 1, name: 'Pine, Oak & Willow Groves (Whisper Woods)' },
    { lv: 55, name: 'Yew & Mahogany (T4–T5 Hatchet)' },
    { lv: 105, name: 'Spirit & Sunveil Ancient Trees (T8 Hatchet)' }
  ],
  Fishing: [
    { lv: 1, name: 'Creek Trout, Minnows & Lake Bass (Sunveil Creek)' },
    { lv: 70, name: 'Coastal Swordfish & Stingray' },
    { lv: 110, name: 'Abyssal Leviathan' }
  ],
  Combat: [
    { lv: 1, name: 'Tier 1 Gear • Melee / Range / Magic Styles' },
    { lv: 120, name: 'Tier 5–6 Gear • Boss Hunts (Crag Titan & Elder Wyvern)' },
    { lv: 250, name: 'Tier 8 Apex Gear & Wyvern Lord (Max Combat Cap)' }
  ],
  Range: [
    { lv: 1, name: 'Oak Shortbow & Wooden Arrows' },
    { lv: 75, name: 'Magic Bow & Runic Arrows' },
    { lv: 120, name: 'Aetherite Bow (Max Range Cap)' }
  ],
  Magic: [
    { lv: 1, name: 'Runic Spark (Consumes 1 Rune Essence for +50% Hit)' },
    { lv: 75, name: 'Astral Staff & Soul Siphon' },
    { lv: 120, name: 'Sunveil Cataclysm (Max Magic Cap)' }
  ],
  Slayer: [
    { lv: 1, name: 'Slayer Contracts & Bounty Payouts' },
    { lv: 60, name: 'Elder Wyverns & Boss Hunts' },
    { lv: 100, name: 'Sunveil Wyvern Lords & World Bounty Targets' }
  ],
  Smithing: [
    { lv: 1, name: 'Copper, Iron, Steel & Mithril Bars • Melee Plategear' },
    { lv: 55, name: 'Adamant & Runic Bars • T5–T6 Gear' },
    { lv: 95, name: 'Dragonic & Aetherite Bars • T7–T8 Masterwork Forging' }
  ],
  Fletching: [
    { lv: 1, name: 'Oak Shortbow, Willow Longbow & Ranger Brigandine' },
    { lv: 55, name: 'Magic Bow & Runic Arrows' },
    { lv: 100, name: 'Aetherite Bow (T7–T8)' }
  ],
  Cooking: [
    { lv: 1, name: 'Grilled Trout (+15 HP) & Trail Stew (+35 HP)' },
    { lv: 70, name: 'Wyvern Roast (+85 HP)' },
    { lv: 110, name: 'Sunveil Feast (+160 HP)' }
  ],
  Crafting: [
    { lv: 1, name: 'Runic Focus, Essence Rings & Mystic Robes' },
    { lv: 70, name: 'Astral Staff & Gem Amulets' },
    { lv: 110, name: 'Aetherite Signet & T8 Astral Vestments' }
  ]
};

const ZONES = [
  {
    id: 'sunveil_crossing',
    name: 'Sunveil Crossing',
    subAreas: [
      {
        id: 'sunveil_town',
        name: 'Sunveil Town',
        safe: true,
        action: null,
        ground: '#1d3126',
        turf: '#253d30',
        path: '#5c4b36',
        accent: '#e5b84b'
      },
      {
        id: 'whisper_woods',
        name: 'Whisper Woods',
        safe: false,
        action: 'Woodcutting',
        ground: '#16291f',
        turf: '#1f382b',
        path: '#4f412e',
        accent: '#38b26f'
      },
      {
        id: 'sunveil_quarry',
        name: 'Sunveil Quarry',
        safe: false,
        action: 'Mining',
        ground: '#222730',
        turf: '#2c333f',
        path: '#4a453e',
        accent: '#60a5fa'
      },
      {
        id: 'sunveil_creek',
        name: 'Sunveil Creek',
        safe: false,
        action: 'Fishing',
        ground: '#132736',
        turf: '#1b364a',
        path: '#4b4437',
        accent: '#22d3ee'
      }
    ]
  },
  {
    id: 'timberline_ridge',
    name: 'Timberline Iron Ridge',
    subAreas: [
      {
        id: 'iron_crag',
        name: 'Iron Crag',
        safe: false,
        action: 'Mining',
        ground: '#1b2029',
        turf: '#262d38',
        path: '#4b4338',
        accent: '#94a3b8'
      },
      {
        id: 'ridge_outpost',
        name: 'Ridge Slayers',
        safe: false,
        action: 'Combat',
        ground: '#2b1c1c',
        turf: '#382424',
        path: '#543c32',
        accent: '#f87171'
      },
      {
        id: 'titan_sanctum',
        name: 'Titan Sanctum',
        safe: false,
        action: 'Combat',
        ground: '#24152b',
        turf: '#341e3d',
        path: '#57364c',
        accent: '#e879f9'
      }
    ]
  }
];

function createDefaultSkills() {
  return [
    { name: 'Mining', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Woodcutting', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Fishing', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Combat', lv: 1, xp: 0, totalXp: 0, maxLv: 250 },
    { name: 'Range', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Magic', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Slayer', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Smithing', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Fletching', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Cooking', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Crafting', lv: 1, xp: 0, totalXp: 0, maxLv: 120 }
  ];
}

function rollDepletionCharges() {
  return Math.floor(Math.random() * 8) + 1;
}

// RuneScape-like swing/cast times (ms) and success odds per swing
const NODE_DEFS = [
  { id: 'sq_rock_a', areaId: 'sunveil_quarry', kind: 'rock', label: 'Rune Essence Rock', item: 'Rune Essence', xp: 30, swingMs: 3200, catchChance: 0.72, color: '#38bdf8', x: 525, y: 555 },
  { id: 'sq_rock_b', areaId: 'sunveil_quarry', kind: 'rock', label: 'Copper Vein', item: 'Copper Ore', xp: 32, swingMs: 3600, catchChance: 0.68, color: '#d97706', x: 685, y: 565 },
  { id: 'sq_rock_c', areaId: 'sunveil_quarry', kind: 'rock', label: 'Rune Essence Cluster', item: 'Rune Essence', xp: 30, swingMs: 3200, catchChance: 0.72, color: '#38bdf8', x: 540, y: 690 },

  { id: 'ic_rock_a', areaId: 'iron_crag', kind: 'rock', label: 'Iron Vein', item: 'Iron Ore', xp: 52, swingMs: 4400, catchChance: 0.62, color: '#94a3b8', x: 520, y: 550 },
  { id: 'ic_rock_b', areaId: 'iron_crag', kind: 'rock', label: 'Pure Essence Spire', item: 'Rune Essence', xp: 56, swingMs: 4800, catchChance: 0.6, color: '#7dd3fc', x: 690, y: 565 },
  { id: 'ic_rock_c', areaId: 'iron_crag', kind: 'rock', label: 'Deep Iron Seam', item: 'Iron Ore', xp: 54, swingMs: 4600, catchChance: 0.6, color: '#cbd5e1', x: 550, y: 695 },

  { id: 'ww_tree_a', areaId: 'whisper_woods', kind: 'tree', label: 'Oak Tree', item: 'Oak Logs', xp: 30, swingMs: 3800, catchChance: 0.68, color: '#2e7d4b', x: 525, y: 555 },
  { id: 'ww_tree_b', areaId: 'whisper_woods', kind: 'tree', label: 'Willow Tree', item: 'Willow Logs', xp: 40, swingMs: 4300, catchChance: 0.64, color: '#65a30d', x: 685, y: 565 },
  { id: 'ww_tree_c', areaId: 'whisper_woods', kind: 'tree', label: 'Pine Tree', item: 'Pine Logs', xp: 28, swingMs: 3100, catchChance: 0.74, color: '#15803d', x: 665, y: 690 },

  { id: 'sc_fish_a', areaId: 'sunveil_creek', kind: 'fish', label: 'Trout Riffle', item: 'Creek Trout', xp: 28, swingMs: 3600, catchChance: 0.75, color: '#22d3ee', x: 525, y: 555 },
  { id: 'sc_fish_b', areaId: 'sunveil_creek', kind: 'fish', label: 'Bass Pool', item: 'Lake Bass', xp: 38, swingMs: 4400, catchChance: 0.68, color: '#38bdf8', x: 685, y: 565 },
  { id: 'sc_fish_c', areaId: 'sunveil_creek', kind: 'fish', label: 'Shallow Trout Bend', item: 'Creek Trout', xp: 28, swingMs: 3600, catchChance: 0.75, color: '#67e8f9', x: 665, y: 690 }
];

function getNodeSwingMs(node, actionName) {
  const base = node?.swingMs || DEFAULT_GATHER_SWING_MS;
  const toolTier =
    actionName === 'Mining'
      ? state.gear.pickaxeTier
      : actionName === 'Woodcutting'
        ? state.gear.hatchetTier
        : 1;
  const speedFactor = Math.max(0.75, 1 - (toolTier - 1) * 0.035);
  return Math.round(base * speedFactor);
}

function getNodeCatchChance(node, actionName) {
  const skillObj = state.skills.find((s) => s.name === actionName);
  const lv = skillObj ? skillObj.lv : 1;
  const toolTier =
    actionName === 'Mining'
      ? state.gear.pickaxeTier
      : actionName === 'Woodcutting'
        ? state.gear.hatchetTier
        : 1;
  const baseChance = node?.catchChance || 0.7;
  const lvBonus = Math.min(0.16, (lv - 1) * 0.002);
  const toolBonus = (toolTier - 1) * 0.015;
  return Math.min(0.92, baseChance + lvBonus + toolBonus);
}

const nodeRuntime = new Map();
for (const def of NODE_DEFS) {
  nodeRuntime.set(def.id, {
    chargesLeft: def.kind === 'fish' ? null : rollDepletionCharges(),
    respawnSec: 0
  });
}

function getNodeState(node) {
  if (!nodeRuntime.has(node.id)) {
    nodeRuntime.set(node.id, {
      chargesLeft: node.kind === 'fish' ? null : rollDepletionCharges(),
      respawnSec: 0
    });
  }
  return nodeRuntime.get(node.id);
}

const state = {
  characterChosen: false,
  characterBody: 'Male',
  zoneId: 'sunveil_crossing',
  areaId: 'sunveil_town',
  running: false,
  actionName: null,
  combatStyle: 'Melee',
  autoLoot: true,
  combatLv: 1,
  combatXp: 0,
  totalSkillLv: 11,
  hp: 100,
  maxHp: 100,
  gold: 100,
  zoom: 1,
  gatherProgressMs: 0,
  slayerTask: {
    index: 0,
    areaId: 'ridge_outpost',
    label: 'Elder Wyverns',
    kills: 0,
    targetCount: 5,
    bonusXp: 140,
    bonusGold: 65,
    bonusItem: 'Rune Essence',
    bonusQty: 3
  },
  gear: {
    weaponTier: 1,
    armorTier: 1,
    offhandTier: 1,
    ringTier: 1,
    pickaxeTier: 1,
    hatchetTier: 1
  },
  player: {
    x: 600,
    y: 600,
    targetX: 600,
    targetY: 600,
    moving: false
  },
  bag: {
    'Rune Essence': 4,
    'Pine Logs': 4,
    'Oak Logs': 6,
    'Copper Ore': 4,
    'Creek Trout': 3,
    'Grilled Trout': 2
  },
  skills: createDefaultSkills(),
  mob: {
    x: 615,
    y: 495,
    name: 'Elder Wyvern',
    archetype: 'wyvern',
    tier: 6,
    isBoss: false,
    hp: 140,
    maxHp: 140,
    atk: 18,
    lootItem: 'Rune Essence',
    goldBase: 26,
    respawnSec: 0
  },
  sceneryTrees: [
    { x: 430, y: 470, s: 1.05 },
    { x: 775, y: 465, s: 0.95 },
    { x: 425, y: 710, s: 1.0 },
    { x: 785, y: 725, s: 1.1 },
    { x: 350, y: 590, s: 0.9 },
    { x: 840, y: 600, s: 1.05 }
  ],
  groundDrops: [],
  targetNodeId: 'sq_rock_a',
  lockedTarget: false,
  activeTab: null,
  projectiles: [],
  popups: []
};

function assignNextSlayerTask(nextIdx = null) {
  const idx =
    typeof nextIdx === 'number'
      ? nextIdx % SLAYER_CONTRACTS.length
      : ((state.slayerTask?.index || 0) + 1) % SLAYER_CONTRACTS.length;
  const tpl = SLAYER_CONTRACTS[idx];
  state.slayerTask = {
    index: idx,
    areaId: tpl.areaId,
    label: tpl.label,
    kills: 0,
    targetCount: tpl.targetCount,
    bonusXp: tpl.bonusXp,
    bonusGold: tpl.bonusGold,
    bonusItem: tpl.bonusItem,
    bonusQty: tpl.bonusQty
  };
}

function addGroundLoot(areaId, itemName, qty, wx, wy) {
  if (state.autoLoot) {
    addItemToBag(itemName, qty);
    return;
  }
  state.groundDrops.push({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    areaId,
    item: itemName,
    qty,
    x: wx + (Math.random() - 0.5) * 28,
    y: wy + 10 + (Math.random() - 0.5) * 20,
    ttlSec: 45
  });
  if (state.groundDrops.length > 24) {
    state.groundDrops.shift();
  }
}

function syncMobForArea(areaId) {
  const tpl = AREA_MOBS[areaId] || AREA_MOBS.ridge_outpost;
  state.mob = {
    x: 615,
    y: 495,
    name: tpl.name,
    archetype: tpl.archetype || 'stalker',
    tier: tpl.tier,
    isBoss: Boolean(tpl.isBoss),
    hp: tpl.maxHp,
    maxHp: tpl.maxHp,
    atk: tpl.atk,
    lootItem: tpl.lootItem,
    goldBase: tpl.goldBase,
    respawnSec: 0
  };
}

function recalculateMaxHp() {
  const { defenseBonus } = getGearStats();
  const nextMax = 100 + (state.combatLv - 1) * 8 + defenseBonus * 2;
  state.maxHp = nextMax;
  if (state.hp > state.maxHp) state.hp = state.maxHp;
}

function getNodesForAreaAction(areaId, action) {
  const kind = action === 'Woodcutting' ? 'tree' : action === 'Fishing' ? 'fish' : 'rock';
  const filtered = NODE_DEFS.filter((n) => n.areaId === areaId && n.kind === kind);
  return filtered.length > 0 ? filtered : NODE_DEFS.filter((n) => n.kind === kind);
}

function distToPlayer(entity) {
  return Math.hypot(entity.x - state.player.x, entity.y - state.player.y);
}

function isInGatherRadius(node) {
  if (!node) return false;
  return distToPlayer(node) <= GATHER_RADIUS;
}

function isNextToNode(node) {
  if (!node) return false;
  return distToPlayer(node) <= NEXT_TO_GATHER_DIST;
}

function getInRadiusNodePool(areaId, action) {
  const pool = getNodesForAreaAction(areaId, action);
  const cap = action === 'Mining' || action === 'Woodcutting' ? 2 : pool.length;
  const inRadius = pool
    .filter((n) => {
      const st = getNodeState(n);
      if (n.kind !== 'fish' && st.respawnSec > 0) return false;
      return isInGatherRadius(n);
    })
    .sort((a, b) => distToPlayer(a) - distToPlayer(b));
  return inRadius.slice(0, cap);
}

function getCombatRadius() {
  return state.combatStyle === 'Melee' ? NEXT_TO_MELEE_DIST : NEXT_TO_RANGED_MAGIC_DIST;
}

function isNextToMob(mob) {
  return distToPlayer(mob) <= getCombatRadius();
}

function walkNextTo(entity, stopDist = STAND_NEXT_STOP_DIST) {
  const dx = entity.x - state.player.x;
  const dy = entity.y - state.player.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= stopDist) {
    state.player.moving = false;
    return;
  }
  const ratio = (dist - stopDist) / dist;
  walkTo(state.player.x + dx * ratio, state.player.y + dy * ratio);
}

function updateCombatStyleButtons() {
  for (const name of COMBAT_STYLES) {
    const btn = styleBtns[name];
    if (!btn) continue;
    const active = state.combatStyle === name;
    btn.style.background = active ? '#e5b84b' : '#1b2532';
    btn.style.color = active ? '#0f172a' : '#94a3b8';
    btn.style.borderColor = active ? '#facc15' : '#384b63';
  }
}

function saveProgress() {
  try {
    const payload = {
      lastSeenMs: Date.now(),
      characterChosen: state.characterChosen,
      characterBody: state.characterBody,
      zoneId: state.zoneId,
      areaId: state.areaId,
      running: state.running,
      actionName: state.actionName,
      combatStyle: state.combatStyle,
      autoLoot: state.autoLoot,
      combatLv: state.combatLv,
      combatXp: state.combatXp,
      totalSkillLv: state.totalSkillLv,
      hp: state.hp,
      maxHp: state.maxHp,
      gold: state.gold,
      slayerTask: state.slayerTask,
      gear: state.gear,
      bag: state.bag,
      skills: state.skills,
      targetNodeId: state.targetNodeId,
      lockedTarget: state.lockedTarget
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

function applyOfflineProgress(saved) {
  if (!saved || typeof saved.lastSeenMs !== 'number') return;
  const elapsedSec = Math.max(
    0,
    Math.min(MAX_OFFLINE_SEC, Math.floor((Date.now() - saved.lastSeenMs) / 1000))
  );
  if (elapsedSec < 5 || !saved.running || !saved.actionName) return;

  const { area } = getCurrentArea();
  if (area.safe) return;

  const isGathering =
    saved.actionName === 'Mining' ||
    saved.actionName === 'Woodcutting' ||
    saved.actionName === 'Fishing';

  if (isGathering) {
    const pool = getNodesForAreaAction(area.id, saved.actionName);
    const sampleNode = pool.find((n) => n.id === saved.targetNodeId) || pool[0];
    if (!sampleNode) return;
    const swingSec = Math.max(2.5, getNodeSwingMs(sampleNode, saved.actionName) / 1000);
    const swings = Math.floor(elapsedSec / swingSec);
    const landedSwings = Math.max(
      1,
      Math.round(swings * getNodeCatchChance(sampleNode, saved.actionName))
    );
    const toolTier =
      saved.actionName === 'Mining' ? state.gear.pickaxeTier : state.gear.hatchetTier;
    const yieldPerCatch =
      saved.actionName === 'Fishing' ? 1 : 1 + Math.floor((toolTier - 1) / 3);
    const totalYield = Math.max(1, landedSwings * yieldPerCatch);
    const xpPerCatch =
      saved.actionName === 'Fishing'
        ? sampleNode.xp || 28
        : (sampleNode.xp || 30) + (toolTier - 1) * 12;
    addItemToBag(sampleNode.item, totalYield);
    awardSkillXp(saved.actionName, landedSwings * xpPerCatch);
    addChat(
      'World',
      `Offline ${saved.actionName}: +${totalYield} ${sampleNode.item} (${elapsedSec}s away).`
    );
  } else {
    const kills = Math.max(1, Math.floor(elapsedSec / 6));
    const weaponTier = state.gear.weaponTier;
    const goldGain = kills * (8 + weaponTier * 4);
    const combatXpGain = kills * (25 + (weaponTier - 1) * 14);
    state.gold += goldGain;
    state.combatXp += combatXpGain;
    awardSkillXp('Combat', combatXpGain);
    if (saved.actionName === 'Bounty Hunt') {
      awardSkillXp('Slayer', kills * 15);
    }
    while (state.combatXp >= state.combatLv * 100 && state.combatLv < 250) {
      state.combatXp -= state.combatLv * 100;
      state.combatLv += 1;
      recalculateMaxHp();
      state.hp = state.maxHp;
    }
    addChat('World', `Offline Combat: ${kills} defeats, +${goldGain}g (${elapsedSec}s away).`);
  }
}

function loadProgress() {
  try {
    let raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      for (const k of PREV_SAVE_KEYS) {
        raw = localStorage.getItem(k);
        if (raw) break;
      }
    }
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (typeof saved.characterChosen === 'boolean') state.characterChosen = saved.characterChosen;
    if (saved.characterBody === 'Female' || saved.characterBody === 'Male') {
      state.characterBody = saved.characterBody;
    }
    if (saved.zoneId) state.zoneId = saved.zoneId;
    if (saved.areaId) state.areaId = saved.areaId;
    if (typeof saved.running === 'boolean') state.running = saved.running;
    if (typeof saved.actionName === 'string' || saved.actionName === null) {
      state.actionName = saved.actionName;
    }
    if (saved.combatStyle && COMBAT_STYLES.includes(saved.combatStyle)) {
      state.combatStyle = saved.combatStyle;
    }
    if (typeof saved.autoLoot === 'boolean') state.autoLoot = saved.autoLoot;
    if (typeof saved.combatLv === 'number') state.combatLv = saved.combatLv;
    if (typeof saved.combatXp === 'number') state.combatXp = saved.combatXp;
    if (typeof saved.gold === 'number') state.gold = saved.gold;
    if (saved.slayerTask && typeof saved.slayerTask === 'object') {
      state.slayerTask = { ...state.slayerTask, ...saved.slayerTask };
    }
    if (saved.gear) state.gear = { ...state.gear, ...saved.gear };
    if (saved.bag) state.bag = { ...state.bag };
    if (typeof saved.targetNodeId === 'string') state.targetNodeId = saved.targetNodeId;
    if (typeof saved.lockedTarget === 'boolean') state.lockedTarget = saved.lockedTarget;
    if (Array.isArray(saved.skills)) {
      state.skills = createDefaultSkills().map((def) => {
        const match = saved.skills.find((s) => s.name === def.name);
        return match ? { ...def, ...match } : def;
      });
    }
    state.totalSkillLv = state.skills.reduce((sum, s) => sum + s.lv, 0);
    recalculateMaxHp();
    if (typeof saved.hp === 'number') {
      state.hp = Math.max(1, Math.min(state.maxHp, saved.hp));
    }
    return saved;
  } catch {
    return null;
  }
}

const loadedSave = loadProgress();
updateCombatStyleButtons();
syncMobForArea(state.areaId);
applyOfflineProgress(loadedSave);

function openStartCharacterSetupIfNeeded() {
  if (state.characterChosen || !modalBackdrop || !modalTitle || !modalBody) return;
  let picked = state.characterBody || 'Male';
  modalTitle.textContent = 'Choose Character Body';
  modalBody.innerHTML = `
    <p class="sub-text" style="margin-bottom:10px;">One-time setup before entering Sunveil Crossing.</p>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:12px;">
      <button id="pick-male-btn" type="button" style="padding:10px;border-radius:8px;border:1px solid #e5b84b;background:#233042;color:#f8fafc;font-weight:700;">Male</button>
      <button id="pick-female-btn" type="button" style="padding:10px;border-radius:8px;border:1px solid #384b63;background:#16202c;color:#cbd5e1;font-weight:700;">Female</button>
    </div>
    <button id="confirm-char-btn" type="button" style="width:100%;padding:10px;border:none;border-radius:8px;background:#38b26f;color:#071926;font-weight:700;">Enter Sunveil Crossing</button>
  `;
  modalBackdrop.classList.remove('hidden');

  const mBtn = document.getElementById('pick-male-btn');
  const fBtn = document.getElementById('pick-female-btn');
  const refreshPick = () => {
    if (mBtn) {
      mBtn.style.borderColor = picked === 'Male' ? '#e5b84b' : '#384b63';
      mBtn.style.background = picked === 'Male' ? '#233042' : '#16202c';
    }
    if (fBtn) {
      fBtn.style.borderColor = picked === 'Female' ? '#e5b84b' : '#384b63';
      fBtn.style.background = picked === 'Female' ? '#233042' : '#16202c';
    }
  };
  mBtn?.addEventListener('click', () => {
    picked = 'Male';
    refreshPick();
  });
  fBtn?.addEventListener('click', () => {
    picked = 'Female';
    refreshPick();
  });
  document.getElementById('confirm-char-btn')?.addEventListener('click', () => {
    state.characterBody = picked;
    state.characterChosen = true;
    saveProgress();
    modalBackdrop.classList.add('hidden');
    addChat('World', `Character set to ${picked}.`);
    syncHud();
  });
}

function setZoom(nextZoom) {
  state.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(nextZoom.toFixed(2))));
  zoomLabel.textContent = `${Math.round(state.zoom * 100)}%`;
}

zoomOutBtn.addEventListener('click', () => setZoom(state.zoom - ZOOM_STEP));
zoomInBtn.addEventListener('click', () => setZoom(state.zoom + ZOOM_STEP));

canvas?.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    setZoom(state.zoom + (e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP));
  },
  { passive: false }
);

function spawnPopup(text, color = '#e5b84b', wx = state.player.x, wy = state.player.y - 38) {
  state.popups.push({
    text,
    color,
    x: wx + (Math.random() - 0.5) * 24,
    y: wy,
    alpha: 1
  });
}

function spawnProjectile(fromX, fromY, toX, toY, color) {
  state.projectiles.push({
    x: fromX,
    y: fromY,
    tx: toX,
    ty: toY,
    color,
    life: 1
  });
}

function getCurrentArea() {
  const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
  const area = zone.subAreas.find((a) => a.id === state.areaId) || zone.subAreas[0];
  return { zone, area };
}

function addChat(tag, text) {
  if (!chatFeed) return;
  const line = document.createElement('div');
  line.className = 'chat-line';
  line.innerHTML = `<span class="tag-world">[${tag}]</span> ${text}`;
  chatFeed.appendChild(line);
  chatFeed.scrollTop = chatFeed.scrollHeight;
}

function addItemToBag(itemName, qty = 1) {
  state.bag[itemName] = (state.bag[itemName] || 0) + qty;
}

function tryAutoEatFood() {
  if (state.hp > state.maxHp * 0.6) return false;
  for (const [foodName, healAmt] of Object.entries(FOOD_HEAL_VALUES)) {
    if ((state.bag[foodName] || 0) > 0 && state.hp < state.maxHp) {
      state.bag[foodName] -= 1;
      const before = state.hp;
      state.hp = Math.min(state.maxHp, state.hp + healAmt);
      const actual = state.hp - before;
      spawnPopup(`+${actual} HP (${foodName})`, '#4ade80');
      addChat('Near', `Ate ${foodName} for +${actual} HP.`);
      return true;
    }
  }
  return false;
}

function getTierLabel(tier) {
  const idx = Math.max(0, Math.min(TIER_NAMES.length - 1, tier - 1));
  return `T${tier} ${TIER_NAMES[idx]}`;
}

function getUpgradeCost(currentTier) {
  return currentTier * 4;
}

function getGearStats() {
  const hitBonus = state.gear.weaponTier * 4 + (state.gear.offhandTier - 1) * 3;
  const defenseBonus = state.gear.armorTier * 5 + (state.gear.offhandTier - 1) * 2;
  const xpBoostPct = (state.gear.ringTier - 1) * 10;
  return { hitBonus, defenseBonus, xpBoostPct };
}

const UPGRADE_RECIPES = {
  weaponTier: {
    label: 'Runic Blade',
    skill: 'Crafting',
    mats: (c) => [
      ['Rune Essence', c],
      ['Copper Ore', c]
    ]
  },
  armorTier: {
    label: 'Plate Armor',
    skill: 'Smithing',
    mats: (c) => [
      ['Copper Ore', c],
      ['Iron Ore', Math.max(0, c - 4)]
    ]
  },
  offhandTier: {
    label: 'Arcane Focus',
    skill: 'Crafting',
    mats: (c) => [
      ['Rune Essence', c],
      ['Willow Logs', Math.max(0, c - 4)]
    ]
  },
  ringTier: {
    label: 'Runic Ring',
    skill: 'Crafting',
    mats: (c) => [
      ['Rune Essence', c],
      ['Oak Logs', c]
    ]
  },
  pickaxeTier: {
    label: 'Pickaxe',
    skill: 'Smithing',
    mats: (c) => [
      ['Copper Ore', c],
      ['Oak Logs', c]
    ]
  },
  hatchetTier: {
    label: 'Hatchet',
    skill: 'Smithing',
    mats: (c) => [
      ['Copper Ore', c],
      ['Oak Logs', c]
    ]
  }
};

function getRecipeCostText(slot, currentTier) {
  const recipe = UPGRADE_RECIPES[slot];
  if (!recipe) return '';
  const c = getUpgradeCost(currentTier);
  const parts = recipe
    .mats(c)
    .filter(([, qty]) => qty > 0)
    .map(([name, qty]) => `${qty} ${name}`);
  return `Cost: ${parts.join(' + ')}`;
}

function upgradeGear(slot) {
  const currentTier = state.gear[slot];
  const recipe = UPGRADE_RECIPES[slot];
  if (!recipe || currentTier >= 8) {
    addChat('World', 'Already at max Tier 8!');
    return;
  }
  const c = getUpgradeCost(currentTier);
  const reqs = recipe.mats(c).filter(([, qty]) => qty > 0);

  for (const [mat, qty] of reqs) {
    if ((state.bag[mat] || 0) < qty) {
      addChat('World', `Missing materials (${getRecipeCostText(slot, currentTier)}).`);
      return;
    }
  }

  for (const [mat, qty] of reqs) {
    state.bag[mat] -= qty;
  }

  state.gear[slot] += 1;
  recalculateMaxHp();
  awardSkillXp(recipe.skill, 45 * currentTier);
  addChat('World', `Upgraded ${recipe.label} to ${getTierLabel(state.gear[slot])}!`);
  saveProgress();
  syncHud();
}

function runProductionRecipe(recipeId, count = 1) {
  const rec = PRODUCTION_RECIPES.find((r) => r.id === recipeId);
  if (!rec) return;
  const qtyBatches = Math.max(1, count);
  if (!rec.canCraft(state.bag, qtyBatches)) {
    addChat('World', `Need ${qtyBatches}x (${rec.costText}) for ${rec.title}.`);
    return;
  }
  rec.consume(state.bag, qtyBatches);
  const totalOut = rec.outQty * qtyBatches;
  const totalXp = rec.xp * qtyBatches;
  addItemToBag(rec.outItem, totalOut);
  if (typeof rec.onCraft === 'function') {
    rec.onCraft(qtyBatches);
  }
  awardSkillXp(rec.skill, totalXp);
  addChat('World', `Created ${totalOut}x ${rec.outItem} (+${totalXp} ${rec.skill} XP).`);
  saveProgress();
  syncHud();
}

function resolveActiveNode(areaId, action) {
  const pool = getNodesForAreaAction(areaId, action);
  if (pool.length === 0) return null;

  // Fishing spots never roll depletion charges or auto-swap targets
  if (action === 'Fishing') {
    const chosen = pool.find((n) => n.id === state.targetNodeId) || pool[0];
    state.targetNodeId = chosen.id;
    return chosen;
  }

  const radiusPool = getInRadiusNodePool(areaId, action);
  const activePool =
    radiusPool.length > 0 ? radiusPool : pool.filter((n) => getNodeState(n).respawnSec <= 0);
  const candidates = activePool.length > 0 ? activePool : pool;

  if (state.lockedTarget) {
    const locked = candidates.find((n) => n.id === state.targetNodeId);
    if (locked) return locked;
  }

  const current = candidates.find((n) => n.id === state.targetNodeId);
  if (current) return current;

  const sorted = [...candidates].sort((a, b) => distToPlayer(a) - distToPlayer(b));
  state.targetNodeId = sorted[0].id;
  return sorted[0];
}

function completeGatherCycle(area, actionName, node) {
  const toolTier =
    actionName === 'Mining' ? state.gear.pickaxeTier : state.gear.hatchetTier;
  const catchChance = getNodeCatchChance(node, actionName);
  const succeeded = Math.random() <= catchChance;

  if (!succeeded) {
    spawnPopup(
      actionName === 'Fishing' ? 'No bite...' : 'Swing glanced...',
      '#94a3b8',
      node.x,
      node.y - 24
    );
    return;
  }

  const yieldQty =
    actionName === 'Fishing' ? 1 : 1 + Math.floor((toolTier - 1) / 3);
  const xpGain =
    actionName === 'Fishing'
      ? node.xp || 28
      : (node.xp || 30) + (toolTier - 1) * 12;

  addGroundLoot(area.id, node.item, yieldQty, node.x, node.y);
  spawnPopup(`+${yieldQty} ${node.item}`, actionName === 'Fishing' ? '#22d3ee' : '#38b26f');
  awardSkillXp(actionName, xpGain);

  if (actionName === 'Fishing') {
    return;
  }

  const nState = getNodeState(node);
  if (typeof nState.chargesLeft !== 'number') {
    nState.chargesLeft = rollDepletionCharges();
  }
  nState.chargesLeft -= 1;

  if (nState.chargesLeft <= 0) {
    nState.chargesLeft = 0;
    nState.respawnSec = NODE_RESPAWN_SEC;
    addChat('Near', `${node.label} depleted! Respawns in ${NODE_RESPAWN_SEC}s.`);

    const nextPool = getInRadiusNodePool(area.id, actionName);
    const fallbackPool = getNodesForAreaAction(area.id, actionName).filter(
      (n) => n.id !== node.id && getNodeState(n).respawnSec <= 0
    );
    const nextNode = nextPool.find((n) => n.id !== node.id) || fallbackPool[0];
    if (nextNode) {
      state.targetNodeId = nextNode.id;
      state.lockedTarget = false;
    }
  }
}

function stepMap1Gather(dtMs) {
  const { area } = getCurrentArea();
  const isGathering =
    state.actionName === 'Mining' ||
    state.actionName === 'Woodcutting' ||
    state.actionName === 'Fishing';
  if (!state.running || !isGathering || area.safe) {
    state.gatherProgressMs = 0;
    return;
  }

  const node = resolveActiveNode(area.id, state.actionName);
  if (!node) {
    state.gatherProgressMs = 0;
    return;
  }

  const nState = getNodeState(node);
  if (state.actionName !== 'Fishing' && nState.respawnSec > 0) {
    state.gatherProgressMs = 0;
    return;
  }

  const inRange =
    state.actionName === 'Fishing'
      ? isNextToNode(node)
      : isInGatherRadius(node) && isNextToNode(node);

  if (!inRange) {
    state.gatherProgressMs = 0;
    walkNextTo(node, STAND_NEXT_STOP_DIST);
    return;
  }

  const swingMs = getNodeSwingMs(node, state.actionName);
  state.gatherProgressMs += dtMs;
  if (state.gatherProgressMs >= swingMs) {
    state.gatherProgressMs -= swingMs;
    completeGatherCycle(area, state.actionName, node);
  }
}

function walkTo(wx, wy) {
  state.player.targetX = Math.max(120, Math.min(WORLD_SIZE - 120, wx));
  state.player.targetY = Math.max(120, Math.min(WORLD_SIZE - 120, wy));
  state.player.moving = true;
}

function resetPlayerToSpawn() {
  state.player.x = 600;
  state.player.y = 600;
  state.player.targetX = 600;
  state.player.targetY = 600;
  state.player.moving = false;
  state.gatherProgressMs = 0;
}

function openSkillInspector(skillName) {
  if (!modalBackdrop || !modalTitle || !modalBody) return;
  const skill = state.skills.find((s) => s.name === skillName);
  if (!skill) return;
  const needed = skill.lv * 100;
  const unlocks = SKILL_UNLOCKS[skill.name] || [];

  modalTitle.textContent = `${skill.name} (Lv ${skill.lv}/${skill.maxLv})`;
  modalBody.innerHTML = `
    <div style="margin-bottom:10px;padding:8px 10px;border-radius:8px;background:#16202c;border:1px solid #2c3b4e;">
      <div style="font-size:12px;color:#94a3b8;">Current Progress</div>
      <div style="font-weight:700;color:#e5b84b;margin-top:2px;">${skill.xp} / ${needed} XP (Total: ${skill.totalXp} XP)</div>
    </div>
    <div style="font-weight:700;color:#f1f5f9;margin-bottom:6px;font-size:13px;">Unlocks & Level Requirements</div>
    <div style="display:flex;flex-direction:column;gap:6px;">
      ${unlocks
        .map((u) => {
          const unlocked = skill.lv >= u.lv;
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:8px;background:${unlocked ? '#1a2e26' : '#1b222c'};border:1px solid ${unlocked ? '#2f6f52' : '#2c3b4e'};">
              <span style="font-size:12px;color:${unlocked ? '#f1f5f9' : '#94a3b8'};">${u.name}</span>
              <span style="font-size:11px;font-weight:700;color:${unlocked ? '#38b26f' : '#e5b84b'};margin-left:8px;white-space:nowrap;">Lv ${u.lv}</span>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
  modalBackdrop.classList.remove('hidden');
}

const skillCardCache = new Map();
let skillsContainerEl = null;
let skillsSummaryEl = null;

function buildSkillsView() {
  skillCardCache.clear();
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding-bottom:10px;';

  const summary = document.createElement('div');
  summary.style.cssText =
    'display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:8px;background:#16202c;border:1px solid #2c3b4e;font-size:12px;font-weight:700;color:#e5b84b;';
  skillsSummaryEl = summary;
  wrapper.appendChild(summary);

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;';

  for (const s of state.skills) {
    const card = document.createElement('button');
    card.type = 'button';
    card.style.cssText =
      'text-align:left;padding:9px 10px;border-radius:9px;border:1px solid #2c3b4e;background:#1b2532;color:#f1f5f9;display:flex;flex-direction:column;gap:4px;';

    const topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;';

    const nameEl = document.createElement('span');
    nameEl.style.cssText = 'font-weight:700;font-size:13px;color:#f8fafc;';
    nameEl.textContent = s.name;

    const lvEl = document.createElement('span');
    lvEl.style.cssText = 'font-weight:700;font-size:12px;color:#e5b84b;';

    topRow.append(nameEl, lvEl);

    const xpLine = document.createElement('div');
    xpLine.style.cssText = 'font-size:11px;color:#94a3b8;';

    const barTrack = document.createElement('div');
    barTrack.style.cssText =
      'width:100%;height:5px;border-radius:99px;background:#0f172a;overflow:hidden;margin-top:2px;';

    const barFill = document.createElement('div');
    barFill.style.cssText = 'height:100%;background:#38b26f;width:0%;transition:width 0.2s ease;';
    barTrack.appendChild(barFill);

    card.append(topRow, xpLine, barTrack);
    card.addEventListener('click', () => openSkillInspector(s.name));

    grid.appendChild(card);
    skillCardCache.set(s.name, { lvEl, xpLine, barFill });
  }

  wrapper.appendChild(grid);
  skillsContainerEl = wrapper;
  return wrapper;
}

function updateSkillsViewInPlace() {
  if (!drawerBody) return;
  const savedScroll = drawerBody.scrollTop;

  if (!skillsContainerEl || !drawerBody.contains(skillsContainerEl)) {
    drawerBody.innerHTML = '';
    drawerBody.appendChild(buildSkillsView());
  }

  const totalXp = state.skills.reduce((sum, s) => sum + s.totalXp, 0);
  if (skillsSummaryEl) {
    skillsSummaryEl.innerHTML = `<span>Total Skill Lv: ${state.totalSkillLv}</span><span>Total XP: ${totalXp.toLocaleString()}</span>`;
  }

  for (const s of state.skills) {
    const refs = skillCardCache.get(s.name);
    if (!refs) continue;
    const needed = s.lv * 100;
    const pct = s.lv >= s.maxLv ? 100 : Math.min(100, Math.round((s.xp / needed) * 100));
    refs.lvEl.textContent = `Lv ${s.lv}/${s.maxLv}`;
    refs.xpLine.textContent = `${s.xp} / ${needed} XP (Tap for unlocks)`;
    refs.barFill.style.width = `${pct}%`;
  }

  drawerBody.scrollTop = savedScroll;
}

function renderItemBadge25D(itemName) {
  const ic = ITEM_ICONS[itemName] || { glyph: '•', bg: '#1e293b', fg: '#e2e8f0' };
  return `<span style="display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:6px;background:${ic.bg};color:${ic.fg};font-size:12px;font-weight:700;margin-right:8px;border:1px solid rgba(255,255,255,0.14);">${ic.glyph}</span>`;
}

// RuneScape-style compact equipment bar slot
function renderRsGearSlot(slotTitle, itemText, statText) {
  return `
    <div style="padding:7px 8px;border-radius:8px;background:#16202c;border:1px solid #384b63;text-align:center;">
      <div style="font-size:9px;letter-spacing:0.04em;text-transform:uppercase;color:#94a3b8;font-weight:700;">${slotTitle}</div>
      <div style="font-size:12px;font-weight:700;color:#e5b84b;margin-top:2px;">${itemText}</div>
      <div style="font-size:10px;color:#38b26f;margin-top:1px;">${statText}</div>
    </div>
  `;
}

function renderForgeCard(title, slot, currentTier) {
  const isMax = currentTier >= 8;
  const costText = getRecipeCostText(slot, currentTier);
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:8px;background:#1b2532;border:1px solid #2c3b4e;margin-top:6px;">
      <div>
        <div style="font-weight:700;font-size:12px;color:#f8fafc;">${title}: <span style="color:#e5b84b;">${getTierLabel(currentTier)}</span></div>
        <div style="font-size:11px;color:#94a3b8;">${isMax ? 'Max Tier Reached' : costText}</div>
      </div>
      <button data-upgrade="${slot}" type="button" ${isMax ? 'disabled' : ''} style="padding:6px 10px;border:none;border-radius:7px;background:${isMax ? '#334155' : '#38b26f'};color:#071926;font-weight:700;font-size:11px;">
        ${isMax ? 'MAX' : `Upgrade T${currentTier + 1}`}
      </button>
    </div>
  `;
}

function renderDrawerContent() {
  if (!drawerBody || !state.activeTab) return;

  if (state.activeTab === 'skills') {
    updateSkillsViewInPlace();
    return;
  }

  skillsContainerEl = null;

  if (state.activeTab === 'home') {
    const { zone, area } = getCurrentArea();
    const { hitBonus, defenseBonus, xpBoostPct } = getGearStats();
    const pickYield = 1 + Math.floor((state.gear.pickaxeTier - 1) / 3);
    const axeYield = 1 + Math.floor((state.gear.hatchetTier - 1) / 3);

    drawerBody.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span class="sub-text">HP <strong>${state.hp}/${state.maxHp}</strong> • Combat Lv <strong>${state.combatLv}/250</strong> (${state.characterBody} • ${state.combatStyle})</span>
        <span class="sub-text">Gold: <strong style="color:#e5b84b;">${state.gold}g</strong></span>
      </div>
      <div class="sub-text" style="margin-bottom:8px;">Zone: <strong>${zone.name}</strong> — ${area.name}</div>

      <div style="font-weight:700;font-size:12px;color:#e5b84b;margin-bottom:6px;">Equipment Bar</div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:10px;">
        ${renderRsGearSlot('Weapon', `${getTierLabel(state.gear.weaponTier)} Blade`, `+${hitBonus} Hit`)}
        ${renderRsGearSlot('Armor', `${getTierLabel(state.gear.armorTier)} Plate`, `+${defenseBonus} Def`)}
        ${renderRsGearSlot('Off-Hand', `${getTierLabel(state.gear.offhandTier)} Focus`, `+${(state.gear.offhandTier - 1) * 3} Style`)}
        ${renderRsGearSlot('Ring', `${getTierLabel(state.gear.ringTier)} Ring`, `+${xpBoostPct}% XP`)}
        ${renderRsGearSlot('Pickaxe', `${getTierLabel(state.gear.pickaxeTier)} Pick`, `${pickYield}x Ore`)}
        ${renderRsGearSlot('Hatchet', `${getTierLabel(state.gear.hatchetTier)} Axe`, `${axeYield}x Logs`)}
      </div>

      <div style="padding:7px 9px;border-radius:8px;background:#16202c;border:1px solid #2c3b4e;margin-bottom:10px;font-size:11px;color:#f8fafc;">
        <strong>Slayer Task:</strong> ${state.slayerTask.kills}/${state.slayerTask.targetCount} ${state.slayerTask.label} • Reward: +${state.slayerTask.bonusXp} Slayer XP, +${state.slayerTask.bonusGold}g, ${state.slayerTask.bonusQty}x ${state.slayerTask.bonusItem}
      </div>

      <div style="font-weight:700;font-size:12px;color:#e5b84b;margin-top:8px;">Smithing, Fletching, Cooking & Crafting (T1–T8)</div>
      ${PRODUCTION_RECIPES.map((rec) => {
        const ok1 = rec.canCraft(state.bag, 1);
        const ok5 = rec.canCraft(state.bag, 5);
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:7px 9px;border-radius:8px;background:#16202c;border:1px solid #2c3b4e;margin-top:6px;">
            <div>
              <div style="font-weight:700;font-size:12px;color:#f8fafc;">${rec.title} <span style="color:#94a3b8;font-size:10px;">(${rec.skill})</span></div>
              <div style="font-size:11px;color:#94a3b8;">${rec.costText} • +${rec.xp} XP</div>
            </div>
            <div style="display:flex;gap:4px;">
              <button data-craft="${rec.id}" data-count="1" type="button" ${ok1 ? '' : 'disabled'} style="padding:6px 9px;border:none;border-radius:7px;background:${ok1 ? '#e5b84b' : '#334155'};color:#0f172a;font-weight:700;font-size:11px;">
                Make
              </button>
              <button data-craft="${rec.id}" data-count="5" type="button" ${ok5 ? '' : 'disabled'} style="padding:6px 8px;border:none;border-radius:7px;background:${ok5 ? '#38b26f' : '#263244'};color:${ok5 ? '#071926' : '#64748b'};font-weight:700;font-size:11px;">
                x5
              </button>
            </div>
          </div>
        `;
      }).join('')}

      <div style="font-weight:700;font-size:12px;color:#e5b84b;margin-top:10px;">Smithing & Runic Forge (T1–T8)</div>
      ${renderForgeCard('Runic Blade', 'weaponTier', state.gear.weaponTier)}
      ${renderForgeCard('Plate Armor', 'armorTier', state.gear.armorTier)}
      ${renderForgeCard('Arcane Focus', 'offhandTier', state.gear.offhandTier)}
      ${renderForgeCard('Runic Ring', 'ringTier', state.gear.ringTier)}
      ${renderForgeCard('Pickaxe', 'pickaxeTier', state.gear.pickaxeTier)}
      ${renderForgeCard('Hatchet', 'hatchetTier', state.gear.hatchetTier)}
    `;

    drawerBody.querySelectorAll('[data-upgrade]').forEach((btn) => {
      btn.addEventListener('click', () => upgradeGear(btn.dataset.upgrade));
    });
    drawerBody.querySelectorAll('[data-craft]').forEach((btn) => {
      btn.addEventListener('click', () =>
        runProductionRecipe(btn.dataset.craft, Number(btn.dataset.count) || 1)
      );
    });
  } else if (state.activeTab === 'bag') {
    const entries = Object.entries(state.bag).filter(([, qty]) => qty > 0);
    drawerBody.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
        <button id="toggle-autoloot-btn" type="button" style="padding:6px 10px;border:none;border-radius:7px;background:${state.autoLoot ? '#38b26f' : '#334155'};color:${state.autoLoot ? '#071926' : '#f8fafc'};font-weight:700;font-size:11px;">
          Auto-Loot: ${state.autoLoot ? 'ON' : 'OFF'}
        </button>
        <button id="pickup-ground-btn" type="button" style="padding:6px 10px;border:none;border-radius:7px;background:#38bdf8;color:#071926;font-weight:700;font-size:11px;">
          Collect Ground (${state.groundDrops.length})
        </button>
      </div>
      ${
        entries.length === 0
          ? '<div class="sub-text">Your bag is empty.</div>'
          : entries
              .map(([item, qty]) => {
                const healVal = FOOD_HEAL_VALUES[item];
                const eatBtn = healVal
                  ? `<button data-eat="${item}" type="button" style="margin-left:8px;padding:3px 8px;border:none;border-radius:6px;background:#38b26f;color:#071926;font-weight:700;font-size:11px;">Eat (+${healVal} HP)</button>`
                  : '';
                return `<div class="sub-text" style="display:flex;align-items:center;justify-content:space-between;padding:4px 0;"><span style="display:flex;align-items:center;">${renderItemBadge25D(item)}<strong>${item}</strong>: ${qty}</span>${eatBtn}</div>`;
              })
              .join('')
      }
    `;

    document.getElementById('toggle-autoloot-btn')?.addEventListener('click', () => {
      state.autoLoot = !state.autoLoot;
      saveProgress();
      renderDrawerContent();
    });

    document.getElementById('pickup-ground-btn')?.addEventListener('click', () => {
      if (state.groundDrops.length === 0) return;
      for (const drop of state.groundDrops) {
        addItemToBag(drop.item, drop.qty);
      }
      state.groundDrops = [];
      saveProgress();
      addChat('Near', 'Collected all ground drops into bag.');
      renderDrawerContent();
    });

    drawerBody.querySelectorAll('[data-eat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const food = btn.dataset.eat;
        if ((state.bag[food] || 0) <= 0) return;
        if (state.hp >= state.maxHp) {
          addChat('Near', 'Already at full HP.');
          return;
        }
        state.bag[food] -= 1;
        state.hp = Math.min(state.maxHp, state.hp + FOOD_HEAL_VALUES[food]);
        saveProgress();
        spawnPopup(`+${FOOD_HEAL_VALUES[food]} HP`, '#4ade80');
        syncHud();
      });
    });
  } else if (state.activeTab === 'market') {
    drawerBody.innerHTML = `
      <p class="sub-text">Gold Balance: <strong>${state.gold}g</strong></p>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">
        ${MARKET_ITEMS.map((m) => {
          const owned = state.bag[m.item] || 0;
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 9px;border-radius:8px;background:#16202c;border:1px solid #2c3b4e;">
              <div>
                <div style="font-weight:700;font-size:12px;color:#f8fafc;">${m.item} <span style="color:#94a3b8;font-size:11px;">(In Bag: ${owned})</span></div>
                <div style="font-size:11px;color:#e5b84b;">${m.price}g each</div>
              </div>
              <div style="display:flex;gap:5px;">
                <button data-sell="${m.item}" data-price="${m.price}" data-all="0" type="button" ${owned > 0 ? '' : 'disabled'} style="padding:6px 9px;border:none;border-radius:7px;background:${owned > 0 ? m.bg : '#334155'};color:${owned > 0 ? m.fg : '#64748b'};font-weight:700;font-size:11px;">Sell 1</button>
                <button data-sell="${m.item}" data-price="${m.price}" data-all="1" type="button" ${owned > 0 ? '' : 'disabled'} style="padding:6px 9px;border:none;border-radius:7px;background:${owned > 0 ? '#e5b84b' : '#263244'};color:${owned > 0 ? '#0f172a' : '#64748b'};font-weight:700;font-size:11px;">Sell All</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    drawerBody.querySelectorAll('[data-sell]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.dataset.sell;
        const price = Number(btn.dataset.price);
        const sellAll = btn.dataset.all === '1';
        const owned = state.bag[item] || 0;
        if (owned <= 0) {
          addChat('World', `No ${item} left to sell.`);
          return;
        }
        const qtySold = sellAll ? owned : 1;
        const totalGold = qtySold * price;
        state.bag[item] -= qtySold;
        state.gold += totalGold;
        saveProgress();
        addChat('World', `Sold ${qtySold}x ${item} for +${totalGold}g.`);
        renderDrawerContent();
      });
    });
  } else if (state.activeTab === 'menu') {
    drawerBody.innerHTML = `
      <p class="sub-text">IdleMMO 2.5D Mobile Build • Body: <strong>${state.characterBody}</strong> • Auto-Save Active</p>
      <p class="sub-text">Max Skill Cap: 120 • Max Combat Cap: 250 • Slayer Task: ${state.slayerTask.kills}/${state.slayerTask.targetCount} ${state.slayerTask.label}</p>
      <div style="display:flex;gap:8px;margin-top:8px;">
        <button id="reset-town-btn" type="button" style="padding:8px 12px;border:none;border-radius:8px;background:#233042;color:#f1f5f9;font-weight:700;">Return to Sunveil Town</button>
        <button id="wipe-save-btn" type="button" style="padding:8px 12px;border:none;border-radius:8px;background:#7f1d1d;color:#fecaca;font-weight:700;">Reset Save</button>
      </div>
    `;
    document.getElementById('reset-town-btn')?.addEventListener('click', () => {
      state.zoneId = 'sunveil_crossing';
      state.areaId = 'sunveil_town';
      state.running = false;
      state.actionName = null;
      state.lockedTarget = false;
      state.gatherProgressMs = 0;
      state.hp = state.maxHp;
      syncMobForArea(state.areaId);
      resetPlayerToSpawn();
      saveProgress();
      drawer?.classList.add('hidden');
      navTabs.forEach((b) => b.classList.remove('active'));
      state.activeTab = null;
      syncHud();
    });
    document.getElementById('wipe-save-btn')?.addEventListener('click', () => {
      localStorage.removeItem(SAVE_KEY);
      for (const k of PREV_SAVE_KEYS) localStorage.removeItem(k);
      location.reload();
    });
  }
}

function syncHud() {
  const { area } = getCurrentArea();
  if (areaLabel) areaLabel.textContent = area.name;
  if (playersHere) playersHere.textContent = 'Players here: 1';
  if (activeStatus) {
    const isCombat = area.action === 'Combat' || state.actionName === 'Bounty Hunt';
    if (state.running && state.actionName) {
      if (isCombat) {
        const slayerTag =
          state.actionName === 'Bounty Hunt'
            ? ` [${state.slayerTask.kills}/${state.slayerTask.targetCount}]`
            : '';
        if (state.mob.respawnSec > 0) {
          activeStatus.textContent = `${state.mob.name} ${state.mob.respawnSec}s${slayerTag}`;
        } else if (!isNextToMob(state.mob)) {
          activeStatus.textContent = 'Walking to target...';
        } else {
          activeStatus.textContent = `${state.mob.name}${slayerTag} (${state.mob.hp}/${state.mob.maxHp})`;
        }
      } else {
        const target = resolveActiveNode(area.id, state.actionName);
        if (!target) {
          activeStatus.textContent = state.actionName;
        } else {
          const nState = getNodeState(target);
          const swingMs = getNodeSwingMs(target, state.actionName);
          const secLeft = Math.max(0, (swingMs - state.gatherProgressMs) / 1000).toFixed(1);
          if (state.actionName !== 'Fishing' && nState.respawnSec > 0) {
            activeStatus.textContent = `${target.label} respawns ${nState.respawnSec}s`;
          } else if (!isNextToNode(target)) {
            activeStatus.textContent = `Move next to ${target.label}...`;
          } else if (state.actionName === 'Fishing') {
            activeStatus.textContent = `Fishing • ${target.label} (${secLeft}s)`;
          } else {
            activeStatus.textContent = `${state.actionName} • ${target.label} [${nState.chargesLeft} left • ${secLeft}s]`;
          }
        }
      }
    } else if (state.player.moving) {
      activeStatus.textContent = 'Walking...';
    } else if (area.safe) {
      activeStatus.textContent = `Idle (Safe) • HP ${state.hp}/${state.maxHp}`;
    } else {
      activeStatus.textContent = `Idle • HP ${state.hp}/${state.maxHp}`;
    }
  }

  if (primaryBtn) {
    if (area.safe) {
      primaryBtn.disabled = true;
      primaryBtn.textContent = 'Safe in Town';
    } else {
      primaryBtn.disabled = false;
      primaryBtn.textContent = state.running
        ? `Stop ${state.actionName || area.action}`
        : `Start ${area.action || 'Action'}`;
    }
  }

  const needed = state.combatLv * 100;
  const pct = Math.min(100, Math.round((state.combatXp / needed) * 100));
  if (xpFill) xpFill.style.width = `${pct}%`;
  if (xpText) {
    xpText.textContent = `Combat Lv ${state.combatLv} • HP ${state.hp}/${state.maxHp} • Skill Lv ${state.totalSkillLv}`;
  }

  if (state.activeTab && drawer && !drawer.classList.contains('hidden')) {
    renderDrawerContent();
  }
}

function drawGatherProgressRing25D(ctx, x, y, node, actionName) {
  if (!state.running || !node || state.targetNodeId !== node.id || !isNextToNode(node)) return;
  const swingMs = Math.max(1, getNodeSwingMs(node, actionName));
  const ratio = Math.max(0, Math.min(1, state.gatherProgressMs / swingMs));

  ctx.save();
  ctx.translate(x, y + 5);
  ctx.scale(1, 0.52);

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.stroke();

  if (ratio > 0) {
    ctx.strokeStyle = actionName === 'Fishing' ? '#22d3ee' : '#facc15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTree25D(ctx, x, y, scale = 1, node = null, isTarget = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const inReach = node && isNextToNode(node);
  if (isTarget) {
    ctx.strokeStyle = inReach ? '#facc15' : '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 6, 20, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const nState = node ? getNodeState(node) : null;
  if (nState && nState.respawnSec > 0) {
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(-3, 0, 6, 6);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${nState.respawnSec}s`, 0, -10);
    ctx.restore();
    return;
  }

  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(-4, -10, 8, 15);

  ctx.fillStyle = '#1f5c36';
  ctx.beginPath();
  ctx.arc(0, -16, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = node?.color || '#2e7d4b';
  ctx.beginPath();
  ctx.arc(-3, -20, 11, 0, Math.PI * 2);
  ctx.fill();

  if (nState && typeof nState.chargesLeft === 'number') {
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${nState.chargesLeft}`, 0, -34);
  }

  ctx.restore();
}

function drawRock25D(ctx, x, y, node = null, isTarget = false) {
  ctx.save();
  ctx.translate(x, y);

  const inReach = node && isNextToNode(node);
  if (isTarget) {
    ctx.strokeStyle = inReach ? '#facc15' : '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 4, 20, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const nState = node ? getNodeState(node) : null;
  if (nState && nState.respawnSec > 0) {
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(0, 4, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${nState.respawnSec}s`, 0, -8);
    ctx.restore();
    return;
  }

  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.moveTo(-13, 4);
  ctx.lineTo(-9, -9);
  ctx.lineTo(4, -12);
  ctx.lineTo(13, -3);
  ctx.lineTo(10, 5);
  ctx.closePath();
  ctx.fill();

  const oreColor = node?.color || '#60a5fa';
  ctx.fillStyle = oreColor;
  ctx.beginPath();
  ctx.arc(-3, -4, 3.5, 0, Math.PI * 2);
  ctx.arc(5, -2, 2.8, 0, Math.PI * 2);
  ctx.fill();

  if (nState && typeof nState.chargesLeft === 'number') {
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${nState.chargesLeft}`, 0, -17);
  }

  ctx.restore();
}

function drawFishSpot25D(ctx, x, y, timeSec, node = null, isTarget = false) {
  ctx.save();
  ctx.translate(x, y);

  const inReach = node && isNextToNode(node);
  if (isTarget) {
    ctx.strokeStyle = inReach ? '#facc15' : '#22d3ee';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 4, 22, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.ellipse(0, 4, 17, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  const ripple = 9 + Math.sin(timeSec * 5) * 3;
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 4, ripple, ripple * 0.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawZoneLandmark25D(ctx, areaId, timeSec) {
  ctx.save();
  if (areaId === 'sunveil_town') {
    ctx.translate(665, 574);
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, -5, 6 + Math.sin(timeSec * 8) * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-22, -4, 12, 6);
  } else if (areaId === 'sunveil_creek') {
    ctx.translate(600, 620);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-65, -8, 130, 16);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-65, -8, 130, 16);
    ctx.strokeStyle = 'rgba(186,230,253,0.35)';
    ctx.beginPath();
    ctx.ellipse(Math.sin(timeSec * 2) * 20, 24, 24, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (areaId === 'iron_crag' || areaId === 'titan_sanctum') {
    ctx.translate(450, 505);
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(-18, 8);
    ctx.lineTo(-10, -14);
    ctx.lineTo(12, -16);
    ctx.lineTo(20, 8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawGroundDrops25D(ctx, areaId) {
  const visible = state.groundDrops.filter((d) => d.areaId === areaId);
  for (const drop of visible) {
    const ic = ITEM_ICONS[drop.item] || { glyph: '•', bg: '#1e293b', fg: '#e2e8f0' };
    ctx.save();
    ctx.translate(drop.x, drop.y);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 10, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ic.bg;
    ctx.beginPath();
    ctx.arc(0, -2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ic.fg;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = ic.fg;
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ic.glyph, 0, 1.5);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.fillText(`${drop.qty}x ${drop.item}`, 0, -13);
    ctx.restore();
  }
}

function drawMob25D(ctx, mob, bobOffset = 0, isTarget = false) {
  ctx.save();
  ctx.translate(mob.x, mob.y + bobOffset);
  const scale = mob.isBoss ? 1.32 : mob.tier >= 5 ? 1.12 : 1.0;
  ctx.scale(scale, scale);

  if (mob.respawnSec > 0) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 9 - bobOffset, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Respawn ${mob.respawnSec}s`, 0, -4);
    ctx.restore();
    return;
  }

  if (isTarget) {
    const inReach = isNextToMob(mob);
    ctx.strokeStyle = inReach ? (mob.isBoss ? '#e879f9' : '#ef4444') : '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 8, 23, 10.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 9 - bobOffset, 16, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const arch = mob.archetype || 'stalker';
  const bodyFill = mob.isBoss
    ? '#581c87'
    : arch === 'golem'
      ? '#475569'
      : arch === 'wyvern'
        ? '#7f1d1d'
        : arch === 'serpent'
          ? '#155e75'
          : '#3f3f46';

  if (arch === 'wyvern') {
    // Swept wings + draconic torso
    ctx.fillStyle = mob.isBoss ? '#7e22ce' : '#991b1b';
    ctx.beginPath();
    ctx.moveTo(-9, -6);
    ctx.lineTo(-22, -16);
    ctx.lineTo(-14, 1);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(9, -6);
    ctx.lineTo(22, -16);
    ctx.lineTo(14, 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.ellipse(0, -2, 12, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = mob.isBoss ? '#f0abfc' : '#fca5a5';
    ctx.beginPath();
    ctx.moveTo(-6, -11);
    ctx.lineTo(-9, -19);
    ctx.lineTo(-2, -12);
    ctx.moveTo(6, -11);
    ctx.lineTo(9, -19);
    ctx.lineTo(2, -12);
    ctx.fill();
  } else if (arch === 'golem') {
    // Broad blocky stone/crystal titan frame
    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.roundRect(-14, -14, 28, 20, 5);
    ctx.fill();
    ctx.strokeStyle = mob.isBoss ? '#e879f9' : '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = mob.isBoss ? '#f0abfc' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, -4, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (arch === 'serpent') {
    // Coiled river serpent body
    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.ellipse(0, 2, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -7, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Woodland stalker silhouette
    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.ellipse(0, -2, 13, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.moveTo(-7, -10);
    ctx.lineTo(-11, -17);
    ctx.lineTo(-3, -11);
    ctx.moveTo(7, -10);
    ctx.lineTo(11, -17);
    ctx.lineTo(3, -11);
    ctx.fill();
  }

  ctx.fillStyle = '#fde047';
  ctx.fillRect(-5, -6, 3, 3);
  ctx.fillRect(2, -6, 3, 3);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${mob.name} (T${mob.tier})`, 0, -30);

  const barW = 36;
  const hpPct = Math.max(0, Math.min(1, mob.hp / mob.maxHp));
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-barW / 2, -26, barW, 5);
  ctx.fillStyle = mob.isBoss ? '#e879f9' : '#ef4444';
  ctx.fillRect(-barW / 2, -26, barW * hpPct, 5);

  ctx.restore();
}

function drawEquippedTool25D(ctx, swing, activeAction, isCombat) {
  ctx.save();
  ctx.translate(9, -4);
  ctx.rotate(swing);

  if (activeAction === 'Fishing') {
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-2, 3);
    ctx.lineTo(14, -14);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(224,242,254,0.85)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(14, -14);
    ctx.lineTo(24, 6);
    ctx.stroke();
  } else if (isCombat && state.combatStyle === 'Magic') {
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(10, -10);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(11, -11, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (isCombat && state.combatStyle === 'Range') {
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(4, -4, 8, -0.6, 1.1);
    ctx.stroke();
  } else if (activeAction === 'Mining') {
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(9, -8);
    ctx.moveTo(6, -11);
    ctx.lineTo(12, -5);
    ctx.stroke();
  } else {
    ctx.strokeStyle = state.gear.weaponTier >= 3 ? '#facc15' : '#cbd5e1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(9, -8);
    ctx.stroke();
  }

  ctx.restore();
}

function drawPlayer25D(ctx, x, y, timeSec, isSwinging, isMoving, isCombat) {
  const animSpeed = isMoving ? 14 : isSwinging ? 7.5 : 2.5;
  const animAmp = isMoving ? 4.5 : isSwinging ? 3 : 1.2;
  const stride = Math.sin(timeSec * animSpeed) * animAmp;
  const swing = isSwinging && !isMoving ? Math.sin(timeSec * 6.5) * 0.65 : 0;
  const isFemale = state.characterBody === 'Female';

  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 14, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-6, 3 + stride * 0.4, 4.5, 8);
  ctx.fillRect(1.5, 3 - stride * 0.4, 4.5, 8);

  ctx.fillStyle = state.gear.armorTier >= 6 ? '#0284c7' : state.gear.armorTier >= 3 ? '#475569' : '#2563eb';
  ctx.beginPath();
  ctx.roundRect(isFemale ? -7 : -8.5, -9, isFemale ? 14 : 17, 14, 4);
  ctx.fill();
  ctx.strokeStyle = state.gear.armorTier >= 5 ? '#facc15' : '#93c5fd';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#b45309';
  ctx.fillRect(-7, 1, 14, 3);

  drawEquippedTool25D(ctx, swing, state.actionName, isCombat);

  ctx.fillStyle = '#f1c27d';
  ctx.beginPath();
  ctx.arc(0, -17, 7.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isFemale ? '#f472b6' : '#e5b84b';
  ctx.beginPath();
  ctx.arc(0, -19.2, 7.6, Math.PI, Math.PI * 2);
  ctx.fill();
  if (isFemale) {
    ctx.beginPath();
    ctx.arc(-6, -15, 3.2, 0, Math.PI * 2);
    ctx.arc(6, -15, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-3.5, -17.5, 2, 2.5);
  ctx.fillRect(1.5, -17.5, 2, 2.5);

  ctx.restore();
}

let lastTapMs = 0;

function screenToWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  return {
    wx: state.player.x + (sx - rect.width * 0.5) / state.zoom,
    wy: state.player.y + (sy - rect.height * 0.5) / state.zoom
  };
}

canvas?.addEventListener('pointerup', (e) => {
  const { wx, wy } = screenToWorld(e.clientX, e.clientY);
  const { area } = getCurrentArea();
  const now = performance.now();
  const isDoubleTap = now - lastTapMs < 350;
  lastTapMs = now;

  // Tap a ground loot drop to pick it up immediately
  const dropIdx = state.groundDrops.findIndex(
    (d) => d.areaId === area.id && Math.hypot(d.x - wx, d.y - wy) <= 28
  );
  if (dropIdx >= 0) {
    const picked = state.groundDrops[dropIdx];
    state.groundDrops.splice(dropIdx, 1);
    addItemToBag(picked.item, picked.qty);
    spawnPopup(`+${picked.qty} ${picked.item}`, '#facc15', picked.x, picked.y - 16);
    addChat('Near', `Picked up ${picked.qty}x ${picked.item}.`);
    saveProgress();
    syncHud();
    return;
  }

  if (!area.safe) {
    if (area.action === 'Woodcutting' || area.action === 'Mining' || area.action === 'Fishing') {
      const pool = getNodesForAreaAction(area.id, area.action);
      const tapped = pool.find((n) => Math.hypot(n.x - wx, n.y - wy) <= 34);
      if (tapped) {
        if (area.action !== 'Fishing') {
          const nState = getNodeState(tapped);
          if (nState.respawnSec > 0) {
            addChat('Near', `${tapped.label} is respawning in ${nState.respawnSec}s.`);
            return;
          }
          if (!nState.chargesLeft || nState.chargesLeft <= 0) {
            nState.chargesLeft = rollDepletionCharges();
          }
        }
        state.targetNodeId = tapped.id;
        state.lockedTarget = true;
        state.running = true;
        state.actionName = area.action;
        state.gatherProgressMs = 0;
        if (!isNextToNode(tapped)) {
          walkNextTo(tapped, STAND_NEXT_STOP_DIST);
        }
        saveProgress();
        syncHud();
        return;
      }
    }

    if (
      state.mob.respawnSec <= 0 &&
      Math.hypot(state.mob.x - wx, state.mob.y - wy) <= 38
    ) {
      state.running = true;
      state.actionName = area.action === 'Combat' ? 'Combat' : 'Bounty Hunt';
      if (!isNextToMob(state.mob)) {
        walkNextTo(state.mob, Math.max(28, getCombatRadius() - 20));
      }
      syncHud();
      return;
    }
  }

  if (isDoubleTap) {
    walkTo(wx, wy);
    syncHud();
    lastTapMs = 0;
  }
});

let lastW = 0;
let lastH = 0;
let lastDpr = 0;

function drawField(nowMs = performance.now()) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.floor(rect.width));
  const h = Math.max(1, Math.floor(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  if (w !== lastW || h !== lastH || dpr !== lastDpr) {
    lastW = w;
    lastH = h;
    lastDpr = dpr;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const { area } = getCurrentArea();
  const timeSec = nowMs / 1000;

  ctx.fillStyle = area.ground || '#141c24';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.scale(state.zoom, state.zoom);
  ctx.translate(-state.player.x, -state.player.y);

  ctx.strokeStyle = 'rgba(229, 184, 75, 0.25)';
  ctx.lineWidth = 3;
  ctx.strokeRect(100, 100, WORLD_SIZE - 200, WORLD_SIZE - 200);

  ctx.fillStyle = area.turf || '#1c2833';
  for (let gx = 160; gx < WORLD_SIZE - 140; gx += 95) {
    for (let gy = 160; gy < WORLD_SIZE - 140; gy += 90) {
      ctx.beginPath();
      ctx.ellipse(gx, gy, 24, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.strokeStyle = area.path || '#4a3d2d';
  ctx.lineWidth = 24;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(430, 720);
  ctx.quadraticCurveTo(600, 615, 770, 510);
  ctx.stroke();

  if (state.player.moving) {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(state.player.targetX, state.player.targetY + 6, 12, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawZoneLandmark25D(ctx, area.id, timeSec);

  if (area.id !== 'sunveil_creek') {
    for (const t of state.sceneryTrees) {
      drawTree25D(ctx, t.x, t.y, t.s);
    }
  }

  for (let i = 0; i < 6; i++) {
    const mx = 420 + ((timeSec * 18 + i * 75) % 420);
    const my = 460 + Math.sin(timeSec * 1.6 + i) * 35 + i * 32;
    ctx.fillStyle = area.accent || '#e5b84b';
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  let activelySwinging = false;
  const isCombat = area.action === 'Combat' || state.actionName === 'Bounty Hunt';

  if (area.safe) {
    ctx.strokeStyle = '#e5b84b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(600, 604, 72, 40, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const isWood = area.action === 'Woodcutting';
    const isFish = area.action === 'Fishing';

    if (isWood) {
      const trees = getNodesForAreaAction(area.id, 'Woodcutting');
      const activePool = getInRadiusNodePool(area.id, 'Woodcutting');
      trees.forEach((t) => {
        const isTarget =
          state.running &&
          (state.targetNodeId === t.id || activePool.some((p) => p.id === t.id));
        if (state.running && state.targetNodeId === t.id && isNextToNode(t)) {
          activelySwinging = true;
        }
        drawGatherProgressRing25D(ctx, t.x, t.y, t, 'Woodcutting');
        drawTree25D(ctx, t.x, t.y, 1.08, t, isTarget);
      });
    } else if (isFish) {
      const spots = getNodesForAreaAction(area.id, 'Fishing');
      spots.forEach((f) => {
        const isTarget = state.running && state.targetNodeId === f.id;
        if (isTarget && isNextToNode(f)) {
          activelySwinging = true;
        }
        drawGatherProgressRing25D(ctx, f.x, f.y, f, 'Fishing');
        drawFishSpot25D(ctx, f.x, f.y, timeSec, f, isTarget);
      });
    } else if (!isCombat) {
      const rocks = getNodesForAreaAction(area.id, 'Mining');
      const activePool = getInRadiusNodePool(area.id, 'Mining');
      rocks.forEach((r) => {
        const isTarget =
          state.running &&
          (state.targetNodeId === r.id || activePool.some((p) => p.id === r.id));
        if (state.running && state.targetNodeId === r.id && isNextToNode(r)) {
          activelySwinging = true;
        }
        drawGatherProgressRing25D(ctx, r.x, r.y, r, 'Mining');
        drawRock25D(ctx, r.x, r.y, r, isTarget);
      });
    } else if (state.running && state.mob.respawnSec <= 0 && isNextToMob(state.mob)) {
      activelySwinging = true;
    }

    if (isCombat || state.actionName === 'Bounty Hunt') {
      const mobBob = Math.sin(timeSec * 4) * 2.5;
      drawMob25D(ctx, state.mob, mobBob, state.running);
    }
  }

  drawGroundDrops25D(ctx, area.id);
  drawPlayer25D(
    ctx,
    state.player.x,
    state.player.y,
    timeSec,
    activelySwinging,
    state.player.moving,
    isCombat
  );

  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    const t = 1 - pr.life;
    const px = pr.x + (pr.tx - pr.x) * t;
    const py = pr.y + (pr.ty - pr.y) * t;
    ctx.fillStyle = pr.color;
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
    pr.life -= 0.08;
    if (pr.life <= 0) state.projectiles.splice(i, 1);
  }

  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const p = state.popups[i];
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
    p.y -= 0.7;
    p.alpha -= 0.018;
    if (p.alpha <= 0) state.popups.splice(i, 1);
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}

chatSendBtn?.addEventListener('click', () => {
  const msg = chatInput?.value.trim();
  if (!msg) return;
  const ch = chatChannel?.value === 'near' ? 'Near' : 'World';
  addChat(ch, `You: ${msg}`);
  chatInput.value = '';
});

primaryBtn?.addEventListener('click', () => {
  const { area } = getCurrentArea();
  if (area.safe) return;
  if (state.running) {
    state.running = false;
    state.actionName = null;
    state.gatherProgressMs = 0;
  } else {
    state.running = true;
    state.actionName = area.action || 'Gathering';
    state.gatherProgressMs = 0;
    if (
      state.actionName === 'Mining' ||
      state.actionName === 'Woodcutting' ||
      state.actionName === 'Fishing'
    ) {
      const node = resolveActiveNode(area.id, state.actionName);
      if (node && !isNextToNode(node)) {
        walkNextTo(node, STAND_NEXT_STOP_DIST);
      }
    } else if (state.actionName === 'Combat' && !isNextToMob(state.mob)) {
      walkNextTo(state.mob, Math.max(28, getCombatRadius() - 20));
    }
    addChat('Near', `Started ${state.actionName} in ${area.name}.`);
  }
  syncHud();
});

bountyBtn?.addEventListener('click', () => {
  const targetAreaId = state.slayerTask?.areaId || 'ridge_outpost';
  const parentZone =
    ZONES.find((z) => z.subAreas.some((a) => a.id === targetAreaId)) || ZONES[1];
  state.zoneId = parentZone.id;
  state.areaId = targetAreaId;
  state.lockedTarget = false;
  state.gatherProgressMs = 0;
  syncMobForArea(state.areaId);
  state.running = true;
  state.actionName = 'Bounty Hunt';
  if (!isNextToMob(state.mob)) {
    walkNextTo(state.mob, Math.max(28, getCombatRadius() - 20));
  }
  saveProgress();
  addChat(
    'Near',
    `Slayer Task (${state.slayerTask.kills}/${state.slayerTask.targetCount} ${state.slayerTask.label}) active!`
  );
  syncHud();
});

mapBtn?.addEventListener('click', () => {
  if (!modalBackdrop || !modalTitle || !modalBody) return;
  modalTitle.textContent = 'World Map';
  modalBody.innerHTML = ZONES.map(
    (z) => `
      <div style="margin-bottom:12px;">
        <div style="font-weight:700;color:#e5b84b;margin-bottom:6px;">${z.name}</div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${z.subAreas
            .map(
              (a) => `
                <button data-zone="${z.id}" data-area="${a.id}" class="travel-choice" type="button" style="text-align:left;padding:9px 10px;border-radius:8px;border:1px solid #2c3b4e;background:#233042;color:#f1f5f9;font-weight:700;">
                  ${a.name} — ${a.safe ? 'Safe Town' : a.action}
                </button>
              `
            )
            .join('')}
        </div>
      </div>
    `
  ).join('');

  modalBackdrop.classList.remove('hidden');

  modalBody.querySelectorAll('.travel-choice').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.zoneId = btn.dataset.zone;
      state.areaId = btn.dataset.area;
      state.running = false;
      state.actionName = null;
      state.lockedTarget = false;
      state.gatherProgressMs = 0;
      syncMobForArea(state.areaId);
      resetPlayerToSpawn();
      const { area } = getCurrentArea();
      if (area.action === 'Mining' || area.action === 'Woodcutting' || area.action === 'Fishing') {
        const pool = getNodesForAreaAction(area.id, area.action);
        if (pool[0]) state.targetNodeId = pool[0].id;
      }
      saveProgress();
      modalBackdrop.classList.add('hidden');
      addChat('Near', `Traveled to ${area.name}.`);
      syncHud();
    });
  });
});

closeModalBtn?.addEventListener('click', () => {
  modalBackdrop?.classList.add('hidden');
});

navTabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    if (state.activeTab === tab && drawer && !drawer.classList.contains('hidden')) {
      drawer.classList.add('hidden');
      btn.classList.remove('active');
      state.activeTab = null;
      return;
    }

    state.activeTab = tab;
    navTabs.forEach((b) => b.classList.toggle('active', b === btn));
    if (drawerTitle) drawerTitle.textContent = tab[0].toUpperCase() + tab.slice(1);
    drawer?.classList.remove('hidden');
    renderDrawerContent();
  });
});

closeDrawerBtn?.addEventListener('click', () => {
  drawer?.classList.add('hidden');
  navTabs.forEach((b) => b.classList.remove('active'));
  state.activeTab = null;
});

function awardSkillXp(skillName, baseAmount) {
  const skillObj = state.skills.find((s) => s.name === skillName);
  if (!skillObj) return;
  const ringMult = 1 + (state.gear.ringTier - 1) * 0.1;
  const amount = Math.round(baseAmount * ringMult);
  skillObj.xp += amount;
  skillObj.totalXp += amount;
  while (skillObj.xp >= skillObj.lv * 100 && skillObj.lv < skillObj.maxLv) {
    skillObj.xp -= skillObj.lv * 100;
    skillObj.lv += 1;
    state.totalSkillLv += 1;
    addChat('World', `${skillObj.name} leveled up to Lv ${skillObj.lv}!`);
  }
}

setInterval(() => {
  for (let i = state.groundDrops.length - 1; i >= 0; i--) {
    state.groundDrops[i].ttlSec -= 1;
    if (state.groundDrops[i].ttlSec <= 0) {
      state.groundDrops.splice(i, 1);
    }
  }

  for (const def of NODE_DEFS) {
    if (def.kind === 'fish') continue;
    const st = getNodeState(def);
    if (st.respawnSec > 0) {
      st.respawnSec -= 1;
      if (st.respawnSec <= 0) {
        st.respawnSec = 0;
        st.chargesLeft = rollDepletionCharges();
      }
    }
  }

  if (state.mob.respawnSec > 0) {
    state.mob.respawnSec -= 1;
    if (state.mob.respawnSec <= 0) {
      state.mob.hp = state.mob.maxHp;
    }
  } else if (!state.running && state.hp < state.maxHp) {
    state.hp = Math.min(state.maxHp, state.hp + 4);
  }

  if (state.running) {
    const { area } = getCurrentArea();
    const isGathering =
      state.actionName === 'Mining' ||
      state.actionName === 'Woodcutting' ||
      state.actionName === 'Fishing';

    if (!isGathering && state.mob.respawnSec <= 0) {
      if (!isNextToMob(state.mob)) {
        walkNextTo(state.mob, Math.max(28, getCombatRadius() - 20));
      } else {
        const { hitBonus, defenseBonus } = getGearStats();
        const baseDmg = 6 + hitBonus + Math.floor(state.combatLv * 0.8);
        let dmg = baseDmg;
        let empoweredMagic = false;

        if (state.combatStyle === 'Magic') {
          if ((state.bag['Rune Essence'] || 0) > 0) {
            state.bag['Rune Essence'] -= 1;
            dmg = Math.round(baseDmg * 1.5);
            empoweredMagic = true;
          }
          spawnProjectile(state.player.x, state.player.y - 10, state.mob.x, state.mob.y, '#38bdf8');
        } else if (state.combatStyle === 'Range') {
          if ((state.bag['Runic Arrows'] || 0) > 0) {
            state.bag['Runic Arrows'] -= 1;
            dmg = Math.round(baseDmg * 1.45);
          } else if ((state.bag['Wooden Arrows'] || 0) > 0) {
            state.bag['Wooden Arrows'] -= 1;
            dmg = Math.round(baseDmg * 1.25);
          }
          spawnProjectile(state.player.x, state.player.y - 10, state.mob.x, state.mob.y, '#4ade80');
        }

        state.mob.hp = Math.max(0, state.mob.hp - dmg);
        const weaponTier = state.gear.weaponTier;
        const combatXpGain = 22 + (weaponTier - 1) * 14 + (empoweredMagic ? 12 : 0);
        state.combatXp += combatXpGain;
        awardSkillXp('Combat', combatXpGain);

        if (state.combatStyle === 'Magic') {
          awardSkillXp('Magic', empoweredMagic ? 26 : 14);
        } else if (state.combatStyle === 'Range') {
          awardSkillXp('Range', 20);
        }

        if (state.actionName === 'Bounty Hunt') {
          awardSkillXp('Slayer', 15 + (weaponTier - 1) * 8);
        }

        spawnPopup(`-${dmg} (${state.combatStyle})`, '#f87171', state.mob.x, state.mob.y - 34);

        if (state.mob.hp > 0) {
          const mobHit = Math.max(1, (state.mob.atk || 6) - Math.floor(defenseBonus * 0.4));
          state.hp = Math.max(0, state.hp - mobHit);
          spawnPopup(`-${mobHit} HP`, '#ef4444');
          tryAutoEatFood();

          if (state.hp <= 0) {
            state.running = false;
            state.actionName = null;
            state.zoneId = 'sunveil_crossing';
            state.areaId = 'sunveil_town';
            state.hp = state.maxHp;
            syncMobForArea(state.areaId);
            resetPlayerToSpawn();
            addChat('World', 'Knocked out! Recovered back in Sunveil Town.');
          }
        } else {
          const mobTier = state.mob.tier || 1;
          const bossMult = state.mob.isBoss ? 1.5 : 1;
          const goldDrop = Math.round(((state.mob.goldBase || 8) + weaponTier * 4 + mobTier * 3) * bossMult);
          const dropItem = state.mob.lootItem || 'Rune Essence';
          const dropQty = (1 + Math.floor(weaponTier / 3)) * (state.mob.isBoss ? 2 : 1);
          state.gold += goldDrop;
          addGroundLoot(area.id, dropItem, dropQty, state.mob.x, state.mob.y);
          state.mob.respawnSec = state.mob.isBoss ? 7 : 4;
          spawnPopup(`+${goldDrop}g • +${dropQty} ${dropItem}`, '#e5b84b');
          addChat('Near', `Defeated ${state.mob.name}! Loot: ${goldDrop}g & ${dropQty}x ${dropItem}.`);

          if (state.actionName === 'Bounty Hunt') {
            state.slayerTask.kills += 1;
            if (state.slayerTask.kills >= state.slayerTask.targetCount) {
              const c = state.slayerTask;
              state.gold += c.bonusGold;
              addItemToBag(c.bonusItem, c.bonusQty);
              awardSkillXp('Slayer', c.bonusXp);
              addChat(
                'World',
                `Slayer Task complete! Payout: +${c.bonusXp} Slayer XP, +${c.bonusGold}g, ${c.bonusQty}x ${c.bonusItem}.`
              );
              assignNextSlayerTask();
            }
          }
        }

        if (state.combatXp >= state.combatLv * 100 && state.combatLv < 250) {
          state.combatXp -= state.combatLv * 100;
          state.combatLv += 1;
          recalculateMaxHp();
          state.hp = state.maxHp;
          addChat('World', `Combat Level up! Now Combat Lv ${state.combatLv}.`);
        }
      }
    } else if (!isGathering && state.mob.respawnSec > 0) {
      spawnPopup(`Mob respawning (${state.mob.respawnSec}s)...`, '#94a3b8');
    }

    saveProgress();
    syncHud();
  }
}, 1000);

let lastFrameMs = performance.now();
let lastHudTickMs = 0;

function loop(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
  const dtMs = dt * 1000;
  lastFrameMs = nowMs;

  if (state.player.moving) {
    const dx = state.player.targetX - state.player.x;
    const dy = state.player.targetY - state.player.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= 3) {
      state.player.x = state.player.targetX;
      state.player.y = state.player.targetY;
      state.player.moving = false;
      syncHud();
    } else {
      const step = Math.min(dist, PLAYER_SPEED * dt);
      state.player.x += (dx / dist) * step;
      state.player.y += (dy / dist) * step;
    }
  }

  stepMap1Gather(dtMs);

  if (nowMs - lastHudTickMs >= 200) {
    lastHudTickMs = nowMs;
    syncHud();
  }

  drawField(nowMs);
  requestAnimationFrame(loop);
}

recalculateMaxHp();
syncHud();
openStartCharacterSetupIfNeeded();
requestAnimationFrame(loop);
