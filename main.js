const chatFeed = document.getElementById('chat-feed');
const chatChannel = document.getElementById('chat-channel');
const chatInput = document.getElementById('chat-input');
const chatSendBtn = document.getElementById('chat-send-btn');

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

const VERDANT_FRONTIER_DATA = {
  mapId: 'map_1_verdant_frontier',
  world: {
    size: 5400,
    outerBorder: { min: 220, max: 5180 },
    playableBounds: { min: 360, max: 5040 },
    mobSpreadRadius: 320
  },
  spawnAndBank: {
    id: 't1_spawn_bank',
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
        color: '#17251e',
        worldX: VERDANT_FRONTIER_DATA.spawnAndBank.x,
        worldY: VERDANT_FRONTIER_DATA.spawnAndBank.y
      },
      {
        id: 'whisper_woods',
        name: 'Whisper Woods',
        safe: false,
        action: 'Woodcutting',
        color: '#182b21',
        worldX: VERDANT_FRONTIER_DATA.skillingCamps.tier1[0].x,
        worldY: VERDANT_FRONTIER_DATA.skillingCamps.tier1[0].y
      },
      {
        id: 'sunveil_quarry',
        name: 'Sunveil Quarry',
        safe: false,
        action: 'Mining',
        color: '#22262c',
        worldX: VERDANT_FRONTIER_DATA.skillingCamps.tier1[1].x,
        worldY: VERDANT_FRONTIER_DATA.skillingCamps.tier1[1].y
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
        color: '#1f242d',
        worldX: VERDANT_FRONTIER_DATA.skillingCamps.tier2[0].x,
        worldY: VERDANT_FRONTIER_DATA.skillingCamps.tier2[0].y
      },
      {
        id: 'ridge_outpost',
        name: 'Ridge Slayers',
        safe: false,
        action: 'Combat',
        color: '#2b1b1b',
        worldX: VERDANT_FRONTIER_DATA.mobPockets.tier3[0].x,
        worldY: VERDANT_FRONTIER_DATA.mobPockets.tier3[0].y
      }
    ]
  }
];

const state = {
  zoneId: 'sunveil_crossing',
  areaId: 'sunveil_town',
  worldX: VERDANT_FRONTIER_DATA.spawnAndBank.x,
  worldY: VERDANT_FRONTIER_DATA.spawnAndBank.y,
  zoom: 0.48,
  running: false,
  actionName: null,
  combatLv: 1,
  combatXp: 0,
  totalSkillLv: 9,
  gold: 100,
  bag: {
    'Rune Essence': 4,
    'Oak Logs': 6,
    'Copper Ore': 3
  },
  skills: [
    { name: 'Mining', lv: 1, xp: 0 },
    { name: 'Woodcutting', lv: 1, xp: 0 },
    { name: 'Combat', lv: 1, xp: 0 },
    { name: 'Slayer', lv: 1, xp: 0 },
    { name: 'Smithing', lv: 1, xp: 0 },
    { name: 'Fletching', lv: 1, xp: 0 },
    { name: 'Cooking', lv: 1, xp: 0 },
    { name: 'Fishing', lv: 1, xp: 0 },
    { name: 'Crafting', lv: 1, xp: 0 }
  ],
  activeTab: null
};

function clampWorldCoords(x, y) {
  const { min, max } = VERDANT_FRONTIER_DATA.world.playableBounds;
  return {
    x: Math.max(min, Math.min(max, x)),
    y: Math.max(min, Math.min(max, y))
  };
}

function makeSeededRng(seed = 11195) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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

