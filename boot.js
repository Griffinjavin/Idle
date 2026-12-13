const chatFeed = document.getElementById('chat-feed');
const chatChannel = document.getElementById('chat-channel');
const chatInput = document.getElementById('chat-input');
const chatSendBtn = document.getElementById('chat-send-btn');

const worldStage = document.getElementById('world-stage');
const canvas = document.getElementById('field-canvas');
const areaLabel = document.getElementById('area-label');
const playersHere = document.getElementById('players-here');
const activeStatus = document.getElementById('active-status');
const pinnedRecipePill = document.getElementById('pinned-recipe-pill');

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

// Compact Docked Right-Side Controls
const rightHudStack = document.createElement('div');
rightHudStack.id = 'right-hud-stack';
rightHudStack.style.cssText =
  'position:absolute;top:18px;right:8px;z-index:16;display:flex;flex-direction:column;align-items:flex-end;gap:5px;max-width:46vw;max-height:calc(100% - 140px);overflow-y:auto;';

const zoomBar = document.createElement('div');
zoomBar.style.cssText =
  'display:flex;align-items:center;gap:3px;background:rgba(15,23,42,0.86);border:1px solid #2c3b4e;border-radius:8px;padding:3px 5px;';

const zoomOutBtn = document.createElement('button');
zoomOutBtn.type = 'button';
zoomOutBtn.textContent = '−';
zoomOutBtn.style.cssText =
  'width:22px;height:22px;border-radius:5px;border:1px solid #384b63;background:#233042;color:#f1f5f9;font-weight:700;font-size:13px;line-height:1;';

const zoomLabel = document.createElement('span');
zoomLabel.textContent = '56%';
zoomLabel.style.cssText =
  'min-width:32px;text-align:center;color:#e5b84b;font-weight:700;font-size:10px;';

const zoomInBtn = document.createElement('button');
zoomInBtn.type = 'button';
zoomInBtn.textContent = '+';
zoomInBtn.style.cssText =
  'width:22px;height:22px;border-radius:5px;border:1px solid #384b63;background:#233042;color:#f1f5f9;font-weight:700;font-size:13px;line-height:1;';

const centerCamBtn = document.createElement('button');
centerCamBtn.id = 'center-cam-btn';
centerCamBtn.type = 'button';
centerCamBtn.textContent = 'Recenter';
centerCamBtn.style.cssText =
  'padding:0 6px;height:22px;border-radius:5px;border:1px solid #38bdf8;background:#0c4a6e;color:#bae6fd;font-weight:700;font-size:9px;line-height:1;';

zoomBar.append(zoomOutBtn, zoomLabel, zoomInBtn, centerCamBtn);

// Explicit Activity Selector
const activityBar = document.createElement('div');
activityBar.style.cssText =
  'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px;background:rgba(15,23,42,0.88);border:1px solid #2c3b4e;border-radius:8px;padding:3px;';

const SELECTABLE_ACTIVITIES = ['Woodcutting', 'Mining', 'Fishing', 'Combat'];
const activityBtns = {};

for (const act of SELECTABLE_ACTIVITIES) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = act === 'Woodcutting' ? 'Chop' : act;
  b.style.cssText =
    'padding:3px 6px;border-radius:5px;border:1px solid #384b63;background:#1b2532;color:#94a3b8;font-weight:700;font-size:10px;';
  b.addEventListener('click', () => {
    state.selectedActivity = act;
    if (state.running) {
      state.running = false;
      state.actionName = null;
      state.gatherProgressMs = 0;
    }
    state.combatAnchorX = null;
    state.combatAnchorY = null;
    updateActivityButtons();
    saveProgress();
    syncHud();
    addChat('Near', `Selected activity: ${act}. Tap Start or tap a target.`);
  });
  activityBtns[act] = b;
  activityBar.appendChild(b);
}

const styleBar = document.createElement('div');
styleBar.style.cssText =
  'display:flex;gap:3px;background:rgba(15,23,42,0.86);border:1px solid #2c3b4e;border-radius:8px;padding:3px;';

const COMBAT_STYLES = ['Melee', 'Range', 'Magic'];
const styleBtns = {};

for (const styleName of COMBAT_STYLES) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = styleName;
  b.style.cssText =
    'padding:3px 6px;border-radius:5px;border:1px solid #384b63;background:#1b2532;color:#94a3b8;font-weight:700;font-size:10px;';
  b.addEventListener('click', () => {
    state.combatStyle = styleName;
    updateCombatStyleButtons();
    updateAbilityButtons();
    saveProgress();
    syncHud();
    addChat('Near', `Combat style switched to ${styleName} (no ammo required).`);
  });
  styleBtns[styleName] = b;
  styleBar.appendChild(b);
}

const abilityBar = document.createElement('div');
abilityBar.style.cssText =
  'display:flex;gap:3px;background:rgba(15,23,42,0.86);border:1px solid #2c3b4e;border-radius:8px;padding:3px;';

const specialBtn = document.createElement('button');
specialBtn.type = 'button';
specialBtn.textContent = 'Special';
specialBtn.style.cssText =
  'padding:3px 6px;border-radius:5px;border:1px solid #eab308;background:#3f2e18;color:#fde047;font-weight:700;font-size:10px;';

const prayerBtn = document.createElement('button');
prayerBtn.type = 'button';
prayerBtn.textContent = 'Pray: OFF';
prayerBtn.style.cssText =
  'padding:3px 6px;border-radius:5px;border:1px solid #384b63;background:#1b2532;color:#94a3b8;font-weight:700;font-size:10px;';

const xpFocusBtn = document.createElement('button');
xpFocusBtn.type = 'button';
xpFocusBtn.textContent = 'XP: Shared';
xpFocusBtn.style.cssText =
  'padding:3px 6px;border-radius:5px;border:1px solid #38bdf8;background:#0c4a6e;color:#bae6fd;font-weight:700;font-size:10px;';

abilityBar.append(specialBtn, prayerBtn, xpFocusBtn);

const quickUseBar = document.createElement('div');
quickUseBar.style.cssText =
  'display:flex;gap:3px;background:rgba(15,23,42,0.86);border:1px solid #2c3b4e;border-radius:8px;padding:3px;';

const quickFoodBtn = document.createElement('button');
quickFoodBtn.type = 'button';
quickFoodBtn.textContent = 'Food (0)';
quickFoodBtn.style.cssText =
  'padding:3px 6px;border-radius:5px;border:1px solid #22c55e;background:#14532d;color:#86efac;font-weight:700;font-size:10px;';

const quickPotBtn = document.createElement('button');
quickPotBtn.type = 'button';
quickPotBtn.textContent = 'Pot (0)';
quickPotBtn.style.cssText =
  'padding:3px 6px;border-radius:5px;border:1px solid #f43f5e;background:#4c0519;color:#fda4af;font-weight:700;font-size:10px;';

quickUseBar.append(quickFoodBtn, quickPotBtn);
rightHudStack.append(zoomBar, activityBar, styleBar, abilityBar, quickUseBar);
worldStage?.appendChild(rightHudStack);

// Set to true for a clean first-time player reset; set to false once you want normal save persistence
const START_FRESH_PLAYER = true;

const SAVE_KEY = 'idlemmo_save_v49';
const PREV_SAVE_KEYS = [
  'idlemmo_save_v48',
  'idlemmo_save_v47',
  'idlemmo_save_v46',
  'idlemmo_save_v45',
  'idlemmo_save_v44',
  'idlemmo_save_v43',
  'idlemmo_save_v42',
  'idlemmo_save_v41',
  'idlemmo_save_v40',
  'idlemmo_fresh_v1',
  'idlemmo_save_v39',
  'idlemmo_save_v38',
  'idlemmo_save_v37',
  'idlemmo_save_v36',
  'idlemmo_save_v35',
  'idlemmo_save_v34',
  'idlemmo_save_v33',
  'idlemmo_save_v32',
  'idlemmo_save_v31',
  'idlemmo_save_v30',
  'idlemmo_save_v29',
  'idlemmo_save_v28',
  'idlemmo_save_v27',
  'idlemmo_save_v26',
  'idlemmo_save_v25',
  'idlemmo_save_v24',
  'idlemmo_save_v23',
  'idlemmo_save_v22',
  'idlemmo_save_v21',
  'idlemmo_save_v20'
];

// VERDANT_FRONTIER_MAP boot & world constants
const WORLD_SIZE = 5400;
const WORLD_BORDER_MIN = 220;
const WORLD_BORDER_MAX = WORLD_SIZE - 220; // 5180
const WORLD_MIN = 360;
const WORLD_MAX = WORLD_SIZE - 360; // 5040
const MAX_CAMERA_PAN = 2800;
const SPAWN_X = 780;
const SPAWN_Y = 4520;
const SPAWN_SAFE_RADIUS = 260;
const MOB_POCKET_SPREAD_RADIUS = 320;
const BRIDGE_CLEARANCE_RADIUS = 95;

const PLAYER_SPEED = 290;
const MIN_ZOOM = 0.18;
const MAX_ZOOM = 1.65;
const ZOOM_STEP = 0.12;
const MAX_OFFLINE_SEC = 4 * 60 * 60;

const DEFAULT_GATHER_SWING_MS = 6500;
const GATHER_RADIUS = 96;
const NEXT_TO_GATHER_DIST = GATHER_RADIUS;
const NEXT_TO_MELEE_DIST = 92;
const NEXT_TO_RANGED_MAGIC_DIST = 260;
const COMBAT_LEASH_RADIUS = 640;
const STAND_NEXT_STOP_DIST = 38;
const NODE_RESPAWN_SEC = 4;
const MOB_RESPAWN_SEC = 3;

const SKILLING_AREA_IDS = new Set();

const VERDANT_FRONTIER_MAP = {
  mapId: 'map_1_verdant_frontier',
  worldSize: WORLD_SIZE,
  outerBorder: { min: WORLD_BORDER_MIN, max: WORLD_BORDER_MAX },
  playableBounds: { min: WORLD_MIN, max: WORLD_MAX },
  spawnHub: {
    id: 't1_spawn_bank',
    x: SPAWN_X,
    y: SPAWN_Y,
    safeRadius: SPAWN_SAFE_RADIUS,
    hasBank: true
  },
  mobPocketSpreadRadius: MOB_POCKET_SPREAD_RADIUS,
  pocketsPerTier: 8,
  mobsPerPocket: 10
};

// Spread across distinct RuneScape-style overworld regions inside the 5400x5400 map
const TIER_SECTORS = [
  { tier: 1, name: 'Tier 1', biome: 'Lumbridge Meadows', reqCombatLv: 1, reqSkillLv: 1, x: 1180, y: 4220, color: '#eab308', patchColor: 'rgba(132, 188, 86, 0.22)' },
  { tier: 2, name: 'Tier 2', biome: 'Al Kharid Dunes', reqCombatLv: 20, reqSkillLv: 15, x: 2580, y: 3120, color: '#eab308', patchColor: 'rgba(218, 166, 78, 0.38)' },
  { tier: 3, name: 'Tier 3', biome: 'Wilderness Crags', reqCombatLv: 45, reqSkillLv: 30, x: 4220, y: 1260, color: '#eab308', patchColor: 'rgba(46, 110, 74, 0.24)' },
  { tier: 4, name: 'T4 Mithril', biome: 'Cobalt Crags', reqCombatLv: 75, reqSkillLv: 45, x: 1180, y: 2680, color: '#3b82f6', patchColor: 'rgba(59, 130, 246, 0.14)' },
  { tier: 5, name: 'T5 Adamant', biome: 'Emerald Badlands', reqCombatLv: 110, reqSkillLv: 65, x: 2740, y: 2740, color: '#10b981', patchColor: 'rgba(16, 185, 129, 0.14)' },
  { tier: 6, name: 'T6 Runic', biome: 'Indigo Grove', reqCombatLv: 145, reqSkillLv: 80, x: 4320, y: 2340, color: '#6366f1', patchColor: 'rgba(99, 102, 241, 0.14)' },
  { tier: 7, name: 'T7 Dragonic', biome: 'Cinder Caldera', reqCombatLv: 185, reqSkillLv: 95, x: 1320, y: 1220, color: '#ef4444', patchColor: 'rgba(239, 68, 68, 0.14)' },
  { tier: 8, name: 'T8 Aetherite', biome: 'Astral Rift', reqCombatLv: 220, reqSkillLv: 105, x: 4220, y: 1180, color: '#d946ef', patchColor: 'rgba(217, 70, 239, 0.15)' }
];

// Skilling camps across Verdant Frontier (Tiers 1–3)
const VERDANT_SKILL_CAMPS = [
  { id: 't1_skill_1', tier: 1, x: 1480, y: 4620 },
  { id: 't1_skill_2', tier: 1, x: 1220, y: 2880 },
  { id: 't1_skill_3', tier: 1, x: 2120, y: 3620 },
  { id: 't1_skill_4', tier: 1, x: 2920, y: 4120 },
  { id: 't1_skill_5', tier: 1, x: 4420, y: 4680 },
  { id: 't2_skill_1', tier: 2, x: 2450, y: 3120 },
  { id: 't3_skill_1', tier: 3, x: 3250, y: 720 },
  { id: 't3_skill_2', tier: 3, x: 2620, y: 1480 },
  { id: 't3_skill_3', tier: 3, x: 4560, y: 2320 }
];

// 12 bridge crossings across Verdant Frontier
const VERDANT_BRIDGE_CROSSINGS = [
  { id: 'bridge_1', x: 1120, y: 4380, angle: 0.42 },
  { id: 'bridge_2', x: 1420, y: 3740, angle: 0.48 },
  { id: 'bridge_3', x: 2450, y: 4320, angle: 0.22 },
  { id: 'bridge_4', x: 3350, y: 4520, angle: 0.1 },
  { id: 'bridge_5', x: 880, y: 2820, angle: -0.05 },
  { id: 'bridge_6', x: 1080, y: 1680, angle: 0.7 },
  { id: 'bridge_7', x: 2120, y: 960, angle: 0.55 },
  { id: 'bridge_8', x: 2920, y: 2380, angle: 0.25 },
  { id: 'bridge_9', x: 2980, y: 3180, angle: 0.22 },
  { id: 'bridge_10', x: 3880, y: 980, angle: 0.2 },
  { id: 'bridge_11', x: 4450, y: 1640, angle: -0.35 },
  { id: 'bridge_12', x: 4420, y: 2980, angle: 0.34 }
];

// Sampled river path points for shoreline & water rendering
const VERDANT_RIVER_POINTS_PRIMARY = [
  { x: 420, y: 1280 },
  { x: 1120, y: 1580 },
  { x: 1720, y: 1960 },
  { x: 2060, y: 2450 },
  { x: 2120, y: 2940 },
  { x: 2160, y: 3560 },
  { x: 2440, y: 4160 },
  { x: 2740, y: 5040 }
];

const VERDANT_RIVER_POINTS_SECONDARY = [
  { x: 2980, y: 420 },
  { x: 3180, y: 1280 },
  { x: 3420, y: 2180 },
  { x: 3420, y: 3160 },
  { x: 3480, y: 3940 },
  { x: 3980, y: 4480 },
  { x: 4980, y: 4760 }
];

// 8 mob pockets per tier across Verdant Frontier (24 pockets total, 10 mobs per pocket)
const VERDANT_MOB_PACK_CENTERS = {
  1: [
    { id: 't1_mob_1', x: 820, y: 3880 },
    { id: 't1_mob_2', x: 720, y: 3100 },
    { id: 't1_mob_3', x: 1420, y: 3320 },
    { id: 't1_mob_4', x: 2360, y: 4560 },
    { id: 't1_mob_5', x: 1580, y: 1520 },
    { id: 't1_mob_6', x: 1020, y: 980 },
    { id: 't1_mob_7', x: 960, y: 2150 },
    { id: 't1_mob_8', x: 4520, y: 3820 }
  ],
  2: [
    { id: 't2_mob_1', x: 2220, y: 2280 },
    { id: 't2_mob_2', x: 1920, y: 2880 },
    { id: 't2_mob_3', x: 3350, y: 2980 },
    { id: 't2_mob_4', x: 3320, y: 3620 },
    { id: 't2_mob_5', x: 2650, y: 2020 },
    { id: 't2_mob_6', x: 3180, y: 2350 },
    { id: 't2_mob_7', x: 2150, y: 3350 },
    { id: 't2_mob_8', x: 2850, y: 3780 }
  ],
  3: [
    { id: 't3_mob_1', x: 4480, y: 1120 },
    { id: 't3_mob_2', x: 3920, y: 2080 },
    { id: 't3_mob_3', x: 3150, y: 1150 },
    { id: 't3_mob_4', x: 2520, y: 980 },
    { id: 't3_mob_5', x: 3980, y: 780 },
    { id: 't3_mob_6', x: 4650, y: 1750 },
    { id: 't3_mob_7', x: 4280, y: 2750 },
    { id: 't3_mob_8', x: 3520, y: 1620 }
  ]
};

const TIER_GROUP_OFFSETS = {
  tree: { dx: -75, dy: -45, radius: 130 },
  rock: { dx: 75, dy: -45, radius: 130 },
  fish: { dx: 0, dy: 65, radius: 130 },
  mob: { dx: 0, dy: 0, radius: 160 }
};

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

const TIER_COLORS = [
  '#d97706',
  '#94a3b8',
  '#cbd5e1',
  '#3b82f6',
  '#10b981',
  '#6366f1',
  '#ef4444',
  '#d946ef'
];

// ==========================================
// 1. PROCEDURAL GROUND & 2.5D PROP RENDERER
// ==========================================

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a seamless 256x256 grass tile pattern with subtle tonal patches,
 * blades, and small ground pebbles.
 */