function renderDrawerContent() {
  if (!drawerBody || !state.activeTab) return;

  if (state.activeTab === 'home') {
    const { zone, area } = getCurrentArea();
    drawerBody.innerHTML = `
      <p class="sub-text">Location: <strong>${zone.name}</strong> — ${area.name}</p>
      <p class="sub-text">Coords: <strong>${Math.round(state.worldX)}, ${Math.round(state.worldY)}</strong></p>
      <p class="sub-text">Gold: <strong>${state.gold}g</strong> • Combat Lv: <strong>${state.combatLv}</strong></p>
      <p class="sub-text">Travel via <strong>Map</strong> to leave safe zones and start gathering or combat.</p>
    `;
  } else if (state.activeTab === 'bag') {
    const entries = Object.entries(state.bag);
    drawerBody.innerHTML = entries
      .map(([item, qty]) => `<div class="sub-text">• <strong>${item}</strong>: ${qty}</div>`)
      .join('');
  } else if (state.activeTab === 'skills') {
    drawerBody.innerHTML = state.skills
      .map((s) => `<div class="sub-text"><strong>${s.name}</strong> — Lv ${s.lv}/120 (${s.xp} XP)</div>`)
      .join('');
  } else if (state.activeTab === 'market') {
    drawerBody.innerHTML = `
      <p class="sub-text">Gold Balance: <strong>${state.gold}g</strong></p>
      <button id="sell-all-btn" type="button" style="margin-top:8px;padding:8px 12px;border:none;border-radius:8px;background:#e5b84b;color:#111;font-weight:700;">Sell 1x Oak Logs (+15g)</button>
    `;
    document.getElementById('sell-all-btn')?.addEventListener('click', () => {
      if ((state.bag['Oak Logs'] || 0) > 0) {
        state.bag['Oak Logs'] -= 1;
        state.gold += 15;
        addChat('World', 'Sold 1x Oak Logs for 15g.');
        renderDrawerContent();
      } else {
        addChat('World', 'No Oak Logs left to sell.');
      }
    });
  } else if (state.activeTab === 'menu') {
    drawerBody.innerHTML = `
      <p class="sub-text">IdleMMO Mobile Build</p>
      <p class="sub-text">Max Skill Cap: 120 • Max Combat Cap: 250</p>
      <button id="reset-town-btn" type="button" style="margin-top:8px;padding:8px 12px;border:none;border-radius:8px;background:#233042;color:#f1f5f9;font-weight:700;">Return to Sunveil Town</button>
    `;
    document.getElementById('reset-town-btn')?.addEventListener('click', () => {
      state.zoneId = 'sunveil_crossing';
      state.areaId = 'sunveil_town';
      state.worldX = VERDANT_FRONTIER_DATA.spawnAndBank.x;
      state.worldY = VERDANT_FRONTIER_DATA.spawnAndBank.y;
      state.running = false;
      state.actionName = null;
      drawer?.classList.add('hidden');
      navTabs.forEach((b) => b.classList.remove('active'));
      state.activeTab = null;
      syncHud();
      drawField();
    });
  }
}

function syncHud() {
  const { area } = getCurrentArea();
  if (areaLabel) areaLabel.textContent = `${area.name} (${Math.round(state.worldX)}, ${Math.round(state.worldY)})`;
  if (playersHere) playersHere.textContent = 'Players here: 1';
  if (activeStatus) {
    activeStatus.textContent = state.running && state.actionName
      ? `${state.actionName} Active`
      : area.safe
      ? 'Idle (Safe)'
      : 'Idle';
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
    xpText.textContent = `Combat Lv ${state.combatLv} • Total Skill Lv ${state.totalSkillLv}`;
  }

  if (state.activeTab && drawer && !drawer.classList.contains('hidden')) {
    renderDrawerContent();
  }
}

let lastW = 0;
let lastH = 0;
let lastDpr = 0;