function createGrassPattern(ctx, seed = 104729) {
  const size = 256;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const g = tile.getContext('2d');
  const rng = mulberry32(seed);

  // Base meadow tone
  g.fillStyle = '#7cb342';
  g.fillRect(0, 0, size, size);

  // Soft tonal meadow patches (wrapped across edges for seamless tiling)
  const patches = [
    { color: 'rgba(104, 159, 56, 0.32)', r: 44 },
    { color: 'rgba(156, 204, 101, 0.24)', r: 36 },
    { color: 'rgba(85, 139, 47, 0.22)', r: 28 }
  ];

  for (let i = 0; i < 28; i++) {
    const p = patches[i % patches.length];
    const cx = rng() * size;
    const cy = rng() * size;
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const x = cx + ox;
        const y = cy + oy;
        if (x + p.r < 0 || x - p.r > size || y + p.r < 0 || y - p.r > size) continue;
        const grad = g.createRadialGradient(x, y, 2, x, y, p.r);
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, 'rgba(124, 179, 66, 0)');
        g.fillStyle = grad;
        g.beginPath();
        g.arc(x, y, p.r, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  // Grass tufts & tiny pebbles
  for (let i = 0; i < 190; i++) {
    const x = rng() * size;
    const y = rng() * size;
    if (rng() < 0.78) {
      g.strokeStyle = rng() < 0.5 ? '#558b2f' : '#8bc34a';
      g.lineWidth = 1.25;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 2.5, y - 5);
      g.moveTo(x, y);
      g.lineTo(x + 2.5, y - 4.5);
      g.stroke();
    } else {
      g.fillStyle = 'rgba(120, 110, 90, 0.45)';
      g.beginPath();
      g.ellipse(x, y, 2.2, 1.3, rng() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  }

  return ctx.createPattern(tile, 'repeat');
}

let cachedGrassPattern = null;
function getProceduralGrassPattern(ctx) {
  if (!cachedGrassPattern) {
    cachedGrassPattern = createGrassPattern(ctx, 104729);
  }
  return cachedGrassPattern;
}

/**
 * Draws riverbank shoreline rim, bank lip, and subtle water highlights along river path points.
 * riverPoints: array of { x, y } in world coordinates.
 */
function drawRiverbankShoreline(ctx, riverPoints, riverWidth = 120) {
  if (!riverPoints || riverPoints.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const traceRiver = () => {
    ctx.beginPath();
    ctx.moveTo(riverPoints[0].x, riverPoints[0].y);
    for (let i = 1; i < riverPoints.length; i++) {
      ctx.lineTo(riverPoints[i].x, riverPoints[i].y);
    }
  };

  // Sandy/muddy bank lip outside water
  traceRiver();
  ctx.strokeStyle = '#b89f6d';
  ctx.lineWidth = riverWidth + 22;
  ctx.stroke();

  // Deep shoreline transition
  traceRiver();
  ctx.strokeStyle = '#8d774c';
  ctx.lineWidth = riverWidth + 8;
  ctx.stroke();

  // Main river water body
  traceRiver();
  ctx.strokeStyle = '#1e88e5';
  ctx.lineWidth = riverWidth;
  ctx.stroke();

  // Inner shallow water & shoreline highlight
  traceRiver();
  ctx.strokeStyle = 'rgba(129, 212, 250, 0.35)';
  ctx.lineWidth = Math.max(12, riverWidth - 28);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a 2.5D multi-layered scenery tree: contact shadow, trunk, shaded lower canopy,
 * and sunlit upper crown with subtle rim highlight.
 */
function drawSceneryTree25D(ctx, x, y, scale = 1, variant = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 1. Ground contact shadow (offset slightly right/down for 2.5D sun angle)
  ctx.fillStyle = 'rgba(20, 35, 15, 0.30)';
  ctx.beginPath();
  ctx.ellipse(6, 5, 22, 10, 0.12, 0, Math.PI * 2);
  ctx.fill();

  // 2. Trunk
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(-4.5, -14, 9, 16);
  ctx.fillStyle = '#795548';
  ctx.fillRect(-4.5, -14, 3.5, 16);

  // 3. Lower shaded canopy layer
  const lowerFill = variant % 2 === 0 ? '#2e7d32' : '#256d29';
  ctx.fillStyle = lowerFill;
  ctx.beginPath();
  ctx.arc(0, -24, 17, 0, Math.PI * 2);
  ctx.arc(-10, -20, 12, 0, Math.PI * 2);
  ctx.arc(10, -20, 12, 0, Math.PI * 2);
  ctx.fill();

  // 4. Mid/upper sunlit canopy layer
  const upperFill = variant % 2 === 0 ? '#43a047' : '#388e3c';
  ctx.fillStyle = upperFill;
  ctx.beginPath();
  ctx.arc(-2, -30, 14, 0, Math.PI * 2);
  ctx.arc(7, -27, 10.5, 0, Math.PI * 2);
  ctx.fill();

  // 5. Top-left highlight cluster
  ctx.fillStyle = 'rgba(165, 214, 167, 0.45)';
  ctx.beginPath();
  ctx.arc(-5, -34, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws a stone perimeter wall with caps, mortar joints, and a gate gap
 * around the Player Spawn & Bank courtyard.
 */
function drawSpawnStoneEnclosure(ctx, rect, gateSide = 'right') {
  const { x, y, w, h } = rect;
  const wallThick = 14;
  const gateSpan = 56;
  ctx.save();

  ctx.fillStyle = 'rgba(188, 170, 130, 0.24)';
  ctx.fillRect(x, y, w, h);

  const drawWallSegment = (x1, y1, x2, y2) => {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.lineWidth = wallThick + 4;
    ctx.lineCap = 'square';
    ctx.beginPath();
    ctx.moveTo(x1 + 2, y1 + 3);
    ctx.lineTo(x2 + 2, y2 + 3);
    ctx.stroke();

    ctx.strokeStyle = '#787c82';
    ctx.lineWidth = wallThick;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = '#a3a8b0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x1, y1 - 3);
    ctx.lineTo(x2, y2 - 3);
    ctx.stroke();

    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.floor(len / 22));
    ctx.strokeStyle = '#4b4e54';
    ctx.lineWidth = 1.5;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = x1 + dx * t;
      const py = y1 + dy * t;
      ctx.beginPath();
      ctx.moveTo(px - 3, py - 4);
      ctx.lineTo(px + 3, py + 4);
      ctx.stroke();
    }
  };

  drawWallSegment(x, y, x + w, y);
  drawWallSegment(x, y, x, y + h);

  if (gateSide === 'bottom') {
    const mid = x + w * 0.5;
    drawWallSegment(x, y + h, mid - gateSpan * 0.5, y + h);
    drawWallSegment(mid + gateSpan * 0.5, y + h, x + w, y + h);
  } else {
    drawWallSegment(x, y + h, x + w, y + h);
  }

  if (gateSide === 'right') {
    const mid = y + h * 0.5;
    drawWallSegment(x + w, y, x + w, mid - gateSpan * 0.5);
    drawWallSegment(x + w, mid + gateSpan * 0.5, x + w, y + h);
  } else {
    drawWallSegment(x + w, y, x + w, y + h);
  }

  const corners = [
    [x, y],
    [x + w, y],
    [x, y + h],
    [x + w, y + h]
  ];
  for (const [cx, cy] of corners) {
    ctx.fillStyle = '#5c6066';
    ctx.fillRect(cx - 10, cy - 10, 20, 20);
    ctx.strokeStyle = '#b8bec7';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 9, cy - 9, 18, 18);
  }

  ctx.restore();
}

/**
 * Draws a wooden plank bridge spanning from p1 -> p2 with deck width.
 */
function drawWoodenBridge(ctx, p1, p2, width = 44) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy);
  if (len < 4) return;
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(p1.x, p1.y);
  ctx.rotate(angle);

  ctx.fillStyle = 'rgba(10, 25, 45, 0.35)';
  ctx.fillRect(0, -width * 0.5 + 4, len, width);

  ctx.fillStyle = '#4e342e';
  ctx.fillRect(0, -width * 0.5 - 2, len, 5);
  ctx.fillRect(0, width * 0.5 - 3, len, 5);

  const plankStep = 9;
  const plankCount = Math.floor(len / plankStep);
  for (let i = 0; i < plankCount; i++) {
    const px = i * plankStep + 1;
    const pw = Math.min(plankStep - 2, len - px);
    ctx.fillStyle = i % 2 === 0 ? '#8d6e63' : '#795548';
    ctx.fillRect(px, -width * 0.5 + 2, pw, width - 4);

    ctx.fillStyle = 'rgba(215, 204, 200, 0.25)';
    ctx.fillRect(px, -width * 0.5 + 2, pw, 2);
  }

  const posts = [4, len - 6];
  for (const postX of posts) {
    for (const sideY of [-width * 0.5, width * 0.5]) {
      ctx.fillStyle = '#3e2723';
      ctx.fillRect(postX - 3, sideY - 3, 6, 6);
      ctx.fillStyle = '#a1887f';
      ctx.fillRect(postX - 2, sideY - 4, 3, 3);
    }
  }

  ctx.restore();
}

const UNTRADEABLE_ITEMS = new Set(['Starter Ration']);
const DISAPPEAR_ON_DROP_ITEMS = new Set(['Starter Ration']);

function xpRequiredForLevel(lv) {
  return Math.round(lv * lv * 65 + lv * 140);
}

const TOWN_LANDMARKS = [
  { id: 'town_bank', name: 'Bank Stash', sub: 'Vault & Presets', x: SPAWN_X - 95, y: SPAWN_Y - 75, color: '#e5b84b', roof: '#78350f' },
  { id: 'town_slayer', name: 'Slayer Master', sub: 'Pick Contracts', x: SPAWN_X + 95, y: SPAWN_Y - 75, color: '#f87171', roof: '#7f1d1d' },
  { id: 'town_forge', name: 'Forge & Hearth', sub: 'Smelt, Craft & Cook', x: SPAWN_X, y: SPAWN_Y + 85, color: '#38bdf8', roof: '#1e3a8a' }
];

const MARKET_ITEMS = [
  { item: 'Upgrade Shard', price: 35, bg: '#312e81', fg: '#c4b5fd', isMat: false },
  { item: 'Rune Essence', price: 12, bg: '#0c4a6e', fg: '#7dd3fc', isMat: true },
  { item: 'Pine Logs', price: 10, bg: '#14532d', fg: '#86efac', isMat: true },
  { item: 'Oak Logs', price: 15, bg: '#e5b84b', fg: '#111827', isMat: true },
  { item: 'Willow Logs', price: 22, bg: '#38b26f', fg: '#071926', isMat: true },
  { item: 'Mithril Logs', price: 32, bg: '#1e3a8a', fg: '#93c5fd', isMat: true },
  { item: 'Yew Logs', price: 42, bg: '#78350f', fg: '#fde68a', isMat: true },
  { item: 'Runic Logs', price: 58, bg: '#312e81', fg: '#a5b4fc', isMat: true },
  { item: 'Dragonic Logs', price: 78, bg: '#7f1d1d', fg: '#fca5a5', isMat: true },
  { item: 'Ancient Logs', price: 105, bg: '#4c1d95', fg: '#f0abfc', isMat: true },
  { item: 'Creek Trout', price: 14, bg: '#22d3ee', fg: '#071926', isMat: true },
  { item: 'Lake Bass', price: 22, bg: '#38bdf8', fg: '#071926', isMat: true },
  { item: 'Steel Pike', price: 30, bg: '#334155', fg: '#f8fafc', isMat: true },
  { item: 'Mithril Ray', price: 42, bg: '#1d4ed8', fg: '#dbeafe', isMat: true },
  { item: 'Adamant Snapper', price: 56, bg: '#047857', fg: '#d1fae5', isMat: true },
  { item: 'Abyssal Eel', price: 74, bg: '#1e1b4b', fg: '#a5b4fc', isMat: true },
  { item: 'Dragonfin Tuna', price: 96, bg: '#7f1d1d', fg: '#fca5a5', isMat: true },
  { item: 'Aetherite Leviathan', price: 125, bg: '#4c1d95', fg: '#f5d0fe', isMat: true },
  { item: 'Copper Ore', price: 18, bg: '#d97706', fg: '#ffffff', isMat: true },
  { item: 'Iron Ore', price: 28, bg: '#94a3b8', fg: '#0f172a', isMat: true },
  { item: 'Steel Ore', price: 38, bg: '#475569', fg: '#f8fafc', isMat: true },
  { item: 'Mithril Ore', price: 52, bg: '#1d4ed8', fg: '#dbeafe', isMat: true },
  { item: 'Adamant Ore', price: 72, bg: '#047857', fg: '#d1fae5', isMat: true },
  { item: 'Runic Ore', price: 94, bg: '#312e81', fg: '#c4b5fd', isMat: true },
  { item: 'Dragonic Ore', price: 120, bg: '#7f1d1d', fg: '#fca5a5', isMat: true },
  { item: 'Aetherite Ore', price: 155, bg: '#6d28d9', fg: '#f5d0fe', isMat: true },
  { item: 'Wyvern Scale', price: 85, bg: '#991b1b', fg: '#fecaca', isMat: false },
  { item: 'Astral Shard', price: 125, bg: '#581c87', fg: '#f5d0fe', isMat: false },
  { item: 'Titan Core', price: 95, bg: '#e879f9', fg: '#0f172a', isMat: false },
  { item: 'Iron Blade', price: 45, bg: '#334155', fg: '#e2e8f0', isMat: false },
  { item: 'Steel Plate', price: 70, bg: '#1e293b', fg: '#cbd5e1', isMat: false },
  { item: 'Iron Pickaxe', price: 40, bg: '#334155', fg: '#e2e8f0', isMat: false },
  { item: 'Iron Hatchet', price: 40, bg: '#334155', fg: '#e2e8f0', isMat: false },
  { item: 'Mithril Blade', price: 120, bg: '#1e3a8a', fg: '#60a5fa', isMat: false },
  { item: 'Mithril Pickaxe', price: 110, bg: '#1e3a8a', fg: '#60a5fa', isMat: false },
  { item: 'Mithril Hatchet', price: 110, bg: '#1e3a8a', fg: '#60a5fa', isMat: false },
  { item: 'Adamant Plate', price: 185, bg: '#065f46', fg: '#34d399', isMat: false },
  { item: 'Runic Blade', price: 290, bg: '#312e81', fg: '#a5b4fc', isMat: false },
  { item: 'Runic Pickaxe', price: 260, bg: '#312e81', fg: '#a5b4fc', isMat: false },
  { item: 'Runic Hatchet', price: 260, bg: '#312e81', fg: '#a5b4fc', isMat: false },
  { item: 'Dragonic Plate', price: 450, bg: '#7f1d1d', fg: '#fca5a5', isMat: false },
  { item: 'Dragonic Blade', price: 480, bg: '#7f1d1d', fg: '#f87171', isMat: false },
  { item: 'Aetherite Blade', price: 750, bg: '#4c1d95', fg: '#f0abfc', isMat: false },
  { item: 'Aetherite Pickaxe', price: 680, bg: '#4c1d95', fg: '#f0abfc', isMat: false },
  { item: 'Aetherite Hatchet', price: 680, bg: '#4c1d95', fg: '#f0abfc', isMat: false }
];

const ITEM_ICONS = {
  'Starter Ration': { glyph: '🍖', bg: '#14532d', fg: '#86efac', cat: 'Consumables' },
  'Upgrade Shard': { glyph: '❖', bg: '#312e81', fg: '#c4b5fd', cat: 'Materials' },
  'Rune Essence': { glyph: '✦', bg: '#0c4a6e', fg: '#7dd3fc', cat: 'Materials' },
  'Copper Ore': { glyph: '◆', bg: '#78350f', fg: '#fbbf24', cat: 'Materials' },
  'Iron Ore': { glyph: '◆', bg: '#334155', fg: '#e2e8f0', cat: 'Materials' },
  'Steel Ore': { glyph: '◆', bg: '#1e293b', fg: '#cbd5e1', cat: 'Materials' },
  'Mithril Ore': { glyph: '◆', bg: '#1e3a8a', fg: '#60a5fa', cat: 'Materials' },
  'Adamant Ore': { glyph: '◆', bg: '#065f46', fg: '#34d399', cat: 'Materials' },
  'Runic Ore': { glyph: '◆', bg: '#312e81', fg: '#a5b4fc', cat: 'Materials' },
  'Dragonic Ore': { glyph: '◆', bg: '#7f1d1d', fg: '#fca5a5', cat: 'Materials' },
  'Aetherite Ore': { glyph: '◆', bg: '#4c1d95', fg: '#e879f9', cat: 'Materials' },
  'Pine Logs': { glyph: '🪵', bg: '#14532d', fg: '#86efac', cat: 'Materials' },
  'Oak Logs': { glyph: '🪵', bg: '#3f2e18', fg: '#fcd34d', cat: 'Materials' },
  'Willow Logs': { glyph: '🪵', bg: '#365314', fg: '#bef264', cat: 'Materials' },
  'Mithril Logs': { glyph: '🪵', bg: '#1e3a8a', fg: '#93c5fd', cat: 'Materials' },
  'Yew Logs': { glyph: '🪵', bg: '#78350f', fg: '#fde68a', cat: 'Materials' },
  'Runic Logs': { glyph: '🪵', bg: '#312e81', fg: '#a5b4fc', cat: 'Materials' },
  'Dragonic Logs': { glyph: '🪵', bg: '#7f1d1d', fg: '#fca5a5', cat: 'Materials' },
  'Ancient Logs': { glyph: '🪵', bg: '#4c1d95', fg: '#f0abfc', cat: 'Materials' },
  'Creek Trout': { glyph: '🐟', bg: '#164e63', fg: '#67e8f9', cat: 'Materials' },
  'Lake Bass': { glyph: '🐟', bg: '#1e3a8a', fg: '#93c5fd', cat: 'Materials' },
  'Steel Pike': { glyph: '🐟', bg: '#334155', fg: '#f8fafc', cat: 'Materials' },
  'Mithril Ray': { glyph: '🐟', bg: '#1d4ed8', fg: '#dbeafe', cat: 'Materials' },
  'Adamant Snapper': { glyph: '🐟', bg: '#047857', fg: '#d1fae5', cat: 'Materials' },
  'Abyssal Eel': { glyph: '🐟', bg: '#312e81', fg: '#c4b5fd', cat: 'Materials' },
  'Dragonfin Tuna': { glyph: '🐟', bg: '#7f1d1d', fg: '#fca5a5', cat: 'Materials' },
  'Aetherite Leviathan': { glyph: '🐟', bg: '#4c1d95', fg: '#f5d0fe', cat: 'Materials' },
  'Grilled Trout': { glyph: '🍖', bg: '#14532d', fg: '#4ade80', cat: 'Consumables' },
  'Trail Stew': { glyph: '🍲', bg: '#7c2d12', fg: '#fdba74', cat: 'Consumables' },
  'Wyvern Roast': { glyph: '🍗', bg: '#7f1d1d', fg: '#fca5a5', cat: 'Consumables' },
  'Accuracy Draught': { glyph: '🧪', bg: '#7f1d1d', fg: '#fda4af', cat: 'Consumables' },
  'Haste Tonic': { glyph: '⚗', bg: '#0f766e', fg: '#5eead4', cat: 'Consumables' },
  'Copper Bar': { glyph: '▬', bg: '#78350f', fg: '#f59e0b', cat: 'Materials' },
  'Iron Bar': { glyph: '▬', bg: '#334155', fg: '#cbd5e1', cat: 'Materials' },
  'Steel Bar': { glyph: '▬', bg: '#1e293b', fg: '#94a3b8', cat: 'Materials' },
  'Mithril Bar': { glyph: '▬', bg: '#1e3a8a', fg: '#60a5fa', cat: 'Materials' },
  'Adamant Bar': { glyph: '▬', bg: '#065f46', fg: '#34d399', cat: 'Materials' },
  'Runic Bar': { glyph: '▬', bg: '#312e81', fg: '#a5b4fc', cat: 'Materials' },
  'Dragonic Bar': { glyph: '▬', bg: '#7f1d1d', fg: '#f87171', cat: 'Materials' },
  'Aetherite Bar': { glyph: '▬', bg: '#4c1d95', fg: '#e879f9', cat: 'Materials' },
  'Copper Blade': { glyph: '⚔', bg: '#78350f', fg: '#fbbf24', cat: 'Gear' },
  'Copper Shortbow': { glyph: '🏹', bg: '#78350f', fg: '#fbbf24', cat: 'Gear' },
  'Copper Staff': { glyph: '🔮', bg: '#78350f', fg: '#fbbf24', cat: 'Gear' },
  'Iron Blade': { glyph: '⚔', bg: '#334155', fg: '#e2e8f0', cat: 'Gear' },
  'Oak Shortbow': { glyph: '🏹', bg: '#3f2e18', fg: '#fbbf24', cat: 'Gear' },
  'Willow Longbow': { glyph: '🏹', bg: '#365314', fg: '#a3e635', cat: 'Gear' },
  'Mithril Blade': { glyph: '⚔', bg: '#1e3a8a', fg: '#60a5fa', cat: 'Gear' },
  'Runic Blade': { glyph: '⚔', bg: '#312e81', fg: '#a5b4fc', cat: 'Gear' },
  'Magic Bow': { glyph: '🏹', bg: '#1e1b4b', fg: '#818cf8', cat: 'Gear' },
  'Astral Staff': { glyph: '🔮', bg: '#4c1d95', fg: '#f5d0fe', cat: 'Gear' },
  'Dragonic Blade': { glyph: '⚔', bg: '#7f1d1d', fg: '#f87171', cat: 'Gear' },
  'Aetherite Blade': { glyph: '⚔', bg: '#4c1d95', fg: '#f0abfc', cat: 'Gear' },
  'Aetherite Bow': { glyph: '🏹', bg: '#4c1d95', fg: '#f0abfc', cat: 'Gear' },
  'Copper Plate': { glyph: '🛡', bg: '#78350f', fg: '#fbbf24', cat: 'Gear' },
  'Steel Plate': { glyph: '🛡', bg: '#334155', fg: '#f8fafc', cat: 'Gear' },
  'Ranger Brigandine': { glyph: '🎯', bg: '#14532d', fg: '#86efac', cat: 'Gear' },
  'Adamant Plate': { glyph: '🛡', bg: '#065f46', fg: '#34d399', cat: 'Gear' },
  'Mystic Robes': { glyph: '✨', bg: '#312e81', fg: '#c4b5fd', cat: 'Gear' },
  'Dragonic Plate': { glyph: '🛡', bg: '#7f1d1d', fg: '#fca5a5', cat: 'Gear' },
  'Aetherite Regalia': { glyph: '👑', bg: '#581c87', fg: '#f5d0fe', cat: 'Gear' },
  'Copper Buckler': { glyph: '🔰', bg: '#78350f', fg: '#fbbf24', cat: 'Gear' },
  'Runic Focus': { glyph: '🔮', bg: '#312e81', fg: '#c4b5fd', cat: 'Gear' },
  'Titan Core': { glyph: '💠', bg: '#7f1d1d', fg: '#fca5a5', cat: 'Gear' },
  'Copper Band': { glyph: '💍', bg: '#78350f', fg: '#fbbf24', cat: 'Gear' },
  'Essence Ring': { glyph: '💍', bg: '#0f766e', fg: '#5eead4', cat: 'Gear' },
  'Aetherite Signet': { glyph: '💍', bg: '#581c87', fg: '#f0abfc', cat: 'Gear' },
  'Copper Pickaxe': { glyph: '⛏', bg: '#78350f', fg: '#fbbf24', cat: 'Gear' },
  'Iron Pickaxe': { glyph: '⛏', bg: '#334155', fg: '#e2e8f0', cat: 'Gear' },
  'Mithril Pickaxe': { glyph: '⛏', bg: '#1e3a8a', fg: '#60a5fa', cat: 'Gear' },
  'Runic Pickaxe': { glyph: '⛏', bg: '#312e81', fg: '#a5b4fc', cat: 'Gear' },
  'Aetherite Pickaxe': { glyph: '⛏', bg: '#4c1d95', fg: '#f0abfc', cat: 'Gear' },
  'Copper Hatchet': { glyph: '🪓', bg: '#78350f', fg: '#fbbf24', cat: 'Gear' },
  'Iron Hatchet': { glyph: '🪓', bg: '#334155', fg: '#e2e8f0', cat: 'Gear' },
  'Mithril Hatchet': { glyph: '🪓', bg: '#1e3a8a', fg: '#60a5fa', cat: 'Gear' },
  'Runic Hatchet': { glyph: '🪓', bg: '#312e81', fg: '#a5b4fc', cat: 'Gear' },
  'Aetherite Hatchet': { glyph: '🪓', bg: '#4c1d95', fg: '#f0abfc', cat: 'Gear' },
  'Wyvern Scale': { glyph: '🐉', bg: '#7f1d1d', fg: '#fca5a5', cat: 'Materials' },
  'Astral Shard': { glyph: '✧', bg: '#4c1d95', fg: '#f5d0fe', cat: 'Materials' }
};

const FOOD_HEAL_VALUES = {
  'Starter Ration': 14,
  'Grilled Trout': 18,
  'Trail Stew': 42,
  'Wyvern Roast': 95
};

const EQUIPPABLE_ITEMS = {
  'Copper Blade': { slot: 'weaponTier', tier: 1, style: 'Melee', reqSkill: 'Attack', reqLv: 1 },
  'Copper Shortbow': { slot: 'weaponTier', tier: 1, style: 'Range', reqSkill: 'Range', reqLv: 1 },
  'Copper Staff': { slot: 'weaponTier', tier: 1, style: 'Magic', reqSkill: 'Magic', reqLv: 1 },
  'Iron Blade': { slot: 'weaponTier', tier: 2, style: 'Melee', reqSkill: 'Attack', reqLv: 15 },
  'Oak Shortbow': { slot: 'weaponTier', tier: 2, style: 'Range', reqSkill: 'Range', reqLv: 15 },
  'Willow Longbow': { slot: 'weaponTier', tier: 3, style: 'Range', reqSkill: 'Range', reqLv: 30 },
  'Mithril Blade': { slot: 'weaponTier', tier: 4, style: 'Melee', reqSkill: 'Attack', reqLv: 45 },
  'Runic Blade': { slot: 'weaponTier', tier: 6, style: 'Melee', reqSkill: 'Attack', reqLv: 75 },
  'Magic Bow': { slot: 'weaponTier', tier: 6, style: 'Range', reqSkill: 'Range', reqLv: 75 },
  'Astral Staff': { slot: 'weaponTier', tier: 7, style: 'Magic', reqSkill: 'Magic', reqLv: 90 },
  'Dragonic Blade': { slot: 'weaponTier', tier: 7, style: 'Melee', reqSkill: 'Attack', reqLv: 90 },
  'Aetherite Blade': { slot: 'weaponTier', tier: 8, style: 'Melee', reqSkill: 'Attack', reqLv: 105 },
  'Aetherite Bow': { slot: 'weaponTier', tier: 8, style: 'Range', reqSkill: 'Range', reqLv: 105 },

  'Copper Plate': { slot: 'armorTier', tier: 1, style: 'All', reqSkill: 'Defense', reqLv: 1 },
  'Steel Plate': { slot: 'armorTier', tier: 3, style: 'Melee', reqSkill: 'Defense', reqLv: 30 },
  'Ranger Brigandine': { slot: 'armorTier', tier: 4, style: 'Range', reqSkill: 'Defense', reqLv: 45 },
  'Adamant Plate': { slot: 'armorTier', tier: 5, style: 'Melee', reqSkill: 'Defense', reqLv: 60 },
  'Mystic Robes': { slot: 'armorTier', tier: 5, style: 'Magic', reqSkill: 'Defense', reqLv: 60 },
  'Dragonic Plate': { slot: 'armorTier', tier: 7, style: 'Melee', reqSkill: 'Defense', reqLv: 90 },
  'Aetherite Regalia': { slot: 'armorTier', tier: 8, style: 'All', reqSkill: 'Defense', reqLv: 105 },

  'Copper Buckler': { slot: 'offhandTier', tier: 1, style: 'All', reqSkill: 'Defense', reqLv: 1 },
  'Runic Focus': { slot: 'offhandTier', tier: 3, style: 'Magic', reqSkill: 'Magic', reqLv: 30 },
  'Titan Core': { slot: 'offhandTier', tier: 6, style: 'All', reqSkill: 'Defense', reqLv: 75 },

  'Copper Band': { slot: 'ringTier', tier: 1, style: 'All', reqSkill: 'Crafting', reqLv: 1 },
  'Essence Ring': { slot: 'ringTier', tier: 3, style: 'All', reqSkill: 'Crafting', reqLv: 25 },
  'Aetherite Signet': { slot: 'ringTier', tier: 8, style: 'All', reqSkill: 'Crafting', reqLv: 95 },

  'Copper Pickaxe': { slot: 'pickaxeTier', tier: 1, reqSkill: 'Mining', reqLv: 1 },
  'Iron Pickaxe': { slot: 'pickaxeTier', tier: 2, reqSkill: 'Mining', reqLv: 15 },
  'Mithril Pickaxe': { slot: 'pickaxeTier', tier: 4, reqSkill: 'Mining', reqLv: 45 },
  'Runic Pickaxe': { slot: 'pickaxeTier', tier: 6, reqSkill: 'Mining', reqLv: 75 },
  'Aetherite Pickaxe': { slot: 'pickaxeTier', tier: 8, reqSkill: 'Mining', reqLv: 105 },

  'Copper Hatchet': { slot: 'hatchetTier', tier: 1, reqSkill: 'Woodcutting', reqLv: 1 },
  'Iron Hatchet': { slot: 'hatchetTier', tier: 2, reqSkill: 'Woodcutting', reqLv: 15 },
  'Mithril Hatchet': { slot: 'hatchetTier', tier: 4, reqSkill: 'Woodcutting', reqLv: 45 },
  'Runic Hatchet': { slot: 'hatchetTier', tier: 6, reqSkill: 'Woodcutting', reqLv: 75 },
  'Aetherite Hatchet': { slot: 'hatchetTier', tier: 8, reqSkill: 'Woodcutting', reqLv: 105 }
};

const PRODUCTION_RECIPES = [
  {
    id: 'smelt_copper',
    skill: 'Smithing',
    title: 'Smelt Copper Bar (T1)',
    outItem: 'Copper Bar',
    outQty: 1,
    xp: 28,
    costText: '2 Copper Ore',
    reqs: [['Copper Ore', 2]],
    canCraft: (bag, count = 1) => (bag['Copper Ore'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Copper Ore'] -= 2 * count;
    }
  },
  {
    id: 'smelt_iron',
    skill: 'Smithing',
    title: 'Smelt Iron Bar (T2)',
    outItem: 'Iron Bar',
    outQty: 1,
    xp: 44,
    costText: '2 Iron Ore',
    reqs: [['Iron Ore', 2]],
    canCraft: (bag, count = 1) => (bag['Iron Ore'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Iron Ore'] -= 2 * count;
    }
  },
  {
    id: 'smelt_steel',
    skill: 'Smithing',
    title: 'Smelt Steel Bar (T3)',
    outItem: 'Steel Bar',
    outQty: 1,
    xp: 68,
    costText: '2 Steel Ore + 1 Rune Essence',
    reqs: [['Steel Ore', 2], ['Rune Essence', 1]],
    canCraft: (bag, count = 1) =>
      (bag['Steel Ore'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 1 * count,
    consume: (bag, count = 1) => {
      bag['Steel Ore'] -= 2 * count;
      bag['Rune Essence'] -= 1 * count;
    }
  },
  {
    id: 'smelt_mithril',
    skill: 'Smithing',
    title: 'Smelt Mithril Bar (T4)',
    outItem: 'Mithril Bar',
    outQty: 1,
    xp: 95,
    costText: '2 Mithril Ore + 2 Rune Essence',
    reqs: [['Mithril Ore', 2], ['Rune Essence', 2]],
    canCraft: (bag, count = 1) =>
      (bag['Mithril Ore'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Mithril Ore'] -= 2 * count;
      bag['Rune Essence'] -= 2 * count;
    }
  },
  {
    id: 'smelt_adamant',
    skill: 'Smithing',
    title: 'Smelt Adamant Bar (T5)',
    outItem: 'Adamant Bar',
    outQty: 1,
    xp: 130,
    costText: '2 Adamant Ore + 3 Rune Essence',
    reqs: [['Adamant Ore', 2], ['Rune Essence', 3]],
    canCraft: (bag, count = 1) =>
      (bag['Adamant Ore'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 3 * count,
    consume: (bag, count = 1) => {
      bag['Adamant Ore'] -= 2 * count;
      bag['Rune Essence'] -= 3 * count;
    }
  },
  {
    id: 'smelt_runic',
    skill: 'Smithing',
    title: 'Smelt Runic Bar (T6)',
    outItem: 'Runic Bar',
    outQty: 1,
    xp: 175,
    costText: '2 Runic Ore + 4 Rune Essence',
    reqs: [['Runic Ore', 2], ['Rune Essence', 4]],
    canCraft: (bag, count = 1) =>
      (bag['Runic Ore'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 4 * count,
    consume: (bag, count = 1) => {
      bag['Runic Ore'] -= 2 * count;
      bag['Rune Essence'] -= 4 * count;
    }
  },
  {
    id: 'smelt_dragonic',
    skill: 'Smithing',
    title: 'Smelt Dragonic Bar (T7)',
    outItem: 'Dragonic Bar',
    outQty: 1,
    xp: 230,
    costText: '2 Dragonic Ore + 5 Rune Essence',
    reqs: [['Dragonic Ore', 2], ['Rune Essence', 5]],
    canCraft: (bag, count = 1) =>
      (bag['Dragonic Ore'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 5 * count,
    consume: (bag, count = 1) => {
      bag['Dragonic Ore'] -= 2 * count;
      bag['Rune Essence'] -= 5 * count;
    }
  },
  {
    id: 'smelt_aetherite',
    skill: 'Smithing',
    title: 'Smelt Aetherite Bar (T8)',
    outItem: 'Aetherite Bar',
    outQty: 1,
    xp: 300,
    costText: '2 Aetherite Ore + 6 Rune Essence',
    reqs: [['Aetherite Ore', 2], ['Rune Essence', 6]],
    canCraft: (bag, count = 1) =>
      (bag['Aetherite Ore'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 6 * count,
    consume: (bag, count = 1) => {
      bag['Aetherite Ore'] -= 2 * count;
      bag['Rune Essence'] -= 6 * count;
    }
  },
  {
    id: 'craft_steel_plate',
    skill: 'Smithing',
    title: 'Forge Steel Plate (T3 Armor)',
    outItem: 'Steel Plate',
    outQty: 1,
    xp: 75,
    costText: '3 Steel Bar + 2 Copper Ore',
    reqs: [['Steel Bar', 3], ['Copper Ore', 2]],
    canCraft: (bag, count = 1) =>
      (bag['Steel Bar'] || 0) >= 3 * count && (bag['Copper Ore'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Steel Bar'] -= 3 * count;
      bag['Copper Ore'] -= 2 * count;
    }
  },
  {
    id: 'craft_dragonic_plate',
    skill: 'Smithing',
    title: 'Forge Dragonic Plate (T7 Armor)',
    outItem: 'Dragonic Plate',
    outQty: 1,
    xp: 260,
    costText: '2 Dragonic Bar + 2 Wyvern Scale',
    reqs: [['Dragonic Bar', 2], ['Wyvern Scale', 2]],
    canCraft: (bag, count = 1) =>
      (bag['Dragonic Bar'] || 0) >= 2 * count && (bag['Wyvern Scale'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Dragonic Bar'] -= 2 * count;
      bag['Wyvern Scale'] -= 2 * count;
    }
  },
  {
    id: 'craft_aetherite_regalia',
    skill: 'Crafting',
    title: 'Weave Aetherite Regalia (T8 Armor)',
    outItem: 'Aetherite Regalia',
    outQty: 1,
    xp: 350,
    costText: '2 Aetherite Bar + 2 Astral Shard + 1 Titan Core',
    reqs: [['Aetherite Bar', 2], ['Astral Shard', 2], ['Titan Core', 1]],
    canCraft: (bag, count = 1) =>
      (bag['Aetherite Bar'] || 0) >= 2 * count &&
      (bag['Astral Shard'] || 0) >= 2 * count &&
      (bag['Titan Core'] || 0) >= 1 * count,
    consume: (bag, count = 1) => {
      bag['Aetherite Bar'] -= 2 * count;
      bag['Astral Shard'] -= 2 * count;
      bag['Titan Core'] -= 1 * count;
    }
  },
  {
    id: 'craft_ranger_gear',
    skill: 'Fletching',
    title: 'Craft Ranger Brigandine (T4 Armor)',
    outItem: 'Ranger Brigandine',
    outQty: 1,
    xp: 75,
    costText: '3 Willow Logs + 2 Mithril Bar',
    reqs: [['Willow Logs', 3], ['Mithril Bar', 2]],
    canCraft: (bag, count = 1) =>
      (bag['Willow Logs'] || 0) >= 3 * count && (bag['Mithril Bar'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Willow Logs'] -= 3 * count;
      bag['Mithril Bar'] -= 2 * count;
    }
  },
  {
    id: 'craft_mystic_robes',
    skill: 'Crafting',
    title: 'Weave Mystic Robes (T5 Armor)',
    outItem: 'Mystic Robes',
    outQty: 1,
    xp: 90,
    costText: '5 Rune Essence + 2 Adamant Bar',
    reqs: [['Rune Essence', 5], ['Adamant Bar', 2]],
    canCraft: (bag, count = 1) =>
      (bag['Rune Essence'] || 0) >= 5 * count && (bag['Adamant Bar'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Rune Essence'] -= 5 * count;
      bag['Adamant Bar'] -= 2 * count;
    }
  },
  {
    id: 'fletch_oak_bow',
    skill: 'Fletching',
    title: 'Fletch Oak Shortbow (T2)',
    outItem: 'Oak Shortbow',
    outQty: 1,
    xp: 32,
    costText: '2 Oak Logs',
    reqs: [['Oak Logs', 2]],
    canCraft: (bag, count = 1) => (bag['Oak Logs'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Oak Logs'] -= 2 * count;
    }
  },
  {
    id: 'fletch_willow_bow',
    skill: 'Fletching',
    title: 'Fletch Willow Longbow (T3)',
    outItem: 'Willow Longbow',
    outQty: 1,
    xp: 56,
    costText: '2 Willow Logs + 1 Oak Logs',
    reqs: [['Willow Logs', 2], ['Oak Logs', 1]],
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
    title: 'Fletch Magic Bow (T6)',
    outItem: 'Magic Bow',
    outQty: 1,
    xp: 120,
    costText: '2 Yew Logs + 2 Runic Bar',
    reqs: [['Yew Logs', 2], ['Runic Bar', 2]],
    canCraft: (bag, count = 1) =>
      (bag['Yew Logs'] || 0) >= 2 * count && (bag['Runic Bar'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Yew Logs'] -= 2 * count;
      bag['Runic Bar'] -= 2 * count;
    }
  },
  {
    id: 'fletch_aetherite_bow',
    skill: 'Fletching',
    title: 'Fletch Aetherite Bow (T8)',
    outItem: 'Aetherite Bow',
    outQty: 1,
    xp: 220,
    costText: '2 Ancient Logs + 2 Aetherite Bar',
    reqs: [['Ancient Logs', 2], ['Aetherite Bar', 2]],
    canCraft: (bag, count = 1) =>
      (bag['Ancient Logs'] || 0) >= 2 * count && (bag['Aetherite Bar'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Ancient Logs'] -= 2 * count;
      bag['Aetherite Bar'] -= 2 * count;
    }
  },
  {
    id: 'cook_trout',
    skill: 'Cooking',
    title: 'Cook Grilled Trout (+18 HP)',
    outItem: 'Grilled Trout',
    outQty: 1,
    xp: 26,
    costText: '1 Creek Trout',
    reqs: [['Creek Trout', 1]],
    canCraft: (bag, count = 1) => (bag['Creek Trout'] || 0) >= 1 * count,
    consume: (bag, count = 1) => {
      bag['Creek Trout'] -= 1 * count;
    }
  },
  {
    id: 'cook_stew',
    skill: 'Cooking',
    title: 'Cook Trail Stew (+42 HP)',
    outItem: 'Trail Stew',
    outQty: 1,
    xp: 48,
    costText: '1 Lake Bass + 1 Oak Logs',
    reqs: [['Lake Bass', 1], ['Oak Logs', 1]],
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
    title: 'Cook Wyvern Roast (+95 HP)',
    outItem: 'Wyvern Roast',
    outQty: 1,
    xp: 85,
    costText: '1 Abyssal Eel + 2 Willow Logs',
    reqs: [['Abyssal Eel', 1], ['Willow Logs', 2]],
    canCraft: (bag, count = 1) =>
      (bag['Abyssal Eel'] || 0) >= 1 * count && (bag['Willow Logs'] || 0) >= 2 * count,
    consume: (bag, count = 1) => {
      bag['Abyssal Eel'] -= 1 * count;
      bag['Willow Logs'] -= 2 * count;
    }
  },
  {
    id: 'brew_accuracy_draught',
    skill: 'Crafting',
    title: 'Brew Accuracy Draught (+25% Hit 60s)',
    outItem: 'Accuracy Draught',
    outQty: 1,
    xp: 55,
    costText: '3 Rune Essence + 1 Creek Trout',
    reqs: [['Rune Essence', 3], ['Creek Trout', 1]],
    canCraft: (bag, count = 1) =>
      (bag['Rune Essence'] || 0) >= 3 * count && (bag['Creek Trout'] || 0) >= 1 * count,
    consume: (bag, count = 1) => {
      bag['Rune Essence'] -= 3 * count;
      bag['Creek Trout'] -= 1 * count;
    }
  },
  {
    id: 'brew_haste_tonic',
    skill: 'Crafting',
    title: 'Brew Haste Tonic (+20% Gather Speed 60s)',
    outItem: 'Haste Tonic',
    outQty: 1,
    xp: 60,
    costText: '3 Rune Essence + 1 Willow Logs',
    reqs: [['Rune Essence', 3], ['Willow Logs', 1]],
    canCraft: (bag, count = 1) =>
      (bag['Rune Essence'] || 0) >= 3 * count && (bag['Willow Logs'] || 0) >= 1 * count,
    consume: (bag, count = 1) => {
      bag['Rune Essence'] -= 3 * count;
      bag['Willow Logs'] -= 1 * count;
    }
  },
  {
    id: 'craft_focus',
    skill: 'Crafting',
    title: 'Craft Runic Focus (T3 Off-Hand)',
    outItem: 'Runic Focus',
    outQty: 1,
    xp: 40,
    costText: '3 Rune Essence + 2 Oak Logs',
    reqs: [['Rune Essence', 3], ['Oak Logs', 2]],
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
    title: 'Craft Astral Staff (T7 Magic)',
    outItem: 'Astral Staff',
    outQty: 1,
    xp: 165,
    costText: '2 Runic Bar + 4 Rune Essence',
    reqs: [['Runic Bar', 2], ['Rune Essence', 4]],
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
    title: 'Craft Essence Ring (T3 Ring)',
    outItem: 'Essence Ring',
    outQty: 1,
    xp: 42,
    costText: '3 Rune Essence + 2 Copper Ore',
    reqs: [['Rune Essence', 3], ['Copper Ore', 2]],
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
    title: 'Craft Aetherite Signet (T8 Ring)',
    outItem: 'Aetherite Signet',
    outQty: 1,
    xp: 210,
    costText: '2 Dragonic Bar + 4 Rune Essence',
    reqs: [['Dragonic Bar', 2], ['Rune Essence', 4]],
    canCraft: (bag, count = 1) =>
      (bag['Dragonic Bar'] || 0) >= 2 * count && (bag['Rune Essence'] || 0) >= 4 * count,
    consume: (bag, count = 1) => {
      bag['Dragonic Bar'] -= 2 * count;
      bag['Rune Essence'] -= 4 * count;
    }
  }
];

const TIER_MOB_TEMPLATES = [
  {
    tier: 1,
    name: 'Copper Stalker',
    archetype: 'stalker',
    style: 'Melee',
    reqCombatLv: 1,
    hp: 190,
    atk: 7,
    lootItem: 'Copper Ore',
    gearDrops: ['Copper Blade', 'Copper Shortbow', 'Copper Staff', 'Copper Buckler', 'Copper Pickaxe', 'Copper Hatchet'],
    goldBase: 10
  },
  {
    tier: 2,
    name: 'Ironclaw Drake',
    archetype: 'wyvern',
    style: 'Melee',
    reqCombatLv: 20,
    hp: 340,
    atk: 12,
    lootItem: 'Iron Ore',
    gearDrops: ['Iron Blade', 'Oak Shortbow', 'Iron Pickaxe', 'Iron Hatchet'],
    goldBase: 18
  },
  {
    tier: 3,
    name: 'Steelbound Serpent',
    archetype: 'serpent',
    style: 'Range',
    reqCombatLv: 45,
    hp: 520,
    atk: 16,
    lootItem: 'Willow Logs',
    gearDrops: ['Willow Longbow', 'Steel Plate', 'Runic Focus', 'Essence Ring'],
    goldBase: 26
  },
  {
    tier: 4,
    name: 'Mithril Sentinel',
    archetype: 'golem',
    style: 'Range',
    reqCombatLv: 75,
    hp: 760,
    atk: 21,
    lootItem: 'Mithril Ore',
    gearDrops: ['Mithril Blade', 'Ranger Brigandine', 'Mithril Pickaxe', 'Mithril Hatchet'],
    goldBase: 36
  },
  {
    tier: 5,
    name: 'Adamant Ravager',
    archetype: 'stalker',
    style: 'Melee',
    reqCombatLv: 110,
    hp: 1050,
    atk: 26,
    lootItem: 'Adamant Ore',
    gearDrops: ['Adamant Plate', 'Mystic Robes'],
    goldBase: 48
  },
  {
    tier: 6,
    name: 'Elder Wyvern',
    archetype: 'wyvern',
    style: 'Range',
    reqCombatLv: 145,
    hp: 1420,
    atk: 32,
    lootItem: 'Wyvern Scale',
    gearDrops: ['Runic Blade', 'Magic Bow', 'Titan Core', 'Runic Pickaxe', 'Runic Hatchet'],
    goldBase: 64
  },
  {
    tier: 7,
    name: 'Dragonic Archmage',
    archetype: 'wyvern',
    style: 'Magic',
    reqCombatLv: 185,
    hp: 1880,
    atk: 39,
    lootItem: 'Astral Shard',
    gearDrops: ['Astral Staff', 'Dragonic Blade', 'Dragonic Plate'],
    goldBase: 85
  },
  {
    tier: 8,
    name: 'Aetherite Warden',
    archetype: 'golem',
    style: 'Magic',
    reqCombatLv: 220,
    hp: 2450,
    atk: 46,
    lootItem: 'Titan Core',
    rareDrop: 'Aetherite Regalia',
    gearDrops: ['Aetherite Blade', 'Aetherite Bow', 'Aetherite Regalia', 'Aetherite Signet', 'Aetherite Pickaxe', 'Aetherite Hatchet'],
    goldBase: 120
  }
];

const MAP_TIER_SPLITS = {
  map_1_verdant: [1, 2, 3],
  map_2_highlands: [4, 5, 6],
  map_3_abyss: [7, 8]
};

function getSectorsForArea(areaId) {
  const allowed = MAP_TIER_SPLITS[areaId];
  if (!allowed) return [];
  return TIER_SECTORS.filter((s) => allowed.includes(s.tier));
}

function clampToPlayableBounds(x, y, pad = 0) {
  let cx = Math.max(WORLD_MIN + pad, Math.min(WORLD_MAX - pad, x));
  let cy = Math.max(WORLD_MIN + pad, Math.min(WORLD_MAX - pad, y));

  const dx = cx - SPAWN_X;
  const dy = cy - SPAWN_Y;
  const dist = Math.hypot(dx, dy);
  if (dist > 0 && dist < SPAWN_SAFE_RADIUS + pad * 0.5) {
    const pushDist = SPAWN_SAFE_RADIUS + pad * 0.5;
    cx = Math.max(WORLD_MIN + pad, Math.min(WORLD_MAX - pad, SPAWN_X + (dx / dist) * pushDist));
    cy = Math.max(WORLD_MIN + pad, Math.min(WORLD_MAX - pad, SPAWN_Y + (dy / dist) * pushDist));
  }
  return { x: cx, y: cy };
}

function isNearBridgeCrossing(x, y) {
  return VERDANT_BRIDGE_CROSSINGS.some((br) => Math.hypot(br.x - x, br.y - y) <= BRIDGE_CLEARANCE_RADIUS);
}

function buildMapMobs(areaId, prefix) {
  const allowedTiers = MAP_TIER_SPLITS[areaId] || [];
  const mobs = [];
  const groupsPerTier = VERDANT_FRONTIER_MAP.pocketsPerTier;
  const mobsPerGroup = VERDANT_FRONTIER_MAP.mobsPerPocket;
  const mobPocket = TIER_GROUP_OFFSETS.mob;

  for (const tier of allowedTiers) {
    const tpl = TIER_MOB_TEMPLATES[tier - 1];
    const sec = TIER_SECTORS[tier - 1];
    const customCenters = VERDANT_MOB_PACK_CENTERS[tier];
    if (!tpl || !sec) continue;

    for (let g = 0; g < groupsPerTier; g++) {
      let packX;
      let packY;
      let pocketId = `${prefix}_t${tier}_g${g + 1}`;
      if (customCenters && customCenters[g]) {
        packX = customCenters[g].x;
        packY = customCenters[g].y;
        pocketId = customCenters[g].id || pocketId;
      } else {
        const packAngle = (g / groupsPerTier) * Math.PI * 2 + tier * 0.85;
        const packDist = 420 + ((g * 245 + tier * 140) % 1350);
        packX = Math.max(
          WORLD_MIN + 80,
          Math.min(WORLD_MAX - 80, sec.x + mobPocket.dx + Math.cos(packAngle) * packDist)
        );
        packY = Math.max(
          WORLD_MIN + 80,
          Math.min(WORLD_MAX - 80, sec.y + mobPocket.dy + Math.sin(packAngle) * packDist * 0.92)
        );
      }

      const clampedPocket = clampToPlayableBounds(packX, packY, 60);
      packX = clampedPocket.x;
      packY = clampedPocket.y;

      for (let k = 0; k < mobsPerGroup; k++) {
        const ringRadius = k === 0 ? 0 : k <= 4 ? 110 : 230;
        const memberAngle = (k / mobsPerGroup) * Math.PI * 2 + g * 0.7;
        const rawMx = packX + Math.cos(memberAngle) * ringRadius;
        const rawMy = packY + Math.sin(memberAngle) * ringRadius * 0.85;
        const clampedMob = clampToPlayableBounds(rawMx, rawMy, 16);

        mobs.push({
          id: `${pocketId}_${k + 1}`,
          pocketId,
          name: tpl.name,
          archetype: tpl.archetype,
          style: tpl.style,
          tier: tpl.tier,
          reqCombatLv: tpl.reqCombatLv,
          hp: tpl.hp,
          maxHp: tpl.hp,
          atk: tpl.atk,
          lootItem: tpl.lootItem,
          rareDrop: tpl.rareDrop || null,
          gearDrops: tpl.gearDrops,
          goldBase: tpl.goldBase,
          x: Math.round(clampedMob.x),
          y: Math.round(clampedMob.y)
        });
      }
    }
  }

  return mobs;
}

const AREA_MOB_ROSTER = {
  sunveil_town: [],
  map_1_verdant: buildMapMobs('map_1_verdant', 'm1'),
  map_2_highlands: buildMapMobs('map_2_highlands', 'm2'),
  map_3_abyss: buildMapMobs('map_3_abyss', 'm3')
};

const SLAYER_CONTRACTS = [
  { areaId: 'map_1_verdant', label: 'Copper Stalkers (T1)', targetCount: 12, bonusXp: 140, bonusGold: 55, bonusItem: 'Copper Blade', bonusQty: 1 },
  { areaId: 'map_1_verdant', label: 'Ironclaw Drakes (T2)', targetCount: 12, bonusXp: 240, bonusGold: 95, bonusItem: 'Iron Blade', bonusQty: 1 },
  { areaId: 'map_2_highlands', label: 'Mithril Sentinels (T4)', targetCount: 10, bonusXp: 420, bonusGold: 165, bonusItem: 'Mithril Pickaxe', bonusQty: 1 },
  { areaId: 'map_2_highlands', label: 'Elder Wyverns (T6)', targetCount: 10, bonusXp: 680, bonusGold: 260, bonusItem: 'Runic Blade', bonusQty: 1 },
  { areaId: 'map_3_abyss', label: 'Aetherite Wardens (T8)', targetCount: 8, bonusXp: 1150, bonusGold: 450, bonusItem: 'Dragonic Plate', bonusQty: 1 }
];

const SKILL_UNLOCKS = {
  Attack: [
    { lv: 1, name: 'Copper Blade (T1) & Map 1 T1 Mobs' },
    { lv: 15, name: 'Iron Blade (T2) • +5% Melee Power' },
    { lv: 45, name: 'Mithril Blade (T4) • Mastery +10% Attack XP' },
    { lv: 75, name: 'Runic Blade (T6) • Map 2 High-Tier Mobs' },
    { lv: 105, name: 'Aetherite Blade (T8) & Max Cap (Lv 120)' }
  ],
  Defense: [
    { lv: 1, name: 'Copper Plate (T1) & Base Hitpoints' },
    { lv: 30, name: 'Steel Plate (T3) • Damage Mitigation' },
    { lv: 60, name: 'Adamant Plate (T5) & Mystic Robes (T5)' },
    { lv: 90, name: 'Dragonic Plate (T7) • Heavy Tier Tanking' },
    { lv: 105, name: 'Aetherite Regalia (T8) & Max Cap (Lv 120)' }
  ],
  Range: [
    { lv: 1, name: 'Copper Shortbow (T1) & Ammo-Free Volley' },
    { lv: 15, name: 'Oak Shortbow (T2) & Willow Longbow (Lv 30)' },
    { lv: 75, name: 'Magic Bow (T6) & Piercing Shots' },
    { lv: 105, name: 'Aetherite Bow (T8) & Max Cap (Lv 120)' }
  ],
  Magic: [
    { lv: 1, name: 'Copper Staff (T1) & Ammo-Free Runic Spark' },
    { lv: 30, name: 'Runic Focus (T3 Off-Hand)' },
    { lv: 90, name: 'Astral Staff (T7) & Arcane Surge' },
    { lv: 120, name: 'Sunveil Cataclysm (Max Magic Cap)' }
  ],
  Mining: [
    { lv: 1, name: 'T1 Rune Essence Pockets (Map 1)' },
    { lv: 15, name: 'T2 Iron & T3 Steel Pockets (Map 1)' },
    { lv: 45, name: 'T4 Mithril, T5 Adamant & T6 Runic Pockets (Map 2)' },
    { lv: 95, name: 'T7 Dragonic & T8 Aetherite Pockets (Map 3)' },
    { lv: 105, name: 'Max Cap (Lv 120)' }
  ],
  Woodcutting: [
    { lv: 1, name: 'T1 Pine, T2 Oak & T3 Willow Pockets (Map 1)' },
    { lv: 45, name: 'T4 Mithril, T5 Yew & T6 Runic Pockets (Map 2)' },
    { lv: 95, name: 'T7 Dragonic & T8 Ancient Pockets (Map 3)' },
    { lv: 105, name: 'Max Cap (Lv 120)' }
  ],
  Fishing: [
    { lv: 1, name: 'T1 Trout, T2 Bass & T3 Pike Pockets (Map 1)' },
    { lv: 45, name: 'T4 Mithril, T5 Adamant & T6 Abyssal Pockets (Map 2)' },
    { lv: 95, name: 'T7 Dragonfin & T8 Aetherite Leviathan Pockets (Map 3)' },
    { lv: 120, name: 'Grandmaster Angler: +20% Fishing XP & Fast Catches' }
  ],
  Slayer: [
    { lv: 1, name: 'Slayer Contracts, Streak Bonuses & Gear Bounties' },
    { lv: 60, name: 'Elder Wyverns & High-Tier Hunts' },
    { lv: 120, name: 'Grandmaster Slayer: Double Streak Gold Bonus' }
  ],
  Smithing: [
    { lv: 1, name: 'T1–T4 Copper, Iron, Steel & Mithril Bars' },
    { lv: 95, name: 'T7–T8 Dragonic & Aetherite Bars' },
    { lv: 120, name: 'Grandmaster Smith: Peak Bar Mastery' }
  ],
  Fletching: [
    { lv: 1, name: 'Oak Shortbow, Willow Longbow & Ranger Brigandine' },
    { lv: 100, name: 'Aetherite Bow (T8)' },
    { lv: 120, name: 'Grandmaster Fletch: Peak Ranged Gear' }
  ],
  Cooking: [
    { lv: 1, name: 'Grilled Trout (+18 HP) & Trail Stew (+42 HP)' },
    { lv: 70, name: 'Wyvern Roast (+95 HP)' },
    { lv: 120, name: 'Grandmaster Chef: Peak Healing Provisions' }
  ],
  Crafting: [
    { lv: 1, name: 'Runic Focus, Essence Rings & Potions' },
    { lv: 110, name: 'Aetherite Signet & Astral Potions' },
    { lv: 120, name: 'Grandmaster Crafter: Peak Runic Mastery' }
  ]
};

const ZONES = [
  {
    id: 'sunveil_realms',
    name: 'Sunveil Continent (3 Maps • Tiers 1–8)',
    subAreas: [
      {
        id: 'sunveil_town',
        name: 'Sunveil Town',
        tierRange: 'Safe Hub',
        safe: true,
        ground: '#1d3126',
        turf: '#253d30',
        path: '#5c4b36',
        accent: '#e5b84b'
      },
      {
        id: 'map_1_verdant',
        name: 'Map 1: Verdant Frontier',
        tierRange: 'T1–T3 Biomes',
        safe: false,
        ground: '#88b35e',
        turf: '#739d4b',
        path: '#c4a474',
        accent: '#e5b84b'
      },
      {
        id: 'map_2_highlands',
        name: 'Map 2: Ashen Highlands',
        tierRange: 'T4–T6 Biomes',
        safe: false,
        ground: '#1c2230',
        turf: '#283144',
        path: '#4f463d',
        accent: '#60a5fa'
      },
      {
        id: 'map_3_abyss',
        name: 'Map 3: Astral Abyss',
        tierRange: 'T7–T8 Biomes',
        safe: false,
        ground: '#24142e',
        turf: '#351d44',
        path: '#5d3b6e',
        accent: '#e879f9'
      }
    ]
  }
];

function createDefaultSkills() {
  return [
    { name: 'Attack', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Defense', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Range', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Magic', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Mining', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Woodcutting', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Fishing', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Slayer', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Smithing', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Fletching', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Cooking', lv: 1, xp: 0, totalXp: 0, maxLv: 120 },
    { name: 'Crafting', lv: 1, xp: 0, totalXp: 0, maxLv: 120 }
  ];
}

function getSkillLv(name) {
  const s = state.skills.find((x) => x.name === name);
  return s ? s.lv : 1;
}

function calculateCombatLevel() {
  const atk = getSkillLv('Attack');
  const def = getSkillLv('Defense');
  const rng = getSkillLv('Range');
  const mag = getSkillLv('Magic');
  const highestOffense = Math.max(atk, rng, mag);
  const raw = 1 + (def - 1) * 0.85 + (highestOffense - 1) * 1.245;
  return Math.max(1, Math.min(250, Math.floor(raw)));
}

function syncCombatLevel() {
  const prev = state.combatLv;
  const next = calculateCombatLevel();
  state.combatLv = next;
  recalculateMaxHp();
  if (next > prev) {
    state.hp = state.maxHp;
    addChat(
      'World',
      `Combat Level increased to Lv ${next}! (Atk ${getSkillLv('Attack')} / Def ${getSkillLv('Defense')} / Rng ${getSkillLv('Range')} / Mag ${getSkillLv('Magic')})`
    );
  }
}

function rollDepletionCharges() {
  return Math.floor(Math.random() * 8) + 1;
}

function buildThreeMapSkillingNodes() {
  const nodes = [];
  const subPocketsPerTier = 2;
  const nodesPerSubPocket = 8;

  const woodSpecs = [
    { tier: 1, reqSkillLv: 1, reqToolTier: 1, label: 'Pine Tree (T1)', item: 'Pine Logs', xp: 24, swingMs: 6500, catchChance: 0.78, color: '#15803d' },
    { tier: 2, reqSkillLv: 15, reqToolTier: 1, label: 'Oak Tree (T2)', item: 'Oak Logs', xp: 36, swingMs: 6500, catchChance: 0.74, color: '#2e7d4b' },
    { tier: 3, reqSkillLv: 30, reqToolTier: 1, label: 'Willow Tree (T3)', item: 'Willow Logs', xp: 54, swingMs: 6500, catchChance: 0.7, color: '#65a30d' },
    { tier: 4, reqSkillLv: 45, reqToolTier: 1, label: 'Mithril Tree (T4)', item: 'Mithril Logs', xp: 76, swingMs: 6500, catchChance: 0.66, color: '#2563eb' },
    { tier: 5, reqSkillLv: 65, reqToolTier: 1, label: 'Yew Tree (T5)', item: 'Yew Logs', xp: 102, swingMs: 6500, catchChance: 0.62, color: '#ca8a04' },
    { tier: 6, reqSkillLv: 80, reqToolTier: 1, label: 'Runic Tree (T6)', item: 'Runic Logs', xp: 135, swingMs: 6500, catchChance: 0.58, color: '#6366f1' },
    { tier: 7, reqSkillLv: 95, reqToolTier: 1, label: 'Dragonic Tree (T7)', item: 'Dragonic Logs', xp: 175, swingMs: 6500, catchChance: 0.55, color: '#ef4444' },
    { tier: 8, reqSkillLv: 105, reqToolTier: 1, label: 'Ancient Tree (T8)', item: 'Ancient Logs', xp: 225, swingMs: 6500, catchChance: 0.52, color: '#d946ef' }
  ];

  const rockSpecs = [
    { tier: 1, reqSkillLv: 1, reqToolTier: 1, label: 'Rune Essence Vein (T1)', item: 'Rune Essence', xp: 26, swingMs: 6500, catchChance: 0.78, color: '#38bdf8' },
    { tier: 2, reqSkillLv: 15, reqToolTier: 1, label: 'Iron Outcrop (T2)', item: 'Iron Ore', xp: 40, swingMs: 6500, catchChance: 0.74, color: '#94a3b8' },
    { tier: 3, reqSkillLv: 30, reqToolTier: 1, label: 'Steel Vein (T3)', item: 'Steel Ore', xp: 58, swingMs: 6500, catchChance: 0.7, color: '#64748b' },
    { tier: 4, reqSkillLv: 45, reqToolTier: 1, label: 'Mithril Vein (T4)', item: 'Mithril Ore', xp: 80, swingMs: 6500, catchChance: 0.66, color: '#3b82f6' },
    { tier: 5, reqSkillLv: 65, reqToolTier: 1, label: 'Adamant Vein (T5)', item: 'Adamant Ore', xp: 108, swingMs: 6500, catchChance: 0.62, color: '#10b981' },
    { tier: 6, reqSkillLv: 80, reqToolTier: 1, label: 'Runic Vein (T6)', item: 'Runic Ore', xp: 142, swingMs: 6500, catchChance: 0.58, color: '#6366f1' },
    { tier: 7, reqSkillLv: 95, reqToolTier: 1, label: 'Dragonic Vein (T7)', item: 'Dragonic Ore', xp: 185, swingMs: 6500, catchChance: 0.55, color: '#ef4444' },
    { tier: 8, reqSkillLv: 105, reqToolTier: 1, label: 'Aetherite Vein (T8)', item: 'Aetherite Ore', xp: 240, swingMs: 6500, catchChance: 0.52, color: '#d946ef' }
  ];

  const fishSpecs = [
    { tier: 1, reqSkillLv: 1, reqToolTier: 1, label: 'Trout Riffle (T1)', item: 'Creek Trout', xp: 25, swingMs: 6500, catchChance: 0.78, color: '#22d3ee' },
    { tier: 2, reqSkillLv: 15, reqToolTier: 1, label: 'Bass Pool (T2)', item: 'Lake Bass', xp: 40, swingMs: 6500, catchChance: 0.74, color: '#38bdf8' },
    { tier: 3, reqSkillLv: 30, reqToolTier: 1, label: 'Pike Shoal (T3)', item: 'Steel Pike', xp: 58, swingMs: 6500, catchChance: 0.7, color: '#94a3b8' },
    { tier: 4, reqSkillLv: 45, reqToolTier: 1, label: 'Mithril Current (T4)', item: 'Mithril Ray', xp: 80, swingMs: 6500, catchChance: 0.66, color: '#3b82f6' },
    { tier: 5, reqSkillLv: 65, reqToolTier: 1, label: 'Adamant Eddy (T5)', item: 'Adamant Snapper', xp: 108, swingMs: 6500, catchChance: 0.62, color: '#10b981' },
    { tier: 6, reqSkillLv: 80, reqToolTier: 1, label: 'Abyssal Trench (T6)', item: 'Abyssal Eel', xp: 142, swingMs: 6500, catchChance: 0.58, color: '#818cf8' },
    { tier: 7, reqSkillLv: 95, reqToolTier: 1, label: 'Dragonfin Deep (T7)', item: 'Dragonfin Tuna', xp: 185, swingMs: 6500, catchChance: 0.55, color: '#ef4444' },
    { tier: 8, reqSkillLv: 105, reqToolTier: 1, label: 'Aetherite Rift (T8)', item: 'Aetherite Leviathan', xp: 240, swingMs: 6500, catchChance: 0.52, color: '#d946ef' }
  ];

  const mapPrefixes = {
    map_1_verdant: 'm1',
    map_2_highlands: 'm2',
    map_3_abyss: 'm3'
  };

  function populatePocket(areaId, prefix, kind, spec, pocketOffset, sec, customCamp) {
    const campId = customCamp?.id || `${prefix}_t${spec.tier}_${kind}`;
    for (let sp = 0; sp < subPocketsPerTier; sp++) {
      const spAngle = sp === 0 ? -0.45 : Math.PI * 0.75;
      const spDist = sp === 0 ? 45 : 105;
      const baseX = (customCamp ? customCamp.x : sec.x) + pocketOffset.dx;
      const baseY = (customCamp ? customCamp.y : sec.y) + pocketOffset.dy;
      const clampedCenter = clampToPlayableBounds(
        baseX + Math.cos(spAngle) * spDist,
        baseY + Math.sin(spAngle) * spDist * 0.85,
        80
      );

      for (let k = 0; k < nodesPerSubPocket; k++) {
        const angle = (k / nodesPerSubPocket) * Math.PI * 2 + sp * 0.5;
        const spread = 24 + (k % 2) * 24;
        const clampedNode = clampToPlayableBounds(
          clampedCenter.x + Math.cos(angle) * spread,
          clampedCenter.y + Math.sin(angle) * spread * 0.85,
          16
        );
        const isHotspot = sp === 0 && k === 0;
        nodes.push({
          id: `${campId}_${kind}_p${sp + 1}_${k + 1}`,
          campId,
          areaId,
          kind,
          isHotspot,
          ...spec,
          x: Math.round(clampedNode.x),
          y: Math.round(clampedNode.y)
        });
      }
    }
  }

  for (const [areaId, tiers] of Object.entries(MAP_TIER_SPLITS)) {
    const prefix = mapPrefixes[areaId];
    for (const tier of tiers) {
      const sec = TIER_SECTORS[tier - 1];
      if (!sec) continue;
      const campsForTier =
        areaId === 'map_1_verdant'
          ? VERDANT_SKILL_CAMPS.filter((c) => c.tier === tier)
          : [null];

      for (const camp of campsForTier) {
        populatePocket(areaId, prefix, 'tree', woodSpecs[tier - 1], TIER_GROUP_OFFSETS.tree, sec, camp);
        populatePocket(areaId, prefix, 'rock', rockSpecs[tier - 1], TIER_GROUP_OFFSETS.rock, sec, camp);
        populatePocket(areaId, prefix, 'fish', fishSpecs[tier - 1], TIER_GROUP_OFFSETS.fish, sec, camp);
      }
    }
  }

  return nodes;
}

const NODE_DEFS = buildThreeMapSkillingNodes();

function getMasteryPerkBonus(skillName) {
  const s = state.skills.find((x) => x.name === skillName);
  if (!s) return 0;
  if (s.lv >= 120) return 0.2;
  if (s.lv >= 99) return 0.15;
  if (s.lv >= 50) return 0.1;
  return 0;
}

function checkNodeRequirements(node, actionName) {
  const lv = getSkillLv(actionName);
  const reqLv = node.reqSkillLv || 1;
  if (lv < reqLv) {
    return { ok: false, reason: `Requires ${actionName} Lv ${reqLv} (You: Lv ${lv})` };
  }
  return { ok: true, reason: '' };
}

function getNodeSwingMs(node, actionName) {
  const base = node?.swingMs || DEFAULT_GATHER_SWING_MS;
  const toolTier =
    actionName === 'Mining'
      ? state.gear.pickaxeTier
      : actionName === 'Woodcutting'
        ? state.gear.hatchetTier
        : 1;
  const masterySpeedReduction = getMasteryPerkBonus(actionName) * 0.35;
  const hotspotMult = node?.isHotspot ? 0.75 : 1;
  let speedFactor = Math.max(0.55, (1 - (toolTier - 1) * 0.04 - masterySpeedReduction) * hotspotMult);
  if (state.buffs.hasteSec > 0) speedFactor *= 0.8;
  return Math.round(base * speedFactor);
}

function getNodeCatchChance(node, actionName) {
  const lv = getSkillLv(actionName);
  const toolTier =
    actionName === 'Mining'
      ? state.gear.pickaxeTier
      : actionName === 'Woodcutting'
        ? state.gear.hatchetTier
        : 1;
  const baseChance = node?.catchChance || 0.72;
  const lvBonus = Math.min(0.16, (lv - 1) * 0.0015);
  const toolBonus = (toolTier - 1) * 0.015;
  const hotspotBonus = node?.isHotspot ? 0.08 : 0;
  return Math.min(0.95, baseChance + lvBonus + toolBonus + hotspotBonus);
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

function createFreshState() {
  return {
    characterChosen: false,
    characterBody: 'Male',
    zoneId: 'sunveil_realms',
    areaId: 'sunveil_town',
    selectedActivity: 'Combat',
    running: false,
    actionName: null,
    combatStyle: 'Melee',
    combatXpFocus: 'Shared',
    autoCounterStyle: false,
    autoEatThreshold: 0.6,
    prayerActive: false,
    specialCdSec: 0,
    autoLoot: true,
    bagFilter: 'All',
    slayerStreak: 0,
    combatLv: 1,
    totalSkillLv: 12,
    hp: 100,
    maxHp: 100,
    gold: 100,
    zoom: 0.56,
    cameraPanX: 0,
    cameraPanY: 0,
    pinnedRecipeId: null,
    gatherProgressMs: 0,
    combatAnchorX: null,
    combatAnchorY: null,
    buffs: {
      accuracySec: 0,
      hasteSec: 0
    },
    slayerTask: {
      index: 0,
      areaId: 'map_1_verdant',
      label: 'Copper Stalkers (T1)',
      kills: 0,
      targetCount: 12,
      bonusXp: 140,
      bonusGold: 55,
      bonusItem: 'Copper Blade',
      bonusQty: 1
    },
    gear: {
      weaponTier: 1,
      weaponName: 'Copper Blade',
      rangeWeaponName: 'Copper Shortbow',
      magicWeaponName: 'Copper Staff',
      armorTier: 1,
      armorName: 'Copper Plate',
      offhandTier: 1,
      offhandName: 'Copper Buckler',
      ringTier: 1,
      ringName: 'Copper Band',
      pickaxeTier: 1,
      pickaxeName: 'Copper Pickaxe',
      hatchetTier: 1,
      hatchetName: 'Copper Hatchet'
    },
    presets: {
      Melee: {
        combatStyle: 'Melee',
        gear: { weaponTier: 1, weaponName: 'Copper Blade', armorTier: 1, armorName: 'Copper Plate', offhandTier: 1, offhandName: 'Copper Buckler' }
      },
      Range: {
        combatStyle: 'Range',
        gear: { weaponTier: 1, weaponName: 'Copper Shortbow', armorTier: 1, armorName: 'Copper Plate', offhandTier: 1, offhandName: 'Copper Buckler' }
      },
      Magic: {
        combatStyle: 'Magic',
        gear: { weaponTier: 1, weaponName: 'Copper Staff', armorTier: 1, armorName: 'Copper Plate', offhandTier: 1, offhandName: 'Copper Buckler' }
      }
    },
    player: {
      x: SPAWN_X,
      y: SPAWN_Y,
      targetX: SPAWN_X,
      targetY: SPAWN_Y,
      moving: false
    },
    bag: {
      'Starter Ration': 1000,
      'Copper Blade': 1,
      'Copper Shortbow': 1,
      'Copper Staff': 1,
      'Copper Plate': 1,
      'Copper Buckler': 1,
      'Copper Band': 1,
      'Copper Pickaxe': 1,
      'Copper Hatchet': 1
    },
    bank: {},
    skills: createDefaultSkills(),
    areaMobs: [],
    runicChest: null,
    targetMobId: null,
    sceneryTrees: [
      { x: 520, y: 4260, s: 1.05, v: 0 },
      { x: 1020, y: 4120, s: 0.95, v: 1 },
      { x: 560, y: 4820, s: 1.0, v: 1 },
      { x: 1180, y: 4780, s: 1.1, v: 0 },
      { x: 1880, y: 3920, s: 0.95, v: 0 },
      { x: 2680, y: 3180, s: 1.05, v: 1 },
      { x: 3420, y: 2140, s: 1.0, v: 0 },
      { x: 4280, y: 1180, s: 1.1, v: 1 }
    ],
    groundDrops: [],
    targetNodeId: null,
    lockedTarget: true,
    activeTab: null,
    projectiles: [],
    popups: [],
    offlineSummary: null
  };
}

const state = createFreshState();

function wipeAllSaves() {
  try {
    localStorage.removeItem(SAVE_KEY);
    for (const k of PREV_SAVE_KEYS) localStorage.removeItem(k);
  } catch {
    // ignore storage errors
  }
}

if (START_FRESH_PLAYER) {
  wipeAllSaves();
}

function getSimulatedRoomCount(areaId) {
  const counts = {
    sunveil_town: 190,
    map_1_verdant: 360,
    map_2_highlands: 270,
    map_3_abyss: 180
  };
  return counts[areaId] || 120;
}

function isInSpawnSafeZone(x = state.player.x, y = state.player.y) {
  return Math.hypot(x - SPAWN_X, y - SPAWN_Y) <= SPAWN_SAFE_RADIUS;
}

function isCombatModeActive() {
  if (SKILLING_AREA_IDS.has(state.areaId)) return false;
  if (isInSpawnSafeZone()) return false;
  return state.actionName === 'Combat' || state.actionName === 'Bounty Hunt';
}

function assignNextSlayerTask(nextIdx = null) {
  const idx =
    typeof nextIdx === 'number'
      ? ((nextIdx % SLAYER_CONTRACTS.length) + SLAYER_CONTRACTS.length) % SLAYER_CONTRACTS.length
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

function syncMobsForArea(areaId) {
  if (SKILLING_AREA_IDS.has(areaId) || areaId === 'sunveil_town') {
    state.areaMobs = [];
    state.runicChest = null;
    state.targetMobId = null;
    state.combatAnchorX = null;
    state.combatAnchorY = null;
    return;
  }
  const roster = AREA_MOB_ROSTER[areaId] || [];
  state.areaMobs = roster.map((tpl, idx) => {
    const isRare = idx % 20 === 0;
    const scaledHp = isRare ? Math.round(tpl.maxHp * 1.35) : tpl.maxHp;
    return {
      ...tpl,
      name: isRare ? `Rare ${tpl.name}` : tpl.name,
      isRare,
      hp: scaledHp,
      maxHp: scaledHp,
      respawnSec: 0,
      attackCount: 0
    };
  });
  const firstSec = getSectorsForArea(areaId)[0] || TIER_SECTORS[0];
  state.runicChest = {
    areaId,
    x: firstSec.x + 120,
    y: firstSec.y + 60,
    available: true,
    cooldownSec: 45
  };
  state.combatAnchorX = null;
  state.combatAnchorY = null;
  const unlocked =
    state.areaMobs.find((m) => state.combatLv >= (m.reqCombatLv || 1)) || state.areaMobs[0];
  state.targetMobId = unlocked ? unlocked.id : null;
}

function getActiveMob() {
  if (
    SKILLING_AREA_IDS.has(state.areaId) ||
    isInSpawnSafeZone() ||
    !Array.isArray(state.areaMobs) ||
    state.areaMobs.length === 0
  ) {
    return null;
  }
  const anchorX = state.combatAnchorX ?? state.player.x;
  const anchorY = state.combatAnchorY ?? state.player.y;
  const maxLeash = COMBAT_LEASH_RADIUS + getCombatRadius();

  const current = state.areaMobs.find((m) => m.id === state.targetMobId);
  if (
    current &&
    !isInSpawnSafeZone(current.x, current.y) &&
    state.combatLv >= (current.reqCombatLv || 1) &&
    Math.hypot(current.x - anchorX, current.y - anchorY) <= maxLeash
  ) {
    return current;
  }

  const nearbyAlive = state.areaMobs
    .filter((m) => m.respawnSec <= 0 && !isInSpawnSafeZone(m.x, m.y) && state.combatLv >= (m.reqCombatLv || 1))
    .map((m) => ({
      mob: m,
      anchorDist: Math.hypot(m.x - anchorX, m.y - anchorY),
      playerDist: Math.hypot(m.x - state.player.x, m.y - state.player.y)
    }))
    .filter((entry) => entry.anchorDist <= maxLeash)
    .sort((a, b) => a.playerDist - b.playerDist);

  if (nearbyAlive.length > 0) {
    state.targetMobId = nearbyAlive[0].mob.id;
    return nearbyAlive[0].mob;
  }

  const fallback =
    state.areaMobs.find((m) => !isInSpawnSafeZone(m.x, m.y) && state.combatLv >= (m.reqCombatLv || 1)) ||
    state.areaMobs[0] ||
    null;
  if (fallback) state.targetMobId = fallback.id;
  return fallback;
}

function recalculateMaxHp() {
  const { defenseBonus } = getGearStats();
  const defLv = getSkillLv('Defense');
  const nextMax = 100 + (defLv - 1) * 12 + defenseBonus * 2;
  state.maxHp = nextMax;
  if (state.hp > state.maxHp) state.hp = state.maxHp;
}

function getNodesForAreaAction(areaId, action) {
  const kind = action === 'Woodcutting' ? 'tree' : action === 'Fishing' ? 'fish' : 'rock';
  return NODE_DEFS.filter((n) => n.areaId === areaId && n.kind === kind);
}

function distToPlayer(entity) {
  return Math.hypot(entity.x - state.player.x, entity.y - state.player.y);
}

function getInRadiusNodePool(action, radius = GATHER_RADIUS) {
  const { area } = getCurrentArea();
  const kind = action === 'Woodcutting' ? 'tree' : action === 'Fishing' ? 'fish' : 'rock';
  const cap = kind === 'rock' ? 2 : kind === 'tree' ? 2 : 4;
  return NODE_DEFS
    .filter((n) => n.areaId === area.id && n.kind === kind && distToPlayer(n) <= radius)
    .sort((a, b) => distToPlayer(a) - distToPlayer(b))
    .slice(0, cap);
}

function isNextToNode(node) {
  if (!node) return false;
  return distToPlayer(node) <= NEXT_TO_GATHER_DIST;
}

function getCombatRadius() {
  return state.combatStyle === 'Melee' ? NEXT_TO_MELEE_DIST : NEXT_TO_RANGED_MAGIC_DIST;
}

function isNextToMob(mob) {
  if (!mob) return false;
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

function updateActivityButtons() {
  for (const act of SELECTABLE_ACTIVITIES) {
    const btn = activityBtns[act];
    if (!btn) continue;
    const active = state.selectedActivity === act;
    btn.style.background = active ? '#38b26f' : '#1b2532';
    btn.style.color = active ? '#071926' : '#94a3b8';
    btn.style.borderColor = active ? '#4ade80' : '#384b63';
  }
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

function updateAbilityButtons() {
  if (specialBtn) {
    const specLabel =
      state.combatStyle === 'Melee'
        ? 'Cleave'
        : state.combatStyle === 'Range'
          ? 'Volley'
          : 'Surge';
    if (state.specialCdSec > 0) {
      specialBtn.textContent = `${specLabel} (${state.specialCdSec}s)`;
      specialBtn.style.opacity = '0.55';
    } else {
      specialBtn.textContent = specLabel;
      specialBtn.style.opacity = '1';
    }
  }
  if (prayerBtn) {
    prayerBtn.textContent = state.prayerActive ? 'Pray: ON' : 'Pray: OFF';
    prayerBtn.style.background = state.prayerActive ? '#1e3a8a' : '#1b2532';
    prayerBtn.style.color = state.prayerActive ? '#93c5fd' : '#94a3b8';
    prayerBtn.style.borderColor = state.prayerActive ? '#60a5fa' : '#384b63';
  }
  if (xpFocusBtn) {
    const shortFocus =
      state.combatXpFocus === 'Attack'
        ? 'Atk'
        : state.combatXpFocus === 'Defense'
          ? 'Def'
          : 'Shared';
    xpFocusBtn.textContent = `XP: ${shortFocus}`;
  }
}

function updateQuickUseButtons() {
  const foodCount =
    (state.bag['Starter Ration'] || 0) +
    (state.bag['Wyvern Roast'] || 0) +
    (state.bag['Trail Stew'] || 0) +
    (state.bag['Grilled Trout'] || 0);
  const potCount =
    (state.bag['Accuracy Draught'] || 0) + (state.bag['Haste Tonic'] || 0);
  if (quickFoodBtn) quickFoodBtn.textContent = `Food (${foodCount})`;
  if (quickPotBtn) quickPotBtn.textContent = `Pot (${potCount})`;
}

function updatePinnedRecipePill() {
  if (!pinnedRecipePill) return;
  if (!state.pinnedRecipeId) {
    pinnedRecipePill.classList.add('hidden');
    pinnedRecipePill.textContent = '';
    return;
  }
  const rec = PRODUCTION_RECIPES.find((r) => r.id === state.pinnedRecipeId);
  if (!rec || !Array.isArray(rec.reqs)) {
    pinnedRecipePill.classList.add('hidden');
    return;
  }
  const parts = rec.reqs.map(([mat, need]) => `${mat} ${state.bag[mat] || 0}/${need}`);
  pinnedRecipePill.textContent = `Pin: ${rec.outItem} • ${parts.join(' • ')}`;
  pinnedRecipePill.classList.remove('hidden');
}

quickFoodBtn.addEventListener('click', () => {
  for (const [foodName, healAmt] of Object.entries(FOOD_HEAL_VALUES)) {
    if ((state.bag[foodName] || 0) > 0 && state.hp < state.maxHp) {
      state.bag[foodName] -= 1;
      const before = state.hp;
      state.hp = Math.min(state.maxHp, state.hp + healAmt);
      spawnPopup(`+${state.hp - before} HP`, '#4ade80');
      addChat('Near', `Quick-ate ${foodName} (+${state.hp - before} HP).`);
      saveProgress();
      syncHud();
      return;
    }
  }
  addChat('Near', 'No food needed or none in Bag.');
});

quickPotBtn.addEventListener('click', () => {
  if ((state.bag['Accuracy Draught'] || 0) > 0) {
    state.bag['Accuracy Draught'] -= 1;
    state.buffs.accuracySec = 60;
    spawnPopup('+25% Hit (60s)', '#fda4af');
    addChat('Near', 'Used Accuracy Draught (+25% Hit for 60s).');
  } else if ((state.bag['Haste Tonic'] || 0) > 0) {
    state.bag['Haste Tonic'] -= 1;
    state.buffs.hasteSec = 60;
    spawnPopup('+20% Haste (60s)', '#5eead4');
    addChat('Near', 'Used Haste Tonic (+20% Gather Speed for 60s).');
  } else {
    addChat('Near', 'No potions in Bag.');
    return;
  }
  saveProgress();
  syncHud();
});

specialBtn.addEventListener('click', () => {
  const { area } = getCurrentArea();
  if (area.safe || SKILLING_AREA_IDS.has(area.id) || state.areaMobs.length === 0) {
    addChat('Near', 'Travel to one of the 3 Tier Maps to fight mobs.');
    return;
  }
  if (isInSpawnSafeZone()) {
    addChat('Near', 'Step outside the Spawn Hub safe zone (260px) to attack mobs.');
    return;
  }
  if (state.specialCdSec > 0) {
    addChat('Near', `Special recharging (${state.specialCdSec}s).`);
    return;
  }
  const mob = getActiveMob();
  if (!mob || mob.respawnSec > 0) return;

  state.selectedActivity = 'Combat';
  state.running = true;
  state.actionName = 'Combat';
  if (state.combatAnchorX === null) {
    state.combatAnchorX = state.player.x;
    state.combatAnchorY = state.player.y;
  }
  state.specialCdSec = 10;
  updateActivityButtons();
  const { hitBonus } = getGearStats();
  const offenseLv = getActiveOffenseSkillLv();
  const specDmg = Math.round((18 + hitBonus * 1.45 + offenseLv * 1.1) * 1.75);
  mob.hp = Math.max(0, mob.hp - specDmg);
  const specColor = state.combatStyle === 'Magic' ? '#c084fc' : '#facc15';
  spawnProjectile(state.player.x, state.player.y - 10, mob.x, mob.y, specColor);
  spawnPopup(`CRIT SPECIAL -${specDmg}!`, specColor, mob.x, mob.y - 42);
  addChat('Near', `Unleashed ${specialBtn.textContent} for ${specDmg} damage!`);
  updateAbilityButtons();
  syncHud();
});

prayerBtn.addEventListener('click', () => {
  if (!state.prayerActive && (state.bag['Rune Essence'] || 0) <= 0) {
    addChat('Near', 'Need Rune Essence in Bag to channel Runic Prayer.');
    return;
  }
  state.prayerActive = !state.prayerActive;
  updateAbilityButtons();
  saveProgress();
  addChat('Near', `Runic Prayer ${state.prayerActive ? 'activated (+25% Dmg/Def)' : 'deactivated'}.`);
});

xpFocusBtn.addEventListener('click', () => {
  const order = ['Shared', 'Attack', 'Defense'];
  const next = order[(order.indexOf(state.combatXpFocus) + 1) % order.length];
  state.combatXpFocus = next;
  updateAbilityButtons();
  saveProgress();
  syncHud();
  addChat('Near', `Combat XP Focus set to ${next}.`);
});

function saveProgress() {
  try {
    const payload = {
      lastSeenMs: Date.now(),
      characterChosen: state.characterChosen,
      characterBody: state.characterBody,
      zoneId: state.zoneId,
      areaId: state.areaId,
      selectedActivity: state.selectedActivity,
      running: state.running,
      actionName: state.actionName,
      combatStyle: state.combatStyle,
      combatXpFocus: state.combatXpFocus,
      autoCounterStyle: state.autoCounterStyle,
      autoEatThreshold: state.autoEatThreshold,
      prayerActive: state.prayerActive,
      autoLoot: state.autoLoot,
      bagFilter: state.bagFilter,
      slayerStreak: state.slayerStreak,
      combatLv: state.combatLv,
      totalSkillLv: state.totalSkillLv,
      hp: state.hp,
      maxHp: state.maxHp,
      gold: state.gold,
      pinnedRecipeId: state.pinnedRecipeId,
      buffs: state.buffs,
      slayerTask: state.slayerTask,
      gear: state.gear,
      presets: state.presets,
      bag: state.bag,
      bank: state.bank,
      skills: state.skills,
      targetNodeId: state.targetNodeId,
      targetMobId: state.targetMobId,
      lockedTarget: state.lockedTarget
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

function awardSkillXp(skillName, baseAmount) {
  const skillObj = state.skills.find((s) => s.name === skillName);
  if (!skillObj) return;
  const ringMult = 1 + (state.gear.ringTier - 1) * 0.1;
  const masteryMult = 1 + getMasteryPerkBonus(skillName);
  const amount = Math.max(1, Math.round(baseAmount * ringMult * masteryMult));
  skillObj.xp += amount;
  skillObj.totalXp += amount;
  while (skillObj.xp >= xpRequiredForLevel(skillObj.lv) && skillObj.lv < skillObj.maxLv) {
    skillObj.xp -= xpRequiredForLevel(skillObj.lv);
    skillObj.lv += 1;
    state.totalSkillLv += 1;
    addChat('World', `${skillObj.name} leveled up to Lv ${skillObj.lv}!`);
  }
}

function awardCombatStyleXp(baseXpGain) {
  if (state.combatStyle === 'Range') {
    if (state.combatXpFocus === 'Defense') {
      awardSkillXp('Range', Math.round(baseXpGain * 0.6));
      awardSkillXp('Defense', Math.round(baseXpGain * 0.4));
    } else if (state.combatXpFocus === 'Shared') {
      awardSkillXp('Range', Math.round(baseXpGain * 0.75));
      awardSkillXp('Defense', Math.round(baseXpGain * 0.25));
    } else {
      awardSkillXp('Range', baseXpGain);
    }
  } else if (state.combatStyle === 'Magic') {
    if (state.combatXpFocus === 'Defense') {
      awardSkillXp('Magic', Math.round(baseXpGain * 0.6));
      awardSkillXp('Defense', Math.round(baseXpGain * 0.4));
    } else if (state.combatXpFocus === 'Shared') {
      awardSkillXp('Magic', Math.round(baseXpGain * 0.75));
      awardSkillXp('Defense', Math.round(baseXpGain * 0.25));
    } else {
      awardSkillXp('Magic', baseXpGain);
    }
  } else {
    if (state.combatXpFocus === 'Attack') {
      awardSkillXp('Attack', baseXpGain);
    } else if (state.combatXpFocus === 'Defense') {
      awardSkillXp('Defense', baseXpGain);
    } else {
      awardSkillXp('Attack', Math.ceil(baseXpGain * 0.5));
      awardSkillXp('Defense', Math.ceil(baseXpGain * 0.5));
    }
  }
  syncCombatLevel();
}

function getCurrentArea() {
  const zone = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
  const area = zone.subAreas.find((a) => a.id === state.areaId) || zone.subAreas[0];
  return { zone, area };
}

function resetPlayerToSpawn() {
  state.player.x = SPAWN_X;
  state.player.y = SPAWN_Y;
  state.player.targetX = SPAWN_X;
  state.player.targetY = SPAWN_Y;
  state.player.moving = false;
  state.cameraPanX = 0;
  state.cameraPanY = 0;
  state.gatherProgressMs = 0;
  state.combatAnchorX = null;
  state.combatAnchorY = null;
}

function travelToArea(targetAreaId) {
  const foundZone = ZONES.find((z) => z.subAreas.some((a) => a.id === targetAreaId));
  if (!foundZone) return;
  state.zoneId = foundZone.id;
  state.areaId = targetAreaId;
  state.running = false;
  state.actionName = null;
  state.lockedTarget = true;
  state.gatherProgressMs = 0;
  state.cameraPanX = 0;
  state.cameraPanY = 0;
  syncMobsForArea(state.areaId);
  resetPlayerToSpawn();
  const { area } = getCurrentArea();
  saveProgress();
  addChat('Near', `Traveled to ${area.name} (Spawn Hub at ${SPAWN_X}, ${SPAWN_Y}).`);
  syncHud();
}

function applyOfflineProgress(saved) {
  if (!saved || typeof saved.lastSeenMs !== 'number') return;
  const elapsedSec = Math.max(
    0,
    Math.min(MAX_OFFLINE_SEC, Math.floor((Date.now() - saved.lastSeenMs) / 1000))
  );
  if (elapsedSec < 15 || !saved.running || !saved.actionName) return;

  const { area } = getCurrentArea();
  if (area.safe) return;

  const isGathering =
    saved.actionName === 'Mining' ||
    saved.actionName === 'Woodcutting' ||
    saved.actionName === 'Fishing';

  if (isGathering) {
    const pool = getNodesForAreaAction(area.id, saved.actionName);
    const sampleNode = pool.find((n) => n.id === saved.targetNodeId) || pool[0];
    if (!sampleNode || !checkNodeRequirements(sampleNode, saved.actionName).ok) return;
    const swingSec = Math.max(3.2, getNodeSwingMs(sampleNode, saved.actionName) / 1000);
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
        ? sampleNode.xp || 25
        : (sampleNode.xp || 26) + (toolTier - 1) * 10;
    const totalXp = landedSwings * xpPerCatch;
    addItemToBag(sampleNode.item, totalYield);
    awardSkillXp(saved.actionName, totalXp);
    state.offlineSummary = {
      elapsedSec,
      activity: saved.actionName,
      detail: `+${totalYield}x ${sampleNode.item}`,
      xpText: `+${totalXp.toLocaleString()} ${saved.actionName} XP`,
      goldGain: 0
    };
  } else if (!SKILLING_AREA_IDS.has(area.id) && state.areaMobs.length > 0) {
    const kills = Math.max(1, Math.floor(elapsedSec / 14));
    const weaponTier = state.gear.weaponTier;
    const goldGain = kills * (8 + weaponTier * 4);
    const combatXpGain = kills * (26 + (weaponTier - 1) * 12);
    state.gold += goldGain;
    awardCombatStyleXp(combatXpGain);
    if (saved.actionName === 'Bounty Hunt') {
      awardSkillXp('Slayer', kills * 14);
    }
    state.offlineSummary = {
      elapsedSec,
      activity: saved.actionName,
      detail: `${kills} Monsters Defeated`,
      xpText: `+${combatXpGain.toLocaleString()} Combat Style XP`,
      goldGain
    };
  }
}

function loadProgress() {
  if (START_FRESH_PLAYER) return null;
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
    if (saved.selectedActivity && SELECTABLE_ACTIVITIES.includes(saved.selectedActivity)) {
      state.selectedActivity = saved.selectedActivity;
    }
    if (typeof saved.running === 'boolean') state.running = saved.running;
    if (typeof saved.actionName === 'string' || saved.actionName === null) {
      state.actionName = saved.actionName;
    }
    if (saved.combatStyle && COMBAT_STYLES.includes(saved.combatStyle)) {
      state.combatStyle = saved.combatStyle;
    }
    if (['Attack', 'Defense', 'Shared'].includes(saved.combatXpFocus)) {
      state.combatXpFocus = saved.combatXpFocus;
    }
    if (typeof saved.autoCounterStyle === 'boolean') state.autoCounterStyle = saved.autoCounterStyle;
    if (typeof saved.autoEatThreshold === 'number') state.autoEatThreshold = saved.autoEatThreshold;
    if (typeof saved.prayerActive === 'boolean') state.prayerActive = saved.prayerActive;
    if (typeof saved.autoLoot === 'boolean') state.autoLoot = saved.autoLoot;
    if (typeof saved.bagFilter === 'string') state.bagFilter = saved.bagFilter;
    if (typeof saved.slayerStreak === 'number') state.slayerStreak = saved.slayerStreak;
    if (typeof saved.gold === 'number') state.gold = saved.gold;
    if (typeof saved.pinnedRecipeId === 'string' || saved.pinnedRecipeId === null) {
      state.pinnedRecipeId = saved.pinnedRecipeId;
    }
    if (saved.buffs && typeof saved.buffs === 'object') {
      state.buffs = { ...state.buffs, ...saved.buffs };
    }
    if (saved.slayerTask && typeof saved.slayerTask === 'object') {
      state.slayerTask = { ...state.slayerTask, ...saved.slayerTask };
    }
    if (saved.gear) state.gear = { ...state.gear, ...saved.gear };
    if (saved.presets) state.presets = { ...state.presets, ...saved.presets };
    if (saved.bag) state.bag = { ...saved.bag };
    if (saved.bank) state.bank = { ...saved.bank };
    if (typeof saved.targetNodeId === 'string') state.targetNodeId = saved.targetNodeId;
    if (typeof saved.targetMobId === 'string') state.targetMobId = saved.targetMobId;
    if (typeof saved.lockedTarget === 'boolean') state.lockedTarget = saved.lockedTarget;
    if (Array.isArray(saved.skills)) {
      const legacyCombat = saved.skills.find((s) => s.name === 'Combat');
      state.skills = createDefaultSkills().map((def) => {
        const match = saved.skills.find((s) => s.name === def.name);
        if (match) return { ...def, ...match, maxLv: 120 };
        if ((def.name === 'Attack' || def.name === 'Defense') && legacyCombat) {
          const migratedLv = Math.max(1, Math.min(120, Math.ceil(legacyCombat.lv / 2)));
          return { ...def, lv: migratedLv };
        }
        return def;
      });
    }
    state.totalSkillLv = state.skills.reduce((sum, s) => sum + s.lv, 0);
    state.combatLv = calculateCombatLevel();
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
if (zoomLabel) zoomLabel.textContent = `${Math.round(state.zoom * 100)}%`;
updateActivityButtons();
updateCombatStyleButtons();
updateAbilityButtons();
updateQuickUseButtons();
updatePinnedRecipePill();
syncMobsForArea(state.areaId);
applyOfflineProgress(loadedSave);

function showOfflineSummaryModalIfNeeded() {
  if (!state.offlineSummary || !modalBackdrop || !modalTitle || !modalBody) return;
  const s = state.offlineSummary;
  const mins = Math.max(1, Math.round(s.elapsedSec / 60));
  modalTitle.textContent = 'Welcome Back — Offline Gains';
  modalBody.innerHTML = `
    <div style="padding:10px;border-radius:8px;background:#16202c;border:1px solid #2c3b4e;margin-bottom:10px;">
      <div class="sub-text">Time Away: <strong>${mins} min</strong> (${s.activity})</div>
      <div style="font-size:14px;font-weight:700;color:#38b26f;margin-top:6px;">${s.detail}</div>
      <div style="font-size:13px;font-weight:700;color:#e5b84b;margin-top:4px;">${s.xpText}</div>
      ${s.goldGain > 0 ? `<div style="font-size:13px;font-weight:700;color:#facc15;margin-top:4px;">+${s.goldGain}g Earned</div>` : ''}
    </div>
    <button id="claim-offline-btn" type="button" style="width:100%;padding:10px;border:none;border-radius:8px;background:#38b26f;color:#071926;font-weight:700;">Continue Adventure</button>
  `;
  modalBackdrop.classList.remove('hidden');
  document.getElementById('claim-offline-btn')?.addEventListener('click', () => {
    state.offlineSummary = null;
    modalBackdrop.classList.add('hidden');
  });
}

function openStartCharacterSetupIfNeeded() {
  if (state.characterChosen) {
    showOfflineSummaryModalIfNeeded();
    return;
  }
  if (!modalBackdrop || !modalTitle || !modalBody) return;
  let picked = state.characterBody || 'Male';
  modalTitle.textContent = 'Choose Character Body';
  modalBody.innerHTML = `
    <p class="sub-text" style="margin-bottom:10px;">Starts with T1 Melee, Range & Magic gear, T1 Pickaxe & Hatchet, 1,000 Untradeable Starter Ration, 3 Continent Maps (T1–T8) & Biome Skilling Pockets.</p>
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
    addChat('World', `New ${picked} character created with T1 Melee/Range/Magic gear, T1 tools & 1,000 untradeable Starter Rations!`);
    syncHud();
  });
}

function openBankModal() {
  if (!modalBackdrop || !modalTitle || !modalBody) return;
  modalTitle.textContent = 'Bank Vault (Spawn Hub)';
  const bagEntries = Object.entries(state.bag).filter(([, q]) => q > 0);
  const bankEntries = Object.entries(state.bank).filter(([, q]) => q > 0);

  modalBody.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <span class="sub-text">Store excess mats or withdraw gear & food.</span>
      <button id="deposit-all-mats-bank-btn" type="button" style="padding:5px 9px;border:none;border-radius:6px;background:#e5b84b;color:#0f172a;font-weight:700;font-size:11px;">Deposit All Mats</button>
    </div>
    <div style="font-weight:700;font-size:12px;color:#38bdf8;margin-bottom:4px;">Vault Storage</div>
    <div style="display:flex;flex-direction:column;gap:4px;margin-bottom:10px;">
      ${
        bankEntries.length === 0
          ? `<div class="sub-text">Bank vault is empty.</div>`
          : bankEntries
              .map(
                ([item, qty]) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 8px;border-radius:6px;background:#16202c;border:1px solid #2c3b4e;font-size:11px;">
                  <span>${renderItemBadge25D(item)}<strong>${item}</strong>: ${qty}</span>
                  <div style="display:flex;gap:4px;">
                    <button data-withdraw="${item}" data-all="0" type="button" style="padding:3px 7px;border:none;border-radius:5px;background:#38b26f;color:#071926;font-weight:700;">+1</button>
                    <button data-withdraw="${item}" data-all="1" type="button" style="padding:3px 7px;border:none;border-radius:5px;background:#38bdf8;color:#071926;font-weight:700;">All</button>
                  </div>
                </div>
              `
              )
              .join('')
      }
    </div>
    <div style="font-weight:700;font-size:12px;color:#e5b84b;margin-bottom:4px;">Your Bag</div>
    <div style="display:flex;flex-direction:column;gap:4px;">
      ${
        bagEntries.length === 0
          ? `<div class="sub-text">Bag is empty.</div>`
          : bagEntries
              .map(
                ([item, qty]) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:5px 8px;border-radius:6px;background:#16202c;border:1px solid #2c3b4e;font-size:11px;">
                  <span>${renderItemBadge25D(item)}<strong>${item}</strong>: ${qty}</span>
                  <button data-deposit="${item}" type="button" style="padding:3px 8px;border:none;border-radius:5px;background:#e5b84b;color:#0f172a;font-weight:700;">Deposit All</button>
                </div>
              `
              )
              .join('')
      }
    </div>
  `;
  modalBackdrop.classList.remove('hidden');

  document.getElementById('deposit-all-mats-bank-btn')?.addEventListener('click', () => {
    for (const [item, qty] of Object.entries(state.bag)) {
      if (qty > 0 && (ITEM_ICONS[item]?.cat || 'Materials') === 'Materials') {
        state.bank[item] = (state.bank[item] || 0) + qty;
        state.bag[item] = 0;
      }
    }
    saveProgress();
    openBankModal();
  });

  modalBody.querySelectorAll('[data-deposit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.dataset.deposit;
      const qty = state.bag[item] || 0;
      if (qty <= 0) return;
      state.bank[item] = (state.bank[item] || 0) + qty;
      state.bag[item] = 0;
      saveProgress();
      openBankModal();
    });
  });

  modalBody.querySelectorAll('[data-withdraw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.dataset.withdraw;
      const avail = state.bank[item] || 0;
      if (avail <= 0) return;
      const take = btn.dataset.all === '1' ? avail : 1;
      state.bank[item] -= take;
      addItemToBag(item, take);
      saveProgress();
      openBankModal();
    });
  });
}

function openSlayerMasterModal() {
  if (!modalBackdrop || !modalTitle || !modalBody) return;
  modalTitle.textContent = 'Slayer Master — Contract Board';
  modalBody.innerHTML = `
    <div class="sub-text" style="margin-bottom:8px;">Current Streak: <strong>${state.slayerStreak}</strong> • Active: <strong>${state.slayerTask.label}</strong> (${state.slayerTask.kills}/${state.slayerTask.targetCount})</div>
    <div style="display:flex;flex-direction:column;gap:6px;">
      ${SLAYER_CONTRACTS.map(
        (c, idx) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:8px;background:#16202c;border:1px solid ${state.slayerTask.index === idx ? '#e5b84b' : '#2c3b4e'};">
            <div>
              <div style="font-weight:700;font-size:12px;color:#f8fafc;">${c.label} (x${c.targetCount})</div>
              <div style="font-size:11px;color:#38b26f;">+${c.bonusXp} Slayer XP • +${c.bonusGold}g • ${c.bonusQty}x ${c.bonusItem}</div>
            </div>
            <button data-pickcontract="${idx}" type="button" style="padding:6px 10px;border:none;border-radius:7px;background:#e5b84b;color:#0f172a;font-weight:700;font-size:11px;">Accept</button>
          </div>
        `
      ).join('')}
    </div>
  `;
  modalBackdrop.classList.remove('hidden');

  modalBody.querySelectorAll('[data-pickcontract]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.pickcontract);
      assignNextSlayerTask(idx);
      saveProgress();
      modalBackdrop.classList.add('hidden');
      addChat('Near', `Slayer Master assigned: ${state.slayerTask.label}.`);
      syncHud();
    });
  });
}

function setZoom(nextZoom) {
  state.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(nextZoom.toFixed(2))));
  if (zoomLabel) zoomLabel.textContent = `${Math.round(state.zoom * 100)}%`;
}

zoomOutBtn.addEventListener('click', () => setZoom(state.zoom - ZOOM_STEP));
zoomInBtn.addEventListener('click', () => setZoom(state.zoom + ZOOM_STEP));
centerCamBtn.addEventListener('click', () => {
  state.cameraPanX = 0;
  state.cameraPanY = 0;
  spawnPopup('Camera Centered', '#38bdf8');
});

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

function tryAutoConsumeConsumables(mode) {
  if (mode === 'combat') {
    const threshold = state.autoEatThreshold || 0.6;
    if (state.hp <= state.maxHp * threshold) {
      for (const [foodName, healAmt] of Object.entries(FOOD_HEAL_VALUES)) {
        if ((state.bag[foodName] || 0) > 0 && state.hp < state.maxHp) {
          state.bag[foodName] -= 1;
          const before = state.hp;
          state.hp = Math.min(state.maxHp, state.hp + healAmt);
          const actual = state.hp - before;
          spawnPopup(`+${actual} HP (${foodName})`, '#4ade80');
          addChat('Near', `Ate ${foodName} for +${actual} HP.`);
          break;
        }
      }
    }
    if (state.buffs.accuracySec <= 0 && (state.bag['Accuracy Draught'] || 0) > 0) {
      state.bag['Accuracy Draught'] -= 1;
      state.buffs.accuracySec = 60;
      spawnPopup('+25% Hit (60s)', '#fda4af');
      addChat('Near', 'Drank Accuracy Draught (+25% Hit for 60s).');
    }
  } else if (mode === 'gather') {
    if (state.buffs.hasteSec <= 0 && (state.bag['Haste Tonic'] || 0) > 0) {
      state.bag['Haste Tonic'] -= 1;
      state.buffs.hasteSec = 60;
      spawnPopup('+20% Haste (60s)', '#5eead4');
      addChat('Near', 'Drank Haste Tonic (+20% Gather Speed for 60s).');
    }
  }
}

function getTierLabel(tier) {
  const idx = Math.max(0, Math.min(TIER_NAMES.length - 1, tier - 1));
  return `T${tier} ${TIER_NAMES[idx]}`;
}

function getActiveOffenseSkillLv() {
  if (state.combatStyle === 'Range') return getSkillLv('Range');
  if (state.combatStyle === 'Magic') return getSkillLv('Magic');
  return getSkillLv('Attack');
}

function getGearStats() {
  const prayerMult = state.prayerActive ? 1.25 : 1;
  const accuracyMult = state.buffs.accuracySec > 0 ? 1.25 : 1;
  const offenseLv = getActiveOffenseSkillLv();
  const defenseLv = getSkillLv('Defense');
  const offenseMastery =
    state.combatStyle === 'Range'
      ? getMasteryPerkBonus('Range')
      : state.combatStyle === 'Magic'
        ? getMasteryPerkBonus('Magic')
        : getMasteryPerkBonus('Attack');

  const hitBonus = Math.round(
    (state.gear.weaponTier * 5 + (state.gear.offhandTier - 1) * 3 + offenseLv * 0.45) *
      prayerMult *
      accuracyMult *
      (1 + offenseMastery)
  );
  const defenseBonus = Math.round(
    (state.gear.armorTier * 5 + (state.gear.offhandTier - 1) * 2 + defenseLv * 0.4) * prayerMult
  );
  const xpBoostPct = (state.gear.ringTier - 1) * 10;
  return { hitBonus, defenseBonus, xpBoostPct };
}

function equipBagItem(itemName) {
  const spec = EQUIPPABLE_ITEMS[itemName];
  if (!spec || (state.bag[itemName] || 0) <= 0) return;

  if (spec.reqSkill && spec.reqLv) {
    const curLv = getSkillLv(spec.reqSkill);
    if (curLv < spec.reqLv) {
      addChat('World', `Cannot equip ${itemName}: requires ${spec.reqSkill} Lv ${spec.reqLv} (You: Lv ${curLv}).`);
      spawnPopup(`Need ${spec.reqSkill} Lv ${spec.reqLv}`, '#f87171');
      return;
    }
  }

  state.gear[spec.slot] = spec.tier;
  if (spec.slot === 'weaponTier') state.gear.weaponName = itemName;
  if (spec.slot === 'armorTier') state.gear.armorName = itemName;
  if (spec.slot === 'offhandTier') state.gear.offhandName = itemName;
  if (spec.slot === 'ringTier') state.gear.ringName = itemName;
  if (spec.slot === 'pickaxeTier') state.gear.pickaxeName = itemName;
  if (spec.slot === 'hatchetTier') state.gear.hatchetName = itemName;

  recalculateMaxHp();
  saveProgress();
  addChat('Near', `Equipped ${itemName} (${getTierLabel(spec.tier)}) — style stays ${state.combatStyle}.`);
  syncHud();
}

function salvageBagItem(itemName) {
  const spec = EQUIPPABLE_ITEMS[itemName];
  if (!spec || (state.bag[itemName] || 0) <= 0) return;
  state.bag[itemName] -= 1;
  const shards = Math.max(1, spec.tier * 2);
  addItemToBag('Upgrade Shard', shards);
  awardSkillXp('Smithing', spec.tier * 20);
  addChat('Near', `Salvaged ${itemName} for +${shards} Upgrade Shards.`);
  saveProgress();
  syncHud();
}

function dropBagItem(itemName) {
  const owned = state.bag[itemName] || 0;
  if (owned <= 0) return;
  state.bag[itemName] -= 1;
  if (DISAPPEAR_ON_DROP_ITEMS.has(itemName)) {
    spawnPopup(`${itemName} vanished`, '#94a3b8');
    addChat('Near', `Dropped ${itemName} — untradeable starter item disappeared.`);
  } else {
    const { area } = getCurrentArea();
    addGroundLoot(area.id, itemName, 1, state.player.x, state.player.y);
    spawnPopup(`Dropped ${itemName}`, '#cbd5e1');
  }
  saveProgress();
  syncHud();
}

function savePreset(styleName) {
  state.presets[styleName] = {
    combatStyle: styleName,
    gear: { ...state.gear }
  };
  saveProgress();
  addChat('Near', `Saved ${styleName} gear loadout preset.`);
  renderDrawerContent();
}

function loadPreset(styleName) {
  const p = state.presets[styleName];
  if (!p) {
    state.combatStyle = styleName;
    updateCombatStyleButtons();
    updateAbilityButtons();
    addChat('Near', `Switched style to ${styleName} (no saved preset yet).`);
    return;
  }
  state.combatStyle = p.combatStyle;
  state.gear = { ...state.gear, ...p.gear };
  updateCombatStyleButtons();
  updateAbilityButtons();
  recalculateMaxHp();
  saveProgress();
  addChat('Near', `Loaded ${styleName} gear preset!`);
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
  awardSkillXp(rec.skill, totalXp);
  addChat('World', `Created ${totalOut}x ${rec.outItem} (+${totalXp} ${rec.skill} XP).`);
  saveProgress();
  syncHud();
}

function resolveActiveNode(areaId, action) {
  const nearbyPool = getInRadiusNodePool(action);
  if (nearbyPool.length > 0) {
    const chosen = nearbyPool[0];
    state.targetNodeId = chosen.id;
    state.lockedTarget = true;
    return chosen;
  }

  const pool = getNodesForAreaAction(areaId, action);
  if (pool.length === 0) return null;

  let chosen = pool.find((n) => n.id === state.targetNodeId);
  if (!chosen || !checkNodeRequirements(chosen, action).ok) {
    const unlocked = pool.filter((n) => checkNodeRequirements(n, action).ok);
    const list = unlocked.length > 0 ? unlocked : pool;
    list.sort((a, b) => distToPlayer(a) - distToPlayer(b));
    chosen = list[0];
  }
  state.targetNodeId = chosen.id;
  state.lockedTarget = true;
  return chosen;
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

  const procChance = node.isHotspot ? 0.28 : 0.18;
  const doubleProc = Math.random() < procChance;
  const yieldQty =
    (actionName === 'Fishing' ? 1 : 1 + Math.floor((toolTier - 1) / 3)) * (doubleProc ? 2 : 1);
  const xpMult = (doubleProc ? 1.5 : 1) * (node.isHotspot ? 1.35 : 1);
  const xpGain = Math.round(
    ((actionName === 'Fishing' ? node.xp || 25 : (node.xp || 26) + (toolTier - 1) * 10)) * xpMult
  );

  addGroundLoot(area.id, node.item, yieldQty, node.x, node.y);

  if (Math.random() < 0.15) {
    addGroundLoot(area.id, 'Rune Essence', 1, node.x, node.y);
    spawnPopup(`+${yieldQty} ${node.item} +1 Essence!`, '#7dd3fc', node.x, node.y - 34);
  } else {
    spawnPopup(
      doubleProc ? `DOUBLE +${yieldQty} ${node.item}!` : `+${yieldQty} ${node.item}`,
      doubleProc ? '#facc15' : actionName === 'Fishing' ? '#22d3ee' : '#38b26f',
      node.x,
      node.y - 24
    );
  }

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
    state.lockedTarget = true;
    addChat('Near', `${node.label} depleted! Staying at spot (${NODE_RESPAWN_SEC}s respawn).`);
  }
}

function stepGatherLoop(dtMs) {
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

  const reqCheck = checkNodeRequirements(node, state.actionName);
  if (!reqCheck.ok) {
    state.running = false;
    state.actionName = null;
    state.gatherProgressMs = 0;
    addChat('World', `${node.label}: ${reqCheck.reason}`);
    return;
  }

  tryAutoConsumeConsumables('gather');

  const nState = getNodeState(node);
  if (state.actionName !== 'Fishing' && nState.respawnSec > 0) {
    state.gatherProgressMs = 0;
    return;
  }

  if (!isNextToNode(node)) {
    state.gatherProgressMs = 0;
    if (!state.player.moving) {
      walkNextTo(node, STAND_NEXT_STOP_DIST);
    }
    return;
  }

  const swingMs = getNodeSwingMs(node, state.actionName);
  state.gatherProgressMs += dtMs;
  if (state.gatherProgressMs >= swingMs) {
    state.gatherProgressMs = 0;
    completeGatherCycle(area, state.actionName, node);
  }
}

function walkTo(wx, wy) {
  const clamped = clampToPlayableBounds(wx, wy, 0);
  state.player.targetX = clamped.x;
  state.player.targetY = clamped.y;
  state.player.moving = true;
}

function openBestiaryCodex() {
  if (!modalBackdrop || !modalTitle || !modalBody) return;
  modalTitle.textContent = 'Bestiary & 3 Continent Maps (T1–T8)';

  modalBody.innerHTML = `
    <div style="font-weight:700;color:#e5b84b;font-size:12px;margin-bottom:6px;">3 Maps Split Across Tiers 1–8 (24 Map 1 Pockets • 9 Skill Camps • 12 Bridges)</div>
    <div style="display:flex;flex-direction:column;gap:5px;margin-bottom:12px;">
      ${TIER_MOB_TEMPLATES.map((m) => {
        const drops = [m.lootItem, ...(m.gearDrops || [])].join(', ');
        const mapName = m.tier <= 3 ? 'Map 1 (T1–T3)' : m.tier <= 6 ? 'Map 2 (T4–T6)' : 'Map 3 (T7–T8)';
        return `
          <div style="padding:7px 9px;border-radius:8px;background:#16202c;border:1px solid #2c3b4e;font-size:11px;">
            <div style="display:flex;justify-content:space-between;font-weight:700;color:#f8fafc;">
              <span>${m.name} (T${m.tier} • ${mapName})</span>
              <span style="color:#e5b84b;">Combat Lv ${m.reqCombatLv}+</span>
            </div>
            <div style="color:#94a3b8;margin-top:2px;">HP: ${m.hp} • Drops: ${drops} & ${m.goldBase}g+</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  modalBackdrop.classList.remove('hidden');
}

function openSkillInspector(skillName) {
  if (!modalBackdrop || !modalTitle || !modalBody) return;
  const skill = state.skills.find((s) => s.name === skillName);
  if (!skill) return;
  const needed = xpRequiredForLevel(skill.lv);
  const unlocks = SKILL_UNLOCKS[skill.name] || [];

  modalTitle.textContent = `${skill.name} (Lv ${skill.lv}/${skill.maxLv})`;
  modalBody.innerHTML = `
    <div style="margin-bottom:10px;padding:8px 10px;border-radius:8px;background:#16202c;border:1px solid #2c3b4e;">
      <div style="font-size:12px;color:#94a3b8;">Current Progress</div>
      <div style="font-weight:700;color:#e5b84b;margin-top:2px;">${skill.xp.toLocaleString()} / ${needed.toLocaleString()} XP (Total: ${skill.totalXp.toLocaleString()} XP)</div>
    </div>
    <div style="font-weight:700;color:#f1f5f9;margin-bottom:6px;font-size:13px;">Unlocks & Gear Requirements</div>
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
    'display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:8px;background:#16202c;border:1px solid #2c3b4e;font-size:11px;font-weight:700;color:#e5b84b;';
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
  if (!drawerBody || state.activeTab !== 'skills' || drawer?.classList.contains('hidden')) return;
  const savedScroll = drawerBody.scrollTop;

  if (!skillsContainerEl || !drawerBody.contains(skillsContainerEl)) {
    drawerBody.innerHTML = '';
    drawerBody.appendChild(buildSkillsView());
  }

  const totalXp = state.skills.reduce((sum, s) => sum + s.totalXp, 0);
  if (skillsSummaryEl) {
    skillsSummaryEl.innerHTML = `<span>Combat Lv: ${state.combatLv}/250</span><span>Skill Lv: ${state.totalSkillLv}</span><span>XP: ${totalXp.toLocaleString()}</span>`;
  }

  for (const s of state.skills) {
    const refs = skillCardCache.get(s.name);
    if (!refs) continue;
    const needed = xpRequiredForLevel(s.lv);
    const pct = s.lv >= s.maxLv ? 100 : Math.min(100, Math.round((s.xp / needed) * 100));
    refs.lvEl.textContent = `Lv ${s.lv}/${s.maxLv}`;
    refs.xpLine.textContent = `${s.xp.toLocaleString()} / ${needed.toLocaleString()} XP`;
    refs.barFill.style.width = `${pct}%`;
  }

  drawerBody.scrollTop = savedScroll;
}

function renderItemBadge25D(itemName) {
  const ic = ITEM_ICONS[itemName] || { glyph: '•', bg: '#1e293b', fg: '#e2e8f0', cat: 'Materials' };
  return `<span style="display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:6px;background:${ic.bg};color:${ic.fg};font-size:12px;font-weight:700;margin-right:8px;border:1px solid rgba(255,255,255,0.14);">${ic.glyph}</span>`;
}

function renderRsGearSlot(slotTitle, itemText, statText) {
  return `
    <div style="padding:7px 8px;border-radius:8px;background:#16202c;border:1px solid #384b63;text-align:center;color:#f8fafc;">
      <div style="font-size:9px;letter-spacing:0.04em;text-transform:uppercase;color:#94a3b8;font-weight:700;">${slotTitle}</div>
      <div style="font-size:11px;font-weight:700;color:#e5b84b;margin-top:2px;">${itemText}</div>
      <div style="font-size:10px;color:#38b26f;margin-top:1px;">${statText}</div>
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
    const eatPct = Math.round((state.autoEatThreshold || 0.6) * 100);

    drawerBody.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
        <span class="sub-text">Combat Lv <strong>${state.combatLv}/250</strong> • HP <strong>${state.hp}/${state.maxHp}</strong></span>
        <span class="sub-text">Gold: <strong style="color:#e5b84b;">${state.gold}g</strong></span>
      </div>
      <div class="sub-text" style="margin-bottom:6px;">
        Atk <strong>${getSkillLv('Attack')}</strong> • Def <strong>${getSkillLv('Defense')}</strong> • Rng <strong>${getSkillLv('Range')}</strong> • Mag <strong>${getSkillLv('Magic')}</strong> • Style: <strong>${state.combatStyle}</strong>
      </div>
      <div class="sub-text" style="margin-bottom:8px;">Zone: <strong>${zone.name}</strong> — ${area.name} (${area.tierRange || ''})</div>

      <div style="display:flex;gap:6px;margin-bottom:8px;">
        <button id="toggle-autoeat-btn" type="button" style="flex:1;padding:6px 8px;border-radius:7px;border:1px solid #22c55e;background:#14532d;color:#86efac;font-weight:700;font-size:11px;">
          Auto-Eat: ${eatPct}% HP
        </button>
        <button id="toggle-autocounter-btn" type="button" style="flex:1;padding:6px 8px;border-radius:7px;border:1px solid ${state.autoCounterStyle ? '#e5b84b' : '#384b63'};background:${state.autoCounterStyle ? '#3f2e18' : '#1b2532'};color:${state.autoCounterStyle ? '#fde047' : '#94a3b8'};font-weight:700;font-size:11px;">
          Restyle: ${state.autoCounterStyle ? 'ON (Tap)' : 'OFF (Tap)'}
        </button>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span style="font-weight:700;font-size:12px;color:#e5b84b;">Equipped Gear (Mixed Slots Allowed)</span>
        <div style="display:flex;gap:4px;">
          ${COMBAT_STYLES.map(
            (st) => `
              <button data-loadpreset="${st}" type="button" style="padding:3px 6px;border-radius:5px;border:1px solid #384b63;background:#1b2532;color:#cbd5e1;font-size:10px;font-weight:700;">${st}</button>
            `
          ).join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:8px;">
        ${renderRsGearSlot('Weapon', `${state.gear.weaponName || getTierLabel(state.gear.weaponTier)} (T${state.gear.weaponTier})`, `+${hitBonus} Hit`)}
        ${renderRsGearSlot('Armor', `${state.gear.armorName || getTierLabel(state.gear.armorTier)} (T${state.gear.armorTier})`, `+${defenseBonus} Def`)}
        ${renderRsGearSlot('Off-Hand', `${state.gear.offhandName || getTierLabel(state.gear.offhandTier)} (T${state.gear.offhandTier})`, `+${(state.gear.offhandTier - 1) * 3} Style`)}
        ${renderRsGearSlot('Ring', `${state.gear.ringName || getTierLabel(state.gear.ringTier)} (T${state.gear.ringTier})`, `+${xpBoostPct}% XP`)}
        ${renderRsGearSlot('Pickaxe', `${state.gear.pickaxeName || getTierLabel(state.gear.pickaxeTier)} (T${state.gear.pickaxeTier})`, `${pickYield}x Ore`)}
        ${renderRsGearSlot('Hatchet', `${state.gear.hatchetName || getTierLabel(state.gear.hatchetTier)} (T${state.gear.hatchetTier})`, `${axeYield}x Logs`)}
      </div>

      <div style="display:flex;gap:4px;margin-bottom:8px;">
        ${COMBAT_STYLES.map(
          (st) => `
            <button data-savepreset="${st}" type="button" style="flex:1;padding:4px 6px;border-radius:6px;border:1px solid #2c3b4e;background:#16202c;color:#94a3b8;font-size:10px;font-weight:700;">Save ${st} Set</button>
          `
        ).join('')}
      </div>

      <div style="padding:7px 9px;border-radius:8px;background:#16202c;border:1px solid #2c3b4e;margin-bottom:10px;font-size:11px;color:#f8fafc;">
        <strong>Slayer Task (Streak ${state.slayerStreak}):</strong> ${state.slayerTask.kills}/${state.slayerTask.targetCount} ${state.slayerTask.label} • Reward: +${state.slayerTask.bonusXp} Slayer XP, +${state.slayerTask.bonusGold}g, ${state.slayerTask.bonusQty}x ${state.slayerTask.bonusItem}
      </div>

      <div style="font-weight:700;font-size:12px;color:#e5b84b;margin-top:8px;">Smithing, Fletching, Cooking & Brewing</div>
      ${PRODUCTION_RECIPES.map((rec) => {
        const ok1 = rec.canCraft(state.bag, 1);
        const ok5 = rec.canCraft(state.bag, 5);
        const isPinned = state.pinnedRecipeId === rec.id;
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:7px 9px;border-radius:8px;background:#16202c;border:1px solid ${isPinned ? '#e5b84b' : '#2c3b4e'};margin-top:6px;">
            <div>
              <div style="font-weight:700;font-size:12px;color:#f8fafc;">${rec.title} <span style="color:#94a3b8;font-size:10px;">(${rec.skill})</span></div>
              <div style="font-size:11px;color:#94a3b8;">${rec.costText} • +${rec.xp} XP</div>
            </div>
            <div style="display:flex;gap:4px;">
              <button data-pinrecipe="${rec.id}" type="button" style="padding:6px 7px;border-radius:7px;border:1px solid #38bdf8;background:${isPinned ? '#0c4a6e' : '#1b2532'};color:#bae6fd;font-weight:700;font-size:10px;">${isPinned ? 'Pinned' : 'Pin'}</button>
              <button data-craft="${rec.id}" data-count="1" type="button" ${ok1 ? '' : 'disabled'} style="padding:6px 9px;border:none;border-radius:7px;background:${ok1 ? '#e5b84b' : '#334155'};color:${ok1 ? '#0f172a' : '#64748b'};font-weight:700;font-size:11px;">
                Make
              </button>
              <button data-craft="${rec.id}" data-count="5" type="button" ${ok5 ? '' : 'disabled'} style="padding:6px 8px;border:none;border-radius:7px;background:${ok5 ? '#38b26f' : '#263244'};color:${ok5 ? '#071926' : '#64748b'};font-weight:700;font-size:11px;">
                x5
              </button>
            </div>
          </div>
        `;
      }).join('')}
    `;

    document.getElementById('toggle-autoeat-btn')?.addEventListener('click', () => {
      const steps = [0.4, 0.6, 0.8];
      const nextIdx = (steps.indexOf(state.autoEatThreshold) + 1) % steps.length;
      state.autoEatThreshold = steps[nextIdx];
      saveProgress();
      renderDrawerContent();
    });

    document.getElementById('toggle-autocounter-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.autoCounterStyle = !state.autoCounterStyle;
      saveProgress();
      addChat(
        'Near',
        `Restyle ${state.autoCounterStyle ? 'enabled — tap Restyle or style buttons anytime' : 'disabled — combat style stays on your chosen style until tapped'}.`
      );
      renderDrawerContent();
    });

    drawerBody.querySelectorAll('[data-pinrecipe]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rid = btn.dataset.pinrecipe;
        state.pinnedRecipeId = state.pinnedRecipeId === rid ? null : rid;
        updatePinnedRecipePill();
        saveProgress();
        renderDrawerContent();
      });
    });

    drawerBody.querySelectorAll('[data-savepreset]').forEach((btn) => {
      btn.addEventListener('click', () => savePreset(btn.dataset.savepreset));
    });
    drawerBody.querySelectorAll('[data-loadpreset]').forEach((btn) => {
      btn.addEventListener('click', () => loadPreset(btn.dataset.loadpreset));
    });
    drawerBody.querySelectorAll('[data-craft]').forEach((btn) => {
      btn.addEventListener('click', () =>
        runProductionRecipe(btn.dataset.craft, Number(btn.dataset.count) || 1)
      );
    });
  } else if (state.activeTab === 'bag') {
    const filters = ['All', 'Materials', 'Gear', 'Consumables'];
    const entries = Object.entries(state.bag).filter(([item, qty]) => {
      if (qty <= 0) return false;
      if (state.bagFilter === 'All') return true;
      const cat = ITEM_ICONS[item]?.cat || 'Materials';
      return cat === state.bagFilter;
    });

    drawerBody.innerHTML = `
      <div style="display:flex;gap:4px;margin-bottom:8px;flex-wrap:wrap;">
        ${filters
          .map((f) => {
            const active = state.bagFilter === f;
            return `<button data-bagfilter="${f}" type="button" style="padding:4px 8px;border-radius:6px;border:1px solid ${active ? '#e5b84b' : '#2c3b4e'};background:${active ? '#e5b84b' : '#16202c'};color:${active ? '#0f172a' : '#cbd5e1'};font-weight:700;font-size:11px;">${f}</button>`;
          })
          .join('')}
      </div>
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
          ? `<div class="sub-text">No items in ${state.bagFilter}.</div>`
          : entries
              .map(([item, qty]) => {
                const healVal = FOOD_HEAL_VALUES[item];
                const eqSpec = EQUIPPABLE_ITEMS[item];
                const isUntradeable = UNTRADEABLE_ITEMS.has(item);
                const vanishesOnDrop = DISAPPEAR_ON_DROP_ITEMS.has(item);
                let actionBtn = '';
                if (healVal) {
                  actionBtn = `<div style="display:flex;gap:4px;"><button data-eat="${item}" type="button" style="padding:3px 8px;border:none;border-radius:6px;background:#38b26f;color:#071926;font-weight:700;font-size:11px;">Eat (+${healVal} HP)</button><button data-dropitem="${item}" type="button" style="padding:3px 7px;border:1px solid #475569;border-radius:6px;background:#1e293b;color:#cbd5e1;font-weight:700;font-size:10px;">${vanishesOnDrop ? 'Drop (Vanish)' : 'Drop'}</button></div>`;
                } else if (eqSpec) {
                  const shardGain = Math.max(1, eqSpec.tier * 2);
                  const isEquipped =
                    state.gear.weaponName === item ||
                    state.gear.armorName === item ||
                    state.gear.offhandName === item ||
                    state.gear.ringName === item ||
                    state.gear.pickaxeName === item ||
                    state.gear.hatchetName === item;
                  const reqOk = !eqSpec.reqSkill || getSkillLv(eqSpec.reqSkill) >= (eqSpec.reqLv || 1);
                  const eqLabel = isEquipped
                    ? 'Equipped'
                    : reqOk
                      ? `Equip T${eqSpec.tier}`
                      : `Lv${eqSpec.reqLv} ${eqSpec.reqSkill.slice(0, 3)}`;
                  actionBtn = `<div style="display:flex;gap:4px;"><button data-equip="${item}" type="button" style="padding:3px 8px;border:none;border-radius:6px;background:${isEquipped ? '#38b26f' : reqOk ? '#e5b84b' : '#334155'};color:${isEquipped || reqOk ? '#0f172a' : '#94a3b8'};font-weight:700;font-size:11px;">${eqLabel}</button><button data-salvage="${item}" type="button" style="padding:3px 7px;border:1px solid #818cf8;border-radius:6px;background:#1e1b4b;color:#c7d2fe;font-weight:700;font-size:10px;">Salvage (+${shardGain}❖)</button></div>`;
                } else {
                  actionBtn = `<button data-dropitem="${item}" type="button" style="padding:3px 7px;border:1px solid #475569;border-radius:6px;background:#1e293b;color:#cbd5e1;font-weight:700;font-size:10px;">Drop</button>`;
                }
                const tag = isUntradeable
                  ? `<span style="margin-left:5px;font-size:9px;padding:1px 5px;border-radius:4px;background:#3f2e18;color:#fde047;">Untradeable</span>`
                  : '';
                return `<div class="sub-text" style="display:flex;align-items:center;justify-content:space-between;padding:4px 0;"><span style="display:flex;align-items:center;">${renderItemBadge25D(item)}<strong>${item}</strong>: ${qty}${tag}</span>${actionBtn}</div>`;
              })
              .join('')
      }
    `;

    drawerBody.querySelectorAll('[data-bagfilter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bagFilter = btn.dataset.bagfilter;
        saveProgress();
        renderDrawerContent();
      });
    });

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

    drawerBody.querySelectorAll('[data-equip]').forEach((btn) => {
      btn.addEventListener('click', () => equipBagItem(btn.dataset.equip));
    });

    drawerBody.querySelectorAll('[data-salvage]').forEach((btn) => {
      btn.addEventListener('click', () => salvageBagItem(btn.dataset.salvage));
    });

    drawerBody.querySelectorAll('[data-dropitem]').forEach((btn) => {
      btn.addEventListener('click', () => dropBagItem(btn.dataset.dropitem));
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
    const matTotalGold = MARKET_ITEMS.filter((m) => m.isMat && !UNTRADEABLE_ITEMS.has(m.item)).reduce(
      (sum, m) => sum + (state.bag[m.item] || 0) * m.price,
      0
    );

    drawerBody.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <span class="sub-text">Gold Balance: <strong>${state.gold}g</strong></span>
        <button id="sell-all-mats-btn" type="button" ${matTotalGold > 0 ? '' : 'disabled'} style="padding:6px 10px;border:none;border-radius:7px;background:${matTotalGold > 0 ? '#38b26f' : '#334155'};color:${matTotalGold > 0 ? '#071926' : '#64748b'};font-weight:700;font-size:11px;">
          Sell All Mats (+${matTotalGold}g)
        </button>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">
        ${MARKET_ITEMS.map((m) => {
          const owned = state.bag[m.item] || 0;
          const blocked = UNTRADEABLE_ITEMS.has(m.item);
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 9px;border-radius:8px;background:#16202c;border:1px solid #2c3b4e;">
              <div>
                <div style="font-weight:700;font-size:12px;color:#f8fafc;">${m.item} <span style="color:#94a3b8;font-size:11px;">(In Bag: ${owned})</span></div>
                <div style="font-size:11px;color:${blocked ? '#f87171' : '#e5b84b'};">${blocked ? 'Untradeable' : `${m.price}g each`}</div>
              </div>
              <div style="display:flex;gap:5px;">
                <button data-sell="${m.item}" data-price="${m.price}" data-all="0" type="button" ${owned > 0 && !blocked ? '' : 'disabled'} style="padding:6px 9px;border:none;border-radius:7px;background:${owned > 0 && !blocked ? m.bg : '#334155'};color:${owned > 0 && !blocked ? m.fg : '#64748b'};font-weight:700;font-size:11px;">Sell 1</button>
                <button data-sell="${m.item}" data-price="${m.price}" data-all="1" type="button" ${owned > 0 && !blocked ? '' : 'disabled'} style="padding:6px 9px;border:none;border-radius:7px;background:${owned > 0 && !blocked ? '#e5b84b' : '#263244'};color:${owned > 0 && !blocked ? '#0f172a' : '#64748b'};font-weight:700;font-size:11px;">Sell All</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('sell-all-mats-btn')?.addEventListener('click', () => {
      let earned = 0;
      for (const m of MARKET_ITEMS) {
        if (!m.isMat || UNTRADEABLE_ITEMS.has(m.item)) continue;
        const owned = state.bag[m.item] || 0;
        if (owned > 0) {
          earned += owned * m.price;
          state.bag[m.item] = 0;
        }
      }
      if (earned > 0) {
        state.gold += earned;
        saveProgress();
        addChat('World', `Sold all gathering materials for +${earned}g!`);
        renderDrawerContent();
      }
    });

    drawerBody.querySelectorAll('[data-sell]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.dataset.sell;
        if (UNTRADEABLE_ITEMS.has(item)) {
          addChat('World', `${item} is untradeable and cannot be sold on the market.`);
          return;
        }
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
    const encodedSave = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    drawerBody.innerHTML = `
      <p class="sub-text">IdleMMO v49 • map_1_verdant_frontier (5400x5400) • Body: <strong>${state.characterBody}</strong> • Slayer Streak: <strong>${state.slayerStreak}</strong></p>
      <p class="sub-text">Combat Lv Cap 250 • Skills Cap 120 • 24 Map 1 Pockets • 9 Skill Camps • 12 Bridges</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">
        <button id="open-codex-menu-btn" type="button" style="padding:8px 12px;border:none;border-radius:8px;background:#0c4a6e;color:#bae6fd;font-weight:700;">Bestiary & 3 Maps Codex</button>
        <button id="reset-town-btn" type="button" style="padding:8px 12px;border:none;border-radius:8px;background:#233042;color:#f1f5f9;font-weight:700;">Return to Sunveil Town</button>
        <button id="wipe-save-btn" type="button" style="padding:8px 12px;border:none;border-radius:8px;background:#7f1d1d;color:#fecaca;font-weight:700;">Reset Save</button>
      </div>
      <div style="margin-top:10px;padding:8px;border-radius:8px;background:#16202c;border:1px solid #2c3b4e;">
        <div style="font-size:11px;font-weight:700;color:#e5b84b;margin-bottom:4px;">Save Backup Code</div>
        <textarea id="save-backup-box" rows="2" style="width:100%;font-size:10px;background:#0f172a;color:#cbd5e1;border:1px solid #334155;border-radius:6px;padding:5px;">${encodedSave}</textarea>
        <button id="import-save-btn" type="button" style="margin-top:6px;padding:6px 10px;border:none;border-radius:7px;background:#38b26f;color:#071926;font-weight:700;font-size:11px;">Import Backup Code</button>
      </div>
    `;
    document.getElementById('import-save-btn')?.addEventListener('click', () => {
      const rawCode = document.getElementById('save-backup-box')?.value.trim();
      if (!rawCode) return;
      try {
        const parsed = JSON.parse(decodeURIComponent(escape(atob(rawCode))));
        localStorage.setItem(SAVE_KEY, JSON.stringify({ ...parsed, lastSeenMs: Date.now() }));
        location.reload();
      } catch {
        addChat('World', 'Invalid backup code.');
      }
    });
    document.getElementById('open-codex-menu-btn')?.addEventListener('click', () => openBestiaryCodex());
    document.getElementById('reset-town-btn')?.addEventListener('click', () => {
      state.zoneId = 'sunveil_realms';
      state.areaId = 'sunveil_town';
      state.running = false;
      state.actionName = null;
      state.lockedTarget = true;
      state.gatherProgressMs = 0;
      state.cameraPanX = 0;
      state.cameraPanY = 0;
      state.hp = state.maxHp;
      syncMobsForArea(state.areaId);
      resetPlayerToSpawn();
      saveProgress();
      drawer?.classList.add('hidden');
      navTabs.forEach((b) => b.classList.remove('active'));
      state.activeTab = null;
      syncHud();
    });
    document.getElementById('wipe-save-btn')?.addEventListener('click', () => {
      wipeAllSaves();
      location.reload();
    });
  }
}

function syncHud() {
  const { area } = getCurrentArea();
  const isSkillingOnly = SKILLING_AREA_IDS.has(area.id);
  const inSafeHub = area.safe || isInSpawnSafeZone();
  if (isSkillingOnly && state.areaMobs.length > 0) {
    state.areaMobs = [];
    state.targetMobId = null;
  }

  updateActivityButtons();
  updateQuickUseButtons();
  updatePinnedRecipePill();
  if (areaLabel) areaLabel.textContent = `${area.name}${area.tierRange ? ` (${area.tierRange})` : ''}`;
  if (playersHere) {
    const roomCount = getSimulatedRoomCount(area.id);
    if (!isSkillingOnly && state.areaMobs.length > 0) {
      const aliveMobs = state.areaMobs.filter((m) => m.respawnSec <= 0).length;
      playersHere.textContent = `Players here: ${roomCount} • Mobs: ${aliveMobs}/${state.areaMobs.length}`;
    } else {
      playersHere.textContent = `Players here: ${roomCount} • Safe Hub`;
    }
  }
  if (activeStatus) {
    const isCombat = isCombatModeActive();
    const mob = getActiveMob();
    if (state.running && state.actionName) {
      if (isCombat && mob) {
        const slayerTag =
          state.actionName === 'Bounty Hunt'
            ? ` [${state.slayerTask.kills}/${state.slayerTask.targetCount}]`
            : '';
        if (mob.respawnSec > 0) {
          activeStatus.textContent = `Holding spot (${mob.respawnSec}s)${slayerTag}`;
        } else if (!isNextToMob(mob)) {
          activeStatus.textContent = `Moving into range (${mob.name})...`;
        } else {
          activeStatus.textContent = `${mob.name}${slayerTag} (${mob.hp}/${mob.maxHp})`;
        }
      } else {
        const actToUse =
          state.actionName === 'Combat' || state.actionName === 'Bounty Hunt'
            ? state.selectedActivity === 'Combat'
              ? 'Woodcutting'
              : state.selectedActivity
            : state.actionName;
        const target = resolveActiveNode(area.id, actToUse);
        if (!target) {
          activeStatus.textContent = `No ${actToUse} here`;
        } else {
          const nState = getNodeState(target);
          const swingMs = getNodeSwingMs(target, actToUse);
          const secLeft = Math.max(0, (swingMs - state.gatherProgressMs) / 1000).toFixed(1);
          const hotTag = target.isHotspot ? ' • SURGE' : '';
          if (actToUse !== 'Fishing' && nState.respawnSec > 0) {
            activeStatus.textContent = `Waiting • ${target.item} (${nState.respawnSec}s)`;
          } else if (!isNextToNode(target)) {
            activeStatus.textContent = `Walking to ${target.item}...`;
          } else if (actToUse === 'Fishing') {
            activeStatus.textContent = `Fishing • ${target.item}${hotTag} (${secLeft}s)`;
          } else {
            activeStatus.textContent = `${actToUse} • ${nState.chargesLeft} left${hotTag} (${secLeft}s)`;
          }
        }
      }
    } else if (state.player.moving) {
      activeStatus.textContent = 'Walking...';
    } else if (inSafeHub) {
      activeStatus.textContent = `Safe Hub (${SPAWN_SAFE_RADIUS}px) • HP ${state.hp}/${state.maxHp}`;
    } else {
      activeStatus.textContent = `Selected: ${state.selectedActivity} • HP ${state.hp}/${state.maxHp}`;
    }
  }

  if (primaryBtn) {
    if (area.safe) {
      primaryBtn.disabled = true;
      primaryBtn.textContent = 'Safe in Town';
    } else {
      primaryBtn.disabled = false;
      const actLabel =
        isSkillingOnly && state.selectedActivity === 'Combat'
          ? 'Woodcutting'
          : state.actionName || state.selectedActivity;
      primaryBtn.textContent = state.running ? `Stop ${actLabel}` : `Start ${actLabel}`;
    }
  }

  const trackedSkillName =
    state.combatStyle === 'Range'
      ? 'Range'
      : state.combatStyle === 'Magic'
        ? 'Magic'
        : state.combatXpFocus === 'Defense'
          ? 'Defense'
          : 'Attack';
  const trackedSkill = state.skills.find((s) => s.name === trackedSkillName) || state.skills[0];
  const needed = xpRequiredForLevel(trackedSkill.lv);
  const pct =
    trackedSkill.lv >= trackedSkill.maxLv
      ? 100
      : Math.min(100, Math.round((trackedSkill.xp / needed) * 100));
  if (xpFill) xpFill.style.width = `${pct}%`;
  if (xpText) {
    xpText.textContent = `Combat Lv ${state.combatLv} (${trackedSkillName} ${trackedSkill.lv}) • HP ${state.hp}/${state.maxHp}`;
  }

  if (state.activeTab && drawer && !drawer.classList.contains('hidden')) {
    renderDrawerContent();
  }
}

function drawPillTag25D(ctx, x, y, text, textColor = '#f8fafc', bgColor = 'rgba(15, 23, 42, 0.88)') {
  const zScale = 1 / Math.max(0.32, state.zoom);
  ctx.save();
  ctx.font = `bold ${Math.round(10 * zScale)}px system-ui, sans-serif`;
  const metrics = ctx.measureText(text);
  const padX = 6 * zScale;
  const boxW = Math.ceil(metrics.width + padX * 2);
  const boxH = 15 * zScale;
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(x - boxW / 2, y - boxH + 2 * zScale, boxW, boxH, 5 * zScale);
  ctx.fill();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
  ctx.lineWidth = 1 * zScale;
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y - 1 * zScale);
  ctx.restore();
}

function drawRiverAndBridges25D(ctx, area) {
  if (area.id === 'sunveil_town') return;

  drawRiverbankShoreline(ctx, VERDANT_RIVER_POINTS_PRIMARY, 96);
  drawRiverbankShoreline(ctx, VERDANT_RIVER_POINTS_SECONDARY, 84);

  for (const br of VERDANT_BRIDGE_CROSSINGS) {
    const halfSpan = 58;
    const ang = br.angle || 0;
    const p1 = {
      x: br.x - Math.cos(ang) * halfSpan,
      y: br.y - Math.sin(ang) * halfSpan
    };
    const p2 = {
      x: br.x + Math.cos(ang) * halfSpan,
      y: br.y + Math.sin(ang) * halfSpan
    };
    drawWoodenBridge(ctx, p1, p2, 48);
  }

  if (area.id === 'map_1_verdant') {
    ctx.save();
    ctx.translate(SPAWN_X, SPAWN_Y);

    ctx.strokeStyle = 'rgba(74, 222, 128, 0.72)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, SPAWN_SAFE_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    drawSpawnStoneEnclosure(ctx, { x: -190, y: -145, w: 380, h: 290 }, 'right');

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    drawPillTag25D(
      ctx,
      0,
      -(SPAWN_SAFE_RADIUS + 14),
      `Spawn & Bank Hub (${SPAWN_SAFE_RADIUS}px Safe Zone)`,
      '#fde047',
      'rgba(30, 41, 59, 0.94)'
    );
    ctx.restore();
  }
}

function drawTierSections25D(ctx, area) {
  if (area.id === 'sunveil_town') return;
  const sectors = getSectorsForArea(area.id);

  for (const sec of sectors) {
    const reqLv = sec.reqCombatLv;
    const unlocked = state.combatLv >= reqLv;

    ctx.save();
    ctx.translate(sec.x, sec.y + 10);
    ctx.scale(1, sec.tier === 2 ? 0.72 : 0.65);
    ctx.fillStyle = sec.patchColor || 'rgba(148, 163, 184, 0.16)';
    ctx.beginPath();
    ctx.arc(0, 0, sec.tier === 2 ? 860 : 680, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = unlocked ? sec.color : 'rgba(148, 163, 184, 0.5)';
    ctx.lineWidth = unlocked ? 3.5 : 2;
    ctx.setLineDash(unlocked ? [] : [8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, sec.tier === 2 ? 820 : 600, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    drawPillTag25D(
      ctx,
      sec.x,
      sec.y - (sec.tier === 2 ? 520 : 370),
      `${sec.name} • ${sec.biome} (Lv ${reqLv}+)`,
      '#fde047',
      'rgba(30, 41, 59, 0.94)'
    );
  }

  for (const camp of VERDANT_SKILL_CAMPS) {
    if (!sectors.some((s) => s.tier === camp.tier)) continue;
    drawPillTag25D(ctx, camp.x, camp.y - 115, 'Skilling Camp', '#fef08a', 'rgba(30, 41, 59, 0.9)');
  }

  for (const [tierKey, centers] of Object.entries(VERDANT_MOB_PACK_CENTERS)) {
    const tNum = Number(tierKey);
    if (!sectors.some((s) => s.tier === tNum)) continue;
    for (const c of centers) {
      drawPillTag25D(ctx, c.x, c.y - 102, 'Mob Pocket (x10)', '#fecaca', 'rgba(30, 41, 59, 0.9)');
    }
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
    ctx.strokeStyle = node.isHotspot ? '#facc15' : actionName === 'Fishing' ? '#22d3ee' : '#38b26f';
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
  if (node?.isHotspot) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 6, 22, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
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
    drawPillTag25D(ctx, 0, -10, `${nState.respawnSec}s`, '#cbd5e1');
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

  if (nState && typeof nState.chargesLeft === 'number' && (state.zoom >= 0.75 || isTarget)) {
    const reqOk = checkNodeRequirements(node, 'Woodcutting').ok;
    const tagText = reqOk
      ? `${node.isHotspot ? '⚡' : ''}T${node.tier}•${nState.chargesLeft}`
      : `Lv${node.reqSkillLv}`;
    drawPillTag25D(
      ctx,
      0,
      -34,
      tagText,
      node.isHotspot ? '#fde047' : reqOk ? '#f8fafc' : '#fca5a5'
    );
  }

  ctx.restore();
}

function drawRock25D(ctx, x, y, node = null, isTarget = false) {
  ctx.save();
  ctx.translate(x, y);

  const inReach = node && isNextToNode(node);
  if (node?.isHotspot) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 4, 22, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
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
    drawPillTag25D(ctx, 0, -9, `${nState.respawnSec}s`, '#cbd5e1');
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

  if (nState && typeof nState.chargesLeft === 'number' && (state.zoom >= 0.75 || isTarget)) {
    const reqOk = checkNodeRequirements(node, 'Mining').ok;
    const tagText = reqOk
      ? `${node.isHotspot ? '⚡' : ''}T${node.tier}•${nState.chargesLeft}`
      : `Lv${node.reqSkillLv}`;
    drawPillTag25D(
      ctx,
      0,
      -17,
      tagText,
      node.isHotspot ? '#fde047' : reqOk ? '#f8fafc' : '#fca5a5'
    );
  }

  ctx.restore();
}

function drawFishSpot25D(ctx, x, y, timeSec, node = null, isTarget = false) {
  ctx.save();
  ctx.translate(x, y);

  const inReach = node && isNextToNode(node);
  if (node?.isHotspot) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 4, 24, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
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

  if (node && (state.zoom >= 0.75 || isTarget)) {
    const reqOk = checkNodeRequirements(node, 'Fishing').ok;
    drawPillTag25D(
      ctx,
      0,
      -13,
      reqOk ? `${node.isHotspot ? '⚡' : ''}T${node.tier}` : `Lv${node.reqSkillLv}`,
      node.isHotspot ? '#fde047' : reqOk ? '#f8fafc' : '#fca5a5'
    );
  }

  ctx.restore();
}

function drawTownBuilding25D(ctx, b) {
  ctx.save();
  ctx.translate(b.x, b.y);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 26, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(-20, -10, 40, 20, 4);
  ctx.fill();
  ctx.strokeStyle = b.color;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = b.roof;
  ctx.beginPath();
  ctx.moveTo(-24, -10);
  ctx.lineTo(0, -24);
  ctx.lineTo(24, -10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-5, -2, 10, 12);

  drawPillTag25D(ctx, 0, -29, b.name, b.color);
  ctx.restore();
}

function drawRunicChest25D(ctx, chest, timeSec) {
  if (!chest || chest.areaId !== state.areaId) return;
  ctx.save();
  ctx.translate(chest.x, chest.y);
  if (!chest.available) {
    drawPillTag25D(ctx, 0, -10, `Chest ${chest.cooldownSec}s`, '#94a3b8');
    ctx.restore();
    return;
  }
  const glow = 0.75 + Math.sin(timeSec * 5) * 0.25;
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.roundRect(-12, -8, 24, 14, 3);
  ctx.fill();
  ctx.strokeStyle = `rgba(250, 204, 21, ${glow})`;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-2, -3, 4, 4);
  drawPillTag25D(ctx, 0, -18, 'Runic Chest', '#fde047');
  ctx.restore();
}

function drawZoneLandmark25D(ctx, areaId, timeSec) {
  ctx.save();
  if (areaId === 'sunveil_town') {
    for (const b of TOWN_LANDMARKS) {
      drawTownBuilding25D(ctx, b);
    }
    ctx.translate(SPAWN_X, SPAWN_Y + 135);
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
    drawPillTag25D(ctx, 0, -14, `${drop.qty}x ${drop.item}`, '#f8fafc');
    ctx.restore();
  }
}

function drawMob25D(ctx, mob, bobOffset = 0, isTarget = false) {
  ctx.save();
  ctx.translate(mob.x, mob.y + bobOffset);
  const scale = mob.isRare ? 1.15 : mob.tier >= 5 ? 1.08 : 1.0;
  ctx.scale(scale, scale);

  if (mob.respawnSec > 0) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 9 - bobOffset, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (state.zoom >= 0.75 || isTarget) {
      drawPillTag25D(ctx, 0, -4, `${mob.respawnSec}s`, '#94a3b8');
    }
    ctx.restore();
    return;
  }

  if (mob.isRare) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 8, 19, 8.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (isTarget) {
    const inReach = isNextToMob(mob);
    ctx.strokeStyle = inReach ? '#ef4444' : '#facc15';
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
  const bodyFill = mob.isRare
    ? '#713f12'
    : arch === 'golem'
      ? '#475569'
      : arch === 'wyvern'
        ? '#7f1d1d'
        : arch === 'serpent'
          ? '#155e75'
          : '#3f3f46';

  if (arch === 'wyvern') {
    ctx.fillStyle = '#991b1b';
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
  } else if (arch === 'golem') {
    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.roundRect(-14, -14, 28, 20, 5);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (arch === 'serpent') {
    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.ellipse(0, 2, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -7, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = bodyFill;
    ctx.beginPath();
    ctx.ellipse(0, -2, 13, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#fde047';
  ctx.fillRect(-5, -6, 3, 3);
  ctx.fillRect(2, -6, 3, 3);

  const unlocked = state.combatLv >= (mob.reqCombatLv || 1);
  if (state.zoom >= 0.72 || isTarget) {
    drawPillTag25D(
      ctx,
      0,
      -30,
      `${mob.name} [T${mob.tier}•${mob.style}]`,
      mob.isRare ? '#fde047' : unlocked ? '#f8fafc' : '#fca5a5'
    );
  }

  const barW = 38;
  const hpPct = Math.max(0, Math.min(1, mob.hp / mob.maxHp));
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-barW / 2, -26, barW, 5);
  ctx.fillStyle = mob.isRare ? '#facc15' : '#ef4444';
  ctx.fillRect(-barW / 2, -26, barW * hpPct, 5);

  ctx.restore();
}

function drawEquippedTool25D(ctx, swing, activeAction, isCombat) {
  const wColor = TIER_COLORS[Math.max(0, Math.min(7, state.gear.weaponTier - 1))];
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
    ctx.lineTo(11, -11);
    ctx.stroke();
    ctx.fillStyle = wColor;
    ctx.beginPath();
    ctx.arc(12, -12, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (isCombat && state.combatStyle === 'Range') {
    ctx.strokeStyle = wColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(4, -4, 9, -0.65, 1.15);
    ctx.stroke();
  } else if (activeAction === 'Mining') {
    const pColor = TIER_COLORS[Math.max(0, Math.min(7, state.gear.pickaxeTier - 1))];
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(9, -8);
    ctx.stroke();
    ctx.strokeStyle = pColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(5, -12);
    ctx.lineTo(13, -4);
    ctx.stroke();
  } else {
    ctx.strokeStyle = wColor;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(11, -10);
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
  const armorTier = state.gear.armorTier;
  const offhandTier = state.gear.offhandTier;
  const armorColor = TIER_COLORS[Math.max(0, Math.min(7, armorTier - 1))];

  ctx.save();
  ctx.translate(x, y);

  if (state.prayerActive) {
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 12, 20, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 14, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (armorTier >= 6) {
    ctx.fillStyle = armorTier >= 8 ? '#701a75' : '#7f1d1d';
    ctx.beginPath();
    ctx.moveTo(-7, -7);
    ctx.lineTo(7, -7);
    ctx.lineTo(10, 8 + Math.sin(timeSec * 5) * 1.5);
    ctx.lineTo(-10, 8 - Math.sin(timeSec * 5) * 1.5);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = armorTier >= 4 ? '#334155' : '#1e293b';
  ctx.fillRect(-6, 3 + stride * 0.4, 4.5, 8);
  ctx.fillRect(1.5, 3 - stride * 0.4, 4.5, 8);

  ctx.fillStyle = armorTier >= 2 ? '#1e293b' : '#2563eb';
  ctx.beginPath();
  ctx.roundRect(isFemale ? -7 : -8.5, -9, isFemale ? 14 : 17, 14, 4);
  ctx.fill();
  ctx.strokeStyle = armorColor;
  ctx.lineWidth = armorTier >= 5 ? 2 : 1.4;
  ctx.stroke();

  if (armorTier >= 3) {
    ctx.fillStyle = armorColor;
    ctx.beginPath();
    ctx.arc(-9, -7, 3.6, 0, Math.PI * 2);
    ctx.arc(9, -7, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  if (offhandTier >= 2) {
    const ohColor = TIER_COLORS[Math.max(0, Math.min(7, offhandTier - 1))];
    ctx.fillStyle = ohColor;
    ctx.beginPath();
    ctx.arc(-11, -1, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.fillStyle = '#f5cfa0';
  ctx.beginPath();
  ctx.arc(0, -16, 7.2, 0, Math.PI * 2);
  ctx.fill();

  if (armorTier >= 4) {
    ctx.fillStyle = armorColor;
    ctx.beginPath();
    ctx.arc(0, -17, 7.6, Math.PI, 0);
    ctx.fill();
  } else {
    ctx.fillStyle = isFemale ? '#78350f' : '#3b2f2f';
    ctx.beginPath();
    ctx.arc(0, -18, 7.2, Math.PI * 0.92, Math.PI * 2.08);
    ctx.fill();
  }

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-3.2, -16, 2, 2.2);
  ctx.fillRect(1.5, -16, 2, 2.2);

  const activeAction =
    state.actionName === 'Combat' || state.actionName === 'Bounty Hunt'
      ? state.selectedActivity === 'Combat'
        ? 'Woodcutting'
        : state.selectedActivity
      : state.actionName;
  drawEquippedTool25D(ctx, swing, activeAction, isCombat);

  drawPillTag25D(
    ctx,
    0,
    -29,
    `You • Lv${state.combatLv} (${state.combatStyle})`,
    '#38bdf8'
  );

  ctx.restore();
}

function drawProjectilesAndPopups25D(ctx) {
  for (const p of state.projectiles) {
    const t = Math.max(0, Math.min(1, 1 - p.life));
    const px = p.x + (p.tx - p.x) * t;
    const py = p.y + (p.ty - p.y) * t - Math.sin(t * Math.PI) * 14;
    ctx.save();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const pop of state.popups) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, pop.alpha);
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}

function drawField(timeSec) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, rect.width);
  const h = Math.max(1, rect.height);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  const { area } = getCurrentArea();
  const isSkillingOnly = SKILLING_AREA_IDS.has(area.id);
  const activeAction =
    state.actionName === 'Combat' || state.actionName === 'Bounty Hunt'
      ? state.selectedActivity === 'Combat'
        ? 'Woodcutting'
        : state.selectedActivity
      : state.actionName;
  const activeNode = resolveActiveNode(area.id, activeAction);
  const activeMob = getActiveMob();

  ctx.fillStyle = area.ground || '#0f172a';
  ctx.fillRect(0, 0, w, h);

  const camX = state.player.x + state.cameraPanX;
  const camY = state.player.y + state.cameraPanY;
  const z = state.zoom || 0.56;

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(z, z);
  ctx.translate(-camX, -camY);

  // Outer world terrain fill
  if (area.id === 'map_1_verdant') {
    const grassPat = getProceduralGrassPattern(ctx);
    ctx.fillStyle = grassPat || area.ground;
  } else {
    ctx.fillStyle = area.ground;
  }
  ctx.fillRect(
    WORLD_BORDER_MIN,
    WORLD_BORDER_MIN,
    WORLD_BORDER_MAX - WORLD_BORDER_MIN,
    WORLD_BORDER_MAX - WORLD_BORDER_MIN
  );

  // Inner playable meadow / biome patch
  ctx.fillStyle = area.turf;
  ctx.fillRect(WORLD_MIN, WORLD_MIN, WORLD_MAX - WORLD_MIN, WORLD_MAX - WORLD_MIN);

  // Subtle world navigation grid every 240 units inside playable bounds
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let gx = WORLD_MIN; gx <= WORLD_MAX; gx += 240) {
    ctx.beginPath();
    ctx.moveTo(gx, WORLD_MIN);
    ctx.lineTo(gx, WORLD_MAX);
    ctx.stroke();
  }
  for (let gy = WORLD_MIN; gy <= WORLD_MAX; gy += 240) {
    ctx.beginPath();
    ctx.moveTo(WORLD_MIN, gy);
    ctx.lineTo(WORLD_MAX, gy);
    ctx.stroke();
  }

  // Outer perimeter fence (220..5180)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
  ctx.lineWidth = 4;
  ctx.strokeRect(
    WORLD_BORDER_MIN,
    WORLD_BORDER_MIN,
    WORLD_BORDER_MAX - WORLD_BORDER_MIN,
    WORLD_BORDER_MAX - WORLD_BORDER_MIN
  );

  // Inner playable boundary (360..5040)
  ctx.strokeStyle = area.accent || '#e5b84b';
  ctx.lineWidth = 3;
  ctx.strokeRect(WORLD_MIN, WORLD_MIN, WORLD_MAX - WORLD_MIN, WORLD_MAX - WORLD_MIN);

  drawRiverAndBridges25D(ctx, area);
  drawTierSections25D(ctx, area);
  drawZoneLandmark25D(ctx, area.id, timeSec);
  drawGroundDrops25D(ctx, area.id);

  const renderList = [];

  if (area.id === 'map_1_verdant') {
    state.sceneryTrees.forEach((tr, idx) => {
      renderList.push({
        y: tr.y,
        draw: () => drawSceneryTree25D(ctx, tr.x, tr.y, tr.s || 1, tr.v ?? idx)
      });
    });
  }

  const areaTrees = NODE_DEFS.filter((n) => n.areaId === area.id && n.kind === 'tree');
  for (const t of areaTrees) {
    renderList.push({
      y: t.y,
      draw: () => {
        drawGatherProgressRing25D(ctx, t.x, t.y, t, 'Woodcutting');
        drawTree25D(ctx, t.x, t.y, 1, t, activeNode?.id === t.id);
      }
    });
  }

  const areaRocks = NODE_DEFS.filter((n) => n.areaId === area.id && n.kind === 'rock');
  for (const r of areaRocks) {
    renderList.push({
      y: r.y,
      draw: () => {
        drawGatherProgressRing25D(ctx, r.x, r.y, r, 'Mining');
        drawRock25D(ctx, r.x, r.y, r, activeNode?.id === r.id);
      }
    });
  }

  const areaFish = NODE_DEFS.filter((n) => n.areaId === area.id && n.kind === 'fish');
  for (const f of areaFish) {
    renderList.push({
      y: f.y,
      draw: () => {
        drawGatherProgressRing25D(ctx, f.x, f.y, f, 'Fishing');
        drawFishSpot25D(ctx, f.x, f.y, timeSec, f, activeNode?.id === f.id);
      }
    });
  }

  if (state.runicChest && state.runicChest.areaId === area.id) {
    renderList.push({
      y: state.runicChest.y,
      draw: () => drawRunicChest25D(ctx, state.runicChest, timeSec)
    });
  }

  if (!isSkillingOnly && state.areaMobs.length > 0) {
    state.areaMobs.forEach((mob, idx) => {
      const bob = mob.respawnSec > 0 ? 0 : Math.sin(timeSec * 3.4 + idx) * 2.5;
      renderList.push({
        y: mob.y,
        draw: () => drawMob25D(ctx, mob, bob, activeMob?.id === mob.id)
      });
    });
  }

  const isCombat = isCombatModeActive();
  const isSwinging =
    state.running &&
    Boolean(state.actionName) &&
    !area.safe &&
    !(isCombat && (!activeMob || activeMob.respawnSec > 0));

  renderList.push({
    y: state.player.y,
    draw: () =>
      drawPlayer25D(
        ctx,
        state.player.x,
        state.player.y,
        timeSec,
        isSwinging,
        state.player.moving,
        isCombat
      )
  });

  renderList.sort((a, b) => a.y - b.y);
  for (const item of renderList) {
    item.draw();
  }

  drawProjectilesAndPopups25D(ctx);

  ctx.restore();
  ctx.restore();
}

function handleCanvasPointerDown(clientX, clientY) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  const w = Math.max(1, rect.width);
  const h = Math.max(1, rect.height);
  const camX = state.player.x + state.cameraPanX;
  const camY = state.player.y + state.cameraPanY;
  const z = state.zoom || 0.56;

  const wx = (sx - w / 2) / z + camX;
  const wy = (sy - h / 2) / z + camY;

  const { area } = getCurrentArea();
  const isSkillingOnly = SKILLING_AREA_IDS.has(area.id);

  if (area.id === 'sunveil_town') {
    for (const b of TOWN_LANDMARKS) {
      if (Math.hypot(b.x - wx, b.y - wy) <= 36) {
        if (b.id === 'town_bank') {
          openBankModal();
          return;
        }
        if (b.id === 'town_slayer') {
          openSlayerMasterModal();
          return;
        }
        if (b.id === 'town_forge') {
          state.activeTab = 'home';
          navTabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === 'home'));
          if (drawerTitle) drawerTitle.textContent = 'Forge, Hearth & Gear';
          renderDrawerContent();
          drawer?.classList.remove('hidden');
          addChat('Near', 'Opened Forge & Hearth recipes and gear loadouts.');
          return;
        }
      }
    }
  }

  for (let i = state.groundDrops.length - 1; i >= 0; i--) {
    const d = state.groundDrops[i];
    if (d.areaId === area.id && Math.hypot(d.x - wx, d.y - wy) <= 28) {
      addItemToBag(d.item, d.qty);
      state.groundDrops.splice(i, 1);
      saveProgress();
      spawnPopup(`+${d.qty} ${d.item}`, '#38bdf8', d.x, d.y - 16);
      addChat('Near', `Picked up ${d.qty}x ${d.item}.`);
      syncHud();
      return;
    }
  }

  if (state.runicChest && state.runicChest.areaId === area.id && state.runicChest.available) {
    if (Math.hypot(state.runicChest.x - wx, state.runicChest.y - wy) <= 34) {
      state.runicChest.available = false;
      state.runicChest.cooldownSec = 45;
      const bonusGold = 35 + state.combatLv * 2;
      state.gold += bonusGold;
      addItemToBag('Rune Essence', 3);
      addItemToBag('Upgrade Shard', 2);
      saveProgress();
      spawnPopup(`Chest: +${bonusGold}g & Shards!`, '#facc15', state.runicChest.x, state.runicChest.y - 24);
      addChat('World', `Opened Runic Chest: +${bonusGold}g, 3 Rune Essence & 2 Upgrade Shards!`);
      syncHud();
      return;
    }
  }

  if (!area.safe && !isSkillingOnly && state.areaMobs.length > 0) {
    const clickedMob = state.areaMobs.find(
      (m) => m.respawnSec <= 0 && Math.hypot(m.x - wx, m.y - wy) <= 34
    );
    if (clickedMob) {
      if (isInSpawnSafeZone(clickedMob.x, clickedMob.y) || isInSpawnSafeZone()) {
        addChat('Near', 'Spawn Hub is a safe zone (260px). Step outside to engage mobs.');
        return;
      }
      if (state.combatLv < (clickedMob.reqCombatLv || 1)) {
        addChat(
          'World',
          `${clickedMob.name} requires Combat Lv ${clickedMob.reqCombatLv}+ (You: Lv ${state.combatLv}).`
        );
        return;
      }
      state.targetMobId = clickedMob.id;
      state.lockedTarget = true;
      state.selectedActivity = 'Combat';
      state.running = true;
      state.actionName = 'Combat';
      state.gatherProgressMs = 0;
      state.combatAnchorX = state.player.x;
      state.combatAnchorY = state.player.y;
      updateActivityButtons();
      if (!isNextToMob(clickedMob)) {
        walkNextTo(clickedMob, Math.max(24, getCombatRadius() - 12));
      }
      addChat('Near', `Engaging ${clickedMob.name} (${clickedMob.hp}/${clickedMob.maxHp} HP).`);
      syncHud();
      return;
    }
  }

  if (!area.safe) {
    const clickedNode = NODE_DEFS.find(
      (n) => n.areaId === area.id && Math.hypot(n.x - wx, n.y - wy) <= 32
    );
    if (clickedNode) {
      const actForNode =
        clickedNode.kind === 'tree'
          ? 'Woodcutting'
          : clickedNode.kind === 'fish'
            ? 'Fishing'
            : 'Mining';
      const req = checkNodeRequirements(clickedNode, actForNode);
      if (!req.ok) {
        addChat('World', `${clickedNode.label}: ${req.reason}`);
        return;
      }
      state.targetNodeId = clickedNode.id;
      state.lockedTarget = true;
      state.selectedActivity = actForNode;
      state.running = true;
      state.actionName = actForNode;
      state.gatherProgressMs = 0;
      state.combatAnchorX = null;
      state.combatAnchorY = null;
      updateActivityButtons();
      if (!isNextToNode(clickedNode)) {
        walkNextTo(clickedNode, STAND_NEXT_STOP_DIST);
      }
      addChat('Near', `Targeting ${clickedNode.label}.`);
      syncHud();
      return;
    }
  }

  state.combatAnchorX = null;
  state.combatAnchorY = null;
  walkTo(wx, wy);
}

let isDraggingPan = false;
let dragStartX = 0;
let dragStartY = 0;
let dragStartPanX = 0;
let dragStartPanY = 0;
let pointerMoved = false;
let activePointerId = null;

canvas?.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  activePointerId = e.pointerId;
  pointerMoved = false;
  isDraggingPan = true;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  dragStartPanX = state.cameraPanX;
  dragStartPanY = state.cameraPanY;
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch {
    // ignore capture errors
  }
});

canvas?.addEventListener('pointermove', (e) => {
  if (!isDraggingPan || e.pointerId !== activePointerId) return;
  const dx = e.clientX - dragStartX;
  const dy = e.clientY - dragStartY;
  if (Math.hypot(dx, dy) > 7) {
    pointerMoved = true;
  }
  if (pointerMoved) {
    const z = state.zoom || 0.56;
    state.cameraPanX = Math.max(
      -MAX_CAMERA_PAN,
      Math.min(MAX_CAMERA_PAN, dragStartPanX - dx / z)
    );
    state.cameraPanY = Math.max(
      -MAX_CAMERA_PAN,
      Math.min(MAX_CAMERA_PAN, dragStartPanY - dy / z)
    );
  }
});

function finishPointerInteraction(e) {
  if (e.pointerId !== activePointerId) return;
  const wasTap = isDraggingPan && !pointerMoved;
  isDraggingPan = false;
  activePointerId = null;
  try {
    canvas?.releasePointerCapture(e.pointerId);
  } catch {
    // ignore capture errors
  }
  if (wasTap) {
    handleCanvasPointerDown(e.clientX, e.clientY);
  }
}

canvas?.addEventListener('pointerup', finishPointerInteraction);
canvas?.addEventListener('pointercancel', finishPointerInteraction);

let lastFrameMs = performance.now();
let secondAccumulator = 0;
let saveAccumulator = 0;

function stepSimulation(dtMs) {
  const dtSec = Math.min(0.25, dtMs / 1000);
  secondAccumulator += dtSec;
  saveAccumulator += dtSec;

  if (state.player.moving) {
    const dx = state.player.targetX - state.player.x;
    const dy = state.player.targetY - state.player.y;
    const dist = Math.hypot(dx, dy);
    const step = PLAYER_SPEED * dtSec;
    if (dist <= step) {
      state.player.x = state.player.targetX;
      state.player.y = state.player.targetY;
      state.player.moving = false;
    } else {
      state.player.x += (dx / dist) * step;
      state.player.y += (dy / dist) * step;
    }
    const clamped = clampToPlayableBounds(state.player.x, state.player.y, 0);
    state.player.x = clamped.x;
    state.player.y = clamped.y;
  }

  for (let i = state.groundDrops.length - 1; i >= 0; i--) {
    state.groundDrops[i].ttlSec -= dtSec;
    if (state.groundDrops[i].ttlSec <= 0) {
      state.groundDrops.splice(i, 1);
    }
  }

  if (secondAccumulator >= 1) {
    const wholeSecs = Math.floor(secondAccumulator);
    secondAccumulator -= wholeSecs;

    for (const [, nState] of nodeRuntime.entries()) {
      if (nState.respawnSec > 0) {
        nState.respawnSec = Math.max(0, nState.respawnSec - wholeSecs);
        if (nState.respawnSec === 0) {
          nState.chargesLeft = rollDepletionCharges();
        }
      }
    }

    if (state.runicChest && !state.runicChest.available && state.runicChest.cooldownSec > 0) {
      state.runicChest.cooldownSec = Math.max(0, state.runicChest.cooldownSec - wholeSecs);
      if (state.runicChest.cooldownSec === 0) {
        state.runicChest.available = true;
      }
    }

    if (state.specialCdSec > 0) {
      state.specialCdSec = Math.max(0, state.specialCdSec - wholeSecs);
      updateAbilityButtons();
    }
    if (state.buffs.accuracySec > 0) {
      state.buffs.accuracySec = Math.max(0, state.buffs.accuracySec - wholeSecs);
    }
    if (state.buffs.hasteSec > 0) {
      state.buffs.hasteSec = Math.max(0, state.buffs.hasteSec - wholeSecs);
    }
    if (state.prayerActive && (state.bag['Rune Essence'] || 0) > 0) {
      state.bag['Rune Essence'] = Math.max(0, (state.bag['Rune Essence'] || 0) - wholeSecs);
      if ((state.bag['Rune Essence'] || 0) === 0) {
        state.prayerActive = false;
        updateAbilityButtons();
        addChat('Near', 'Runic Prayer ended (out of Rune Essence).');
      }
    }

    const { area } = getCurrentArea();
    const isSkillingOnly = SKILLING_AREA_IDS.has(area.id);
    if (!area.safe && !isSkillingOnly && state.areaMobs.length > 0) {
      for (const m of state.areaMobs) {
        if (m.respawnSec > 0) {
          m.respawnSec = Math.max(0, m.respawnSec - wholeSecs);
          if (m.respawnSec === 0) {
            m.hp = m.maxHp;
            m.attackCount = 0;
          }
        }
      }

      const activeMob = getActiveMob();
      const inCombatMode = isCombatModeActive();
      if (state.running && inCombatMode && activeMob && activeMob.respawnSec <= 0) {
        tryAutoConsumeConsumables('combat');

        if (!isNextToMob(activeMob)) {
          if (!state.player.moving) {
            walkNextTo(activeMob, Math.max(24, getCombatRadius() - 12));
          }
        } else {
          const { hitBonus, defenseBonus } = getGearStats();
          const offenseLv = getActiveOffenseSkillLv();
          const dmg = Math.max(6, Math.round(6 + hitBonus * 0.65 + offenseLv * 0.45));
          activeMob.hp = Math.max(0, activeMob.hp - dmg);
          const projColor =
            state.combatStyle === 'Magic'
              ? '#c084fc'
              : state.combatStyle === 'Range'
                ? '#4ade80'
                : '#f87171';
          spawnProjectile(state.player.x, state.player.y - 8, activeMob.x, activeMob.y, projColor);
          spawnPopup(`-${dmg}`, projColor, activeMob.x, activeMob.y - 34);

          if (activeMob.hp <= 0) {
            const goldGain = activeMob.goldBase + (activeMob.isRare ? 25 : 0);
            const combatXpGain = 24 + (activeMob.tier - 1) * 14 + (activeMob.isRare ? 20 : 0);
            state.gold += goldGain;
            addGroundLoot(area.id, activeMob.lootItem, 1, activeMob.x, activeMob.y);
            if (activeMob.rareDrop) {
              addGroundLoot(area.id, activeMob.rareDrop, 1, activeMob.x, activeMob.y);
              addChat('World', `RARE DROP! ${activeMob.name} dropped ${activeMob.rareDrop}!`);
            }
            if (activeMob.gearDrops && activeMob.gearDrops.length > 0 && Math.random() < 0.25) {
              const gDrop =
                activeMob.gearDrops[Math.floor(Math.random() * activeMob.gearDrops.length)];
              addGroundLoot(area.id, gDrop, 1, activeMob.x, activeMob.y);
              spawnPopup(`GEAR DROP: ${gDrop}!`, '#facc15', activeMob.x, activeMob.y - 46);
              addChat('World', `${activeMob.name} dropped gear: ${gDrop}!`);
            }
            awardCombatStyleXp(combatXpGain);

            if (state.actionName === 'Bounty Hunt') {
              state.slayerTask.kills += 1;
              awardSkillXp('Slayer', 16);
              if (state.slayerTask.kills >= state.slayerTask.targetCount) {
                state.slayerStreak += 1;
                const streakBonusGold = state.slayerStreak * 15;
                const totalTaskGold = state.slayerTask.bonusGold + streakBonusGold;
                state.gold += totalTaskGold;
                addItemToBag(state.slayerTask.bonusItem, state.slayerTask.bonusQty);
                awardSkillXp('Slayer', state.slayerTask.bonusXp);
                addChat(
                  'World',
                  `Slayer Contract Complete (Streak ${state.slayerStreak})! +${state.slayerTask.bonusXp} Slayer XP, +${totalTaskGold}g & ${state.slayerTask.bonusQty}x ${state.slayerTask.bonusItem}!`
                );
                assignNextSlayerTask();
              }
            }

            activeMob.respawnSec = MOB_RESPAWN_SEC;
            activeMob.attackCount = 0;
            spawnPopup(`+${goldGain}g & ${activeMob.lootItem}`, '#38b26f', activeMob.x, activeMob.y - 24);
          } else {
            activeMob.attackCount = (activeMob.attackCount || 0) + 1;
            const enrageMult = activeMob.attackCount % 4 === 0 ? 1.45 : 1;
            const mobHit = Math.max(
              1,
              Math.round((activeMob.atk * enrageMult) - defenseBonus * 0.35)
            );
            state.hp = Math.max(10, state.hp - mobHit);
            if (enrageMult > 1) {
              spawnPopup(`POWER STRIKE -${mobHit}`, '#fb7185');
            }
          }
        }
      }
    }

    syncHud();
  }

  stepGatherLoop(dtMs);

  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    state.projectiles[i].life -= dtSec * 3.5;
    if (state.projectiles[i].life <= 0) {
      state.projectiles.splice(i, 1);
    }
  }

  for (let i = state.popups.length - 1; i >= 0; i--) {
    state.popups[i].y -= 22 * dtSec;
    state.popups[i].alpha -= dtSec * 0.85;
    if (state.popups[i].alpha <= 0) {
      state.popups.splice(i, 1);
    }
  }

  if (saveAccumulator >= 5) {
    saveAccumulator = 0;
    saveProgress();
  }
}

function gameLoop(nowMs) {
  const dtMs = nowMs - lastFrameMs;
  lastFrameMs = nowMs;
  stepSimulation(dtMs);
  drawField(nowMs / 1000);
  requestAnimationFrame(gameLoop);
}

primaryBtn?.addEventListener('click', () => {
  const { area } = getCurrentArea();
  if (area.safe) {
    addChat('World', 'Safe zone in Sunveil Town. Open Map to travel to one of the 3 Tier Maps.');
    return;
  }
  const isSkillingOnly = SKILLING_AREA_IDS.has(area.id);
  if (state.running) {
    state.running = false;
    state.actionName = null;
    state.gatherProgressMs = 0;
    state.combatAnchorX = null;
    state.combatAnchorY = null;
    saveProgress();
    addChat('Near', 'Stopped current activity.');
    syncHud();
    return;
  }

  const chosen =
    isSkillingOnly && state.selectedActivity === 'Combat'
      ? 'Woodcutting'
      : state.selectedActivity;
  state.selectedActivity = chosen;
  state.running = true;
  state.actionName = chosen;
  state.lockedTarget = true;
  state.gatherProgressMs = 0;

  if (chosen === 'Combat') {
    if (isInSpawnSafeZone()) {
      state.running = false;
      state.actionName = null;
      addChat('Near', 'Step outside the Spawn Hub safe zone (260px) or tap a mob pocket to fight.');
      syncHud();
      return;
    }
    state.combatAnchorX = state.player.x;
    state.combatAnchorY = state.player.y;
    const mob = getActiveMob();
    if (mob && !isNextToMob(mob)) {
      walkNextTo(mob, Math.max(24, getCombatRadius() - 12));
    }
    addChat('Near', `Started ${chosen} (${state.combatStyle}) — holding spot within ${COMBAT_LEASH_RADIUS}px leash.`);
  } else {
    state.combatAnchorX = null;
    state.combatAnchorY = null;
    const node = resolveActiveNode(area.id, chosen);
    if (node && !isNextToNode(node)) {
      walkNextTo(node, STAND_NEXT_STOP_DIST);
    }
    addChat('Near', `Started ${chosen} on ${node ? node.label : 'local resource'}.`);
  }
  updateActivityButtons();
  saveProgress();
  syncHud();
});

bountyBtn?.addEventListener('click', () => {
  const { area } = getCurrentArea();
  if (area.safe || SKILLING_AREA_IDS.has(area.id)) {
    travelToArea(state.slayerTask.areaId || 'map_1_verdant');
    return;
  }
  if (isInSpawnSafeZone()) {
    addChat('Near', 'Step outside the Spawn Hub safe zone (260px) to hunt Slayer targets.');
    return;
  }
  state.selectedActivity = 'Combat';
  state.running = true;
  state.actionName = 'Bounty Hunt';
  state.lockedTarget = true;
  state.gatherProgressMs = 0;
  state.combatAnchorX = state.player.x;
  state.combatAnchorY = state.player.y;
  updateActivityButtons();
  const mob = getActiveMob();
  if (mob && !isNextToMob(mob)) {
    walkNextTo(mob, Math.max(24, getCombatRadius() - 12));
  }
  saveProgress();
  addChat(
    'Near',
    `Hunting Slayer Contract: ${state.slayerTask.label} (${state.slayerTask.kills}/${state.slayerTask.targetCount}).`
  );
  syncHud();
});

mapBtn?.addEventListener('click', () => {
  if (!modalBackdrop || !modalTitle || !modalBody) return;
  const { area } = getCurrentArea();
  modalTitle.textContent = 'Sunveil Continent — 3 Maps (Tiers 1–8)';
  const allSubAreas = ZONES.flatMap((z) => z.subAreas);

  modalBody.innerHTML = allSubAreas
    .map((a) => {
      const isHere = a.id === area.id;
      const desc =
        a.id === 'sunveil_town'
          ? 'Safe Hub • Bank, Slayer Master, Forge & Hearth'
          : a.id === 'map_1_verdant'
            ? 'Tiers 1–3 • 24 Mob Pockets (x10), 9 Skill Camps, 12 Bridges, Spawn & Bank Hub'
            : a.id === 'map_2_highlands'
              ? 'Tiers 4–6 • Mithril, Adamant & Runic Pockets & Mobs'
              : 'Tiers 7–8 • Dragonic & Aetherite Pockets & Mobs';
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 10px;border-radius:8px;background:#16202c;border:1px solid ${isHere ? '#38b26f' : '#2c3b4e'};margin-bottom:8px;">
          <div>
            <div style="font-weight:700;color:#f8fafc;">${a.name} <span style="color:#94a3b8;font-size:11px;">(${a.tierRange})</span></div>
            <div style="font-size:11px;color:#94a3b8;">${desc}</div>
          </div>
          <button data-travel="${a.id}" type="button" style="padding:7px 11px;border:none;border-radius:7px;background:${isHere ? '#263244' : '#38b26f'};color:${isHere ? '#94a3b8' : '#071926'};font-weight:700;">
            ${isHere ? 'Here' : 'Travel'}
          </button>
        </div>
      `;
    })
    .join('');

  modalBackdrop.classList.remove('hidden');
  modalBody.querySelectorAll('[data-travel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.travel;
      modalBackdrop.classList.add('hidden');
      if (targetId !== state.areaId) {
        travelToArea(targetId);
      }
    });
  });
});

navTabs.forEach((tabBtn) => {
  tabBtn.addEventListener('click', () => {
    const tabName = tabBtn.dataset.tab;
    const isAlreadyOpen =
      state.activeTab === tabName && drawer && !drawer.classList.contains('hidden');
    if (isAlreadyOpen) {
      drawer.classList.add('hidden');
      tabBtn.classList.remove('active');
      state.activeTab = null;
      skillsContainerEl = null;
      return;
    }
    state.activeTab = tabName;
    skillsContainerEl = null;
    navTabs.forEach((b) => b.classList.toggle('active', b === tabBtn));
    if (drawerTitle) {
      drawerTitle.textContent =
        tabName === 'home'
          ? 'Home, Gear & Crafting'
          : tabName.charAt(0).toUpperCase() + tabName.slice(1);
    }
    renderDrawerContent();
    drawer?.classList.remove('hidden');
  });
});

closeDrawerBtn?.addEventListener('click', () => {
  drawer?.classList.add('hidden');
  navTabs.forEach((b) => b.classList.remove('active'));
  state.activeTab = null;
  skillsContainerEl = null;
});

closeModalBtn?.addEventListener('click', () => {
  modalBackdrop?.classList.add('hidden');
});

modalBackdrop?.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) {
    modalBackdrop.classList.add('hidden');
  }
});

function submitChatMessage() {
  if (!chatInput) return;
  const msg = chatInput.value.trim();
  if (!msg) return;
  const ch = chatChannel?.value || 'Near';
  addChat(ch, `You: ${msg}`);
  chatInput.value = '';
}

chatSendBtn?.addEventListener('click', submitChatMessage);
chatInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitChatMessage();
});

addChat('World', 'v49 Booted: map_1_verdant_frontier (5400x5400) • 24 Mob Pockets • 9 Skill Camps • 12 Bridges.');
syncHud();
openStartCharacterSetupIfNeeded();
requestAnimationFrame(gameLoop);