function drawField() {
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

  const clamped = clampWorldCoords(state.worldX, state.worldY);
  state.worldX = clamped.x;
  state.worldY = clamped.y;

  const { size, outerBorder, playableBounds, mobSpreadRadius } = VERDANT_FRONTIER_DATA.world;
  const sp = VERDANT_FRONTIER_DATA.spawnAndBank;
  const s1 = VERDANT_FRONTIER_DATA.skillingCamps.tier1;
  const s2 = VERDANT_FRONTIER_DATA.skillingCamps.tier2;
  const s3 = VERDANT_FRONTIER_DATA.skillingCamps.tier3;
  const m1 = VERDANT_FRONTIER_DATA.mobPockets.tier1;
  const m2 = VERDANT_FRONTIER_DATA.mobPockets.tier2;
  const m3 = VERDANT_FRONTIER_DATA.mobPockets.tier3;
  const br = VERDANT_FRONTIER_DATA.bridges;

  const cx = w * 0.5;
  const cy = h * 0.5;
  const zoom = state.zoom || 0.48;

  ctx.fillStyle = '#4f5e32';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(zoom, zoom);
  ctx.translate(-state.worldX, -state.worldY);

  // 1. Base meadow & grid
  ctx.fillStyle = '#8aa654';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(58, 74, 32, 0.16)';
  ctx.lineWidth = 2;
  for (let g = playableBounds.min; g <= playableBounds.max; g += 480) {
    ctx.beginPath();
    ctx.moveTo(g, playableBounds.min);
    ctx.lineTo(g, playableBounds.max);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(playableBounds.min, g);
    ctx.lineTo(playableBounds.max, g);
    ctx.stroke();
  }

  // 2. Central Tier 2 island
  const t2Center = { x: 2720, y: 2920 };
  ctx.fillStyle = 'rgba(35, 45, 18, 0.30)';
  ctx.beginPath();
  ctx.ellipse(t2Center.x + 14, t2Center.y + 18, 920, 740, -0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#9aa64b';
  ctx.strokeStyle = '#6c7631';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(t2Center.x, t2Center.y, 900, 720, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#b0b85d';
  ctx.beginPath();
  ctx.ellipse(t2Center.x - 10, t2Center.y - 10, 810, 640, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // 3. Rivers
  const riverPaths = [
    [
      { x: 1120, y: 5180 },
      { x: 1120, y: 4380 },
      { x: 1420, y: 3740 },
      { x: 1850, y: 3250 },
      { x: 2450, y: 2720 },
      { x: 2920, y: 2380 },
      { x: 2120, y: 960 },
      { x: 2050, y: 220 }
    ],
    [
      { x: 2450, y: 4320 },
      { x: 3350, y: 4520 },
      { x: 4420, y: 2980 },
      { x: 4450, y: 1640 },
      { x: 3880, y: 980 },
      { x: 4120, y: 220 }
    ],
    [
      { x: 220, y: 2820 },
      { x: 880, y: 2820 },
      { x: 1080, y: 1680 },
      { x: 2120, y: 960 }
    ],
    [
      { x: 2980, y: 3180 },
      { x: 3650, y: 3320 },
      { x: 4420, y: 2980 }
    ]
  ];

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const pts of riverPaths) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.strokeStyle = '#c7ba86';
    ctx.lineWidth = 112;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.strokeStyle = '#488fb8';
    ctx.lineWidth = 88;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.strokeStyle = '#6db4d9';
    ctx.lineWidth = 30;
    ctx.stroke();
  }

  // 4. Dirt paths
  const drawTrail = (points) => {
    if (points.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.strokeStyle = '#b8935e';
    ctx.lineWidth = 34;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.strokeStyle = '#d4b37f';
    ctx.lineWidth = 20;
    ctx.stroke();
  };

  drawTrail([sp, br[0], s1[0], br[2], m1[3], br[3], s1[3], s1[4], m1[7]]);
  drawTrail([sp, m1[0], br[4], m1[1], s1[1], br[5], m1[6], m1[4], m1[5]]);
  drawTrail([s1[0], br[1], m1[2], s1[2], m2[6], m2[1], m2[0], br[6], s3[1], m3[3], m3[2]]);
  drawTrail([s1[2], s2[0], br[8], m2[2], m2[3], m2[7], br[11], s3[2], br[10], m3[0], m3[4], s3[0]]);
  drawTrail([m2[0], m2[4], m2[5], br[7], m3[7], m3[1], br[9], m3[5]]);

  // 5. Ambient 2.5D trees
  const rng = makeSeededRng(11195);
  const anchors = [
    { x: sp.x, y: sp.y, r: sp.safeRadius + 60 },
    ...m1.map((p) => ({ x: p.x, y: p.y, r: mobSpreadRadius * 0.72 })),
    ...m2.map((p) => ({ x: p.x, y: p.y, r: mobSpreadRadius * 0.72 })),
    ...m3.map((p) => ({ x: p.x, y: p.y, r: mobSpreadRadius * 0.72 })),
    ...s1.map((p) => ({ x: p.x, y: p.y, r: 150 })),
    ...s2.map((p) => ({ x: p.x, y: p.y, r: 150 })),
    ...s3.map((p) => ({ x: p.x, y: p.y, r: 150 })),
    ...br.map((p) => ({ x: p.x, y: p.y, r: 120 }))
  ];

  for (let i = 0; i < 240; i++) {
    const tx = playableBounds.min + 60 + rng() * (playableBounds.max - playableBounds.min - 120);
    const ty = playableBounds.min + 60 + rng() * (playableBounds.max - playableBounds.min - 120);
    if (anchors.some((a) => Math.hypot(tx - a.x, ty - a.y) < a.r)) continue;

    const isPine = ty < 2200 && tx > 2400;
    const scale = 0.8 + rng() * 0.55;

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(tx + 8 * scale, ty + 14 * scale, 22 * scale, 11 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5c3d24';
    ctx.fillRect(tx - 4 * scale, ty - 14 * scale, 8 * scale, 18 * scale);

    ctx.fillStyle = isPine ? '#2d5c43' : '#497d38';
    ctx.beginPath();
    ctx.arc(tx, ty - 24 * scale, 22 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isPine ? '#3d7859' : '#629c49';
    ctx.beginPath();
    ctx.arc(tx - 4 * scale, ty - 28 * scale, 15 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Bridges
  for (const b of br) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(b.x - 58, b.y - 28, 116, 62);

    ctx.fillStyle = '#7a5230';
    ctx.strokeStyle = '#472d17';
    ctx.lineWidth = 4;
    ctx.fillRect(b.x - 56, b.y - 32, 112, 64);
    ctx.strokeRect(b.x - 56, b.y - 32, 112, 64);

    ctx.fillStyle = '#9c6b40';
    for (let px = -46; px <= 40; px += 14) {
      ctx.fillRect(b.x + px, b.y - 28, 9, 56);
    }
  }

  // 7. Player Spawn & Bank (780, 4520)
  ctx.strokeStyle = 'rgba(120, 220, 255, 0.65)';
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, sp.safeRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#b8b09c';
  ctx.strokeStyle = '#595243';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, 115, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#d99b26';
  ctx.strokeStyle = '#5c3c0c';
  ctx.lineWidth = 4;
  ctx.fillRect(sp.x - 26, sp.y - 18, 52, 36);
  ctx.strokeRect(sp.x - 26, sp.y - 18, 52, 36);

  // 8. Skilling camps
  const drawSkillingCamp = (camp, tier) => {
    const badgeColor = tier === 1 ? '#4ea8de' : tier === 2 ? '#e9c46a' : '#e76f51';
    ctx.fillStyle = 'rgba(255, 248, 220, 0.25)';
    ctx.beginPath();
    ctx.arc(camp.x, camp.y, 88, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f4a261';
    ctx.beginPath();
    ctx.arc(camp.x, camp.y, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = badgeColor;
    ctx.beginPath();
    ctx.arc(camp.x - 42, camp.y - 16, 16, 0, Math.PI * 2);
    ctx.arc(camp.x + 42, camp.y + 14, 16, 0, Math.PI * 2);
    ctx.fill();
  };

  for (const c of s1) drawSkillingCamp(c, 1);
  for (const c of s2) drawSkillingCamp(c, 2);
  for (const c of s3) drawSkillingCamp(c, 3);

  // 9. Mob pockets (spread radius 320)
  const drawMobPocket = (pocket, tier) => {
    const ringColor =
      tier === 1 ? 'rgba(120, 200, 90, 0.35)' :
      tier === 2 ? 'rgba(235, 175, 60, 0.38)' :
                   'rgba(220, 85, 70, 0.42)';
    const markerColor =
      tier === 1 ? '#52b788' :
      tier === 2 ? '#f4a261' :
                   '#e63946';

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(pocket.x, pocket.y, mobSpreadRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const offsets = [
      [-48, -24], [48, -20], [0, -52], [-34, 34], [38, 32]
    ];
    for (const [ox, oy] of offsets) {
      ctx.fillStyle = markerColor;
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pocket.x + ox, pocket.y + oy, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  };

  for (const p of m1) drawMobPocket(p, 1);
  for (const p of m2) drawMobPocket(p, 2);
  for (const p of m3) drawMobPocket(p, 3);

  // 10. Borders + tier pins
  ctx.strokeStyle = '#4d3a22';
  ctx.lineWidth = 10;
  ctx.strokeRect(
    playableBounds.min,
    playableBounds.min,
    playableBounds.max - playableBounds.min,
    playableBounds.max - playableBounds.min
  );

  ctx.strokeStyle = '#8c6d42';
  ctx.lineWidth = 18;
  ctx.strokeRect(
    outerBorder.min,
    outerBorder.min,
    outerBorder.max - outerBorder.min,
    outerBorder.max - outerBorder.min
  );

  if (zoom >= 0.32) {
    const drawPin = (text, x, y, bg = '#f3e5c0') => {
      ctx.font = 'bold 24px system-ui, sans-serif';
      const padX = 16;
      const tw = ctx.measureText(text).width + padX * 2;
      const th = 38;
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#4a351b';
      ctx.lineWidth = 3;
      ctx.fillRect(x - tw / 2, y - th / 2, tw, th);
      ctx.strokeRect(x - tw / 2, y - th / 2, tw, th);
      ctx.fillStyle = '#23170a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y);
    };

    drawPin('Spawn & Bank', sp.x, sp.y - 140, '#d8f3dc');
    drawPin('Tier 1', 1680, 4050);
    drawPin('Tier 2', t2Center.x, t2Center.y - 40, '#ffe8a3');
    drawPin('Tier 3', 3850, 1450, '#ffccd5');
  }

  // 11. Player marker
  ctx.fillStyle = '#38bdf8';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(state.worldX, state.worldY, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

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
  } else {
    state.running = true;
    state.actionName = area.action || 'Gathering';
    if (typeof area.worldX === 'number' && typeof area.worldY === 'number') {
      const clamped = clampWorldCoords(area.worldX, area.worldY);
      state.worldX = clamped.x;
      state.worldY = clamped.y;
    }
    addChat('Near', `Started ${state.actionName} in ${area.name}.`);
  }
  syncHud();
  drawField();
});

bountyBtn?.addEventListener('click', () => {
  state.zoneId = 'timberline_ridge';
  state.areaId = 'ridge_outpost';
  const target = VERDANT_FRONTIER_DATA.mobPockets.tier3[0];
  const clamped = clampWorldCoords(target.x, target.y);
  state.worldX = clamped.x;
  state.worldY = clamped.y;
  state.running = true;
  state.actionName = 'Bounty Hunt';
  addChat('Near', 'Slayer Bounty active in Ridge Slayers!');
  syncHud();
  drawField();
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
      const { area } = getCurrentArea();
      if (typeof area.worldX === 'number' && typeof area.worldY === 'number') {
        const clamped = clampWorldCoords(area.worldX, area.worldY);
        state.worldX = clamped.x;
        state.worldY = clamped.y;
      }
      modalBackdrop.classList.add('hidden');
      addChat('Near', `Traveled to ${area.name}.`);
      syncHud();
      drawField();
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

setInterval(() => {
  if (state.running) {
    state.combatXp += 25;
    if (state.combatXp >= state.combatLv * 100) {
      state.combatXp -= state.combatLv * 100;
      state.combatLv += 1;
      addChat('World', `Combat Level up! Now Combat Lv ${state.combatLv}.`);
    }
    const matchedSkill = state.skills.find(
      (s) => state.actionName && state.actionName.toLowerCase().includes(s.name.toLowerCase())
    );
    if (matchedSkill) {
      matchedSkill.xp += 30;
      if (matchedSkill.xp >= matchedSkill.lv * 100 && matchedSkill.lv < 120) {
        matchedSkill.xp -= matchedSkill.lv * 100;
        matchedSkill.lv += 1;
        state.totalSkillLv += 1;
      }
    }
    syncHud();
  }
  drawField();
}, 1000);

syncHud();
drawField();
