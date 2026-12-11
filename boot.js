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

const WORLD_SIZE = 1200;
const PLAYER_SPEED = 165; // world units/sec, independent of zoom
const MIN_ZOOM = 0.65;
const MAX_ZOOM = 1.65;
const ZOOM_STEP = 0.15;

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
        ground: '#20252e',
        turf: '#2b323d',
        path: '#52493c',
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
      }
    ]
  }
];

function rollDepletionCharges() {
  return Math.floor(Math.random() * 8) + 1;
}

const state = {
  zoneId: 'sunveil_crossing',
  areaId: 'sunveil_town',
  running: false,
  actionName: null,
  combatLv: 1,
  combatXp: 0,
  totalSkillLv: 9,
  gold: 100,
  zoom: 1,
  player: {
    x: 600,
    y: 600,
    targetX: 600,
    targetY: 600,
    moving: false
  },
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
  nodes: [
    { id: 'node_a', kind: 'rock', label: 'Rune Essence Rock', item: 'Rune Essence', color: '#38bdf8', charges: rollDepletionCharges(), respawnSec: 0, x: 525, y: 555 },
    { id: 'node_b', kind: 'rock', label: 'Copper Vein', item: 'Copper Ore', color: '#d97706', charges: rollDepletionCharges(), respawnSec: 0, x: 685, y: 565 },
    { id: 'node_c', kind: 'rock', label: 'Rune Essence Cluster', item: 'Rune Essence', color: '#38bdf8', charges: rollDepletionCharges(), respawnSec: 0, x: 540, y: 690 },
    { id: 'tree_a', kind: 'tree', label: 'Oak Tree', item: 'Oak Logs', color: '#2e7d4b', charges: rollDepletionCharges(), respawnSec: 0, x: 525, y: 555 },
    { id: 'tree_b', kind: 'tree', label: 'Pine Tree', item: 'Pine Logs', color: '#1f5c36', charges: rollDepletionCharges(), respawnSec: 0, x: 685, y: 565 },
    { id: 'tree_c', kind: 'tree', label: 'Elder Oak', item: 'Oak Logs', color: '#38b26f', charges: rollDepletionCharges(), respawnSec: 0, x: 665, y: 690 }
  ],
  mob: {
    x: 615,
    y: 495,
    name: 'Ridge Stalker'
  },
  sceneryTrees: [
    { x: 430, y: 470, s: 1.05 },
    { x: 775, y: 465, s: 0.95 },
    { x: 425, y: 710, s: 1.0 },
    { x: 785, y: 725, s: 1.1 },
    { x: 350, y: 590, s: 0.9 },
    { x: 840, y: 600, s: 1.05 }
  ],
  targetNodeId: 'node_a',
  activeTab: null,
  popups: []
};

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
    x: wx + (Math.random() - 0.5) * 28,
    y: wy,
    alpha: 1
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

function getAreaNodePool(action) {
  if (action === 'Woodcutting') {
    return state.nodes.filter((n) => n.kind === 'tree');
  }
  return state.nodes.filter((n) => n.kind === 'rock');
}

function pickNextAvailableNode(action) {
  const pool = getAreaNodePool(action);
  const ready = pool.find((n) => n.charges > 0 && n.respawnSec <= 0);
  if (ready) {
    state.targetNodeId = ready.id;
    return ready;
  }
  return pool[0] || null;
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
}

function renderDrawerContent() {
  if (!drawerBody || !state.activeTab) return;

  if (state.activeTab === 'home') {
    const { zone, area } = getCurrentArea();
    const target = state.nodes.find((n) => n.id === state.targetNodeId);
    const nodeLine = target
      ? `Target: <strong>${target.label}</strong> (${target.charges > 0 ? `${target.charges} left` : `Respawn ${target.respawnSec}s`})`
      : '';
    drawerBody.innerHTML = `
      <p class="sub-text">Adventurer • Combat Lv <strong>${state.combatLv}</strong> • Gold: <strong>${state.gold}g</strong></p>
      <p class="sub-text">Location: <strong>${zone.name}</strong> — ${area.name} (${Math.round(state.player.x)}, ${Math.round(state.player.y)})</p>
      <p class="sub-text">${nodeLine}</p>
      <p class="sub-text">Double-tap to move • Use + / − to zoom.</p>
    `;
  } else if (state.activeTab === 'bag') {
    drawerBody.innerHTML = Object.entries(state.bag)
      .map(([item, qty]) => `<div class="sub-text">• <strong>${item}</strong>: ${qty}</div>`)
      .join('');
  } else if (state.activeTab === 'skills') {
    drawerBody.innerHTML = state.skills
      .map((s) => `<div class="sub-text"><strong>${s.name}</strong> — Lv ${s.lv}/120 (${s.xp} XP)</div>`)
      .join('');
  } else if (state.activeTab === 'market') {
    drawerBody.innerHTML = `
      <p class="sub-text">Gold Balance: <strong>${state.gold}g</strong></p>
      <button id="sell-essence-btn" type="button" style="margin-top:8px;margin-right:8px;padding:8px 12px;border:none;border-radius:8px;background:#38bdf8;color:#071926;font-weight:700;">Sell 1x Rune Essence (+12g)</button>
      <button id="sell-log-btn" type="button" style="margin-top:8px;padding:8px 12px;border:none;border-radius:8px;background:#e5b84b;color:#111;font-weight:700;">Sell 1x Oak Logs (+15g)</button>
    `;
    document.getElementById('sell-essence-btn')?.addEventListener('click', () => {
      if ((state.bag['Rune Essence'] || 0) > 0) {
        state.bag['Rune Essence'] -= 1;
        state.gold += 12;
        addChat('World', 'Sold 1x Rune Essence for 12g.');
        renderDrawerContent();
      } else {
        addChat('World', 'No Rune Essence left to sell.');
      }
    });
    document.getElementById('sell-log-btn')?.addEventListener('click', () => {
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
      <p class="sub-text">IdleMMO 2.5D Mobile Build</p>
      <p class="sub-text">Max Skill Cap: 120 • Max Combat Cap: 250 • Node Cap: 1–8</p>
      <button id="reset-town-btn" type="button" style="margin-top:8px;padding:8px 12px;border:none;border-radius:8px;background:#233042;color:#f1f5f9;font-weight:700;">Return to Sunveil Town</button>
    `;
    document.getElementById('reset-town-btn')?.addEventListener('click', () => {
      state.zoneId = 'sunveil_crossing';
      state.areaId = 'sunveil_town';
      state.running = false;
      state.actionName = null;
      resetPlayerToSpawn();
      drawer?.classList.add('hidden');
      navTabs.forEach((b) => b.classList.remove('active'));
      state.activeTab = null;
      syncHud();
    });
  }
}

function syncHud() {
  const { area } = getCurrentArea();
  if (areaLabel) areaLabel.textContent = area.name;
  if (playersHere) playersHere.textContent = 'Players here: 1';
  if (activeStatus) {
    const target = state.nodes.find((n) => n.id === state.targetNodeId);
    if (state.running && state.actionName) {
      const chargeInfo = target && target.charges > 0 ? ` (${target.charges} left)` : '';
      activeStatus.textContent = `${state.actionName}${chargeInfo}`;
    } else if (state.player.moving) {
      activeStatus.textContent = 'Walking...';
    } else if (area.safe) {
      activeStatus.textContent = 'Idle (Safe)';
    } else {
      activeStatus.textContent = 'Idle';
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
    xpText.textContent = `Combat Lv ${state.combatLv} • Total Skill Lv ${state.totalSkillLv}`;
  }

  if (state.activeTab && drawer && !drawer.classList.contains('hidden')) {
    renderDrawerContent();
  }
}

function drawTree25D(ctx, x, y, scale = 1, node = null, isTarget = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const depleted = node && (node.charges <= 0 || node.respawnSec > 0);

  if (isTarget && !depleted) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 6, 20, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(-4, -10, 8, 15);

  if (depleted) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${node.respawnSec}s`, 0, -14);
    ctx.restore();
    return;
  }

  ctx.fillStyle = '#1f5c36';
  ctx.beginPath();
  ctx.arc(0, -16, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = node?.color || '#2e7d4b';
  ctx.beginPath();
  ctx.arc(-3, -20, 11, 0, Math.PI * 2);
  ctx.fill();

  if (node) {
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${node.charges}`, 0, -34);
  }

  ctx.restore();
}

function drawRock25D(ctx, x, y, node = null, isTarget = false) {
  ctx.save();
  ctx.translate(x, y);

  const depleted = node && (node.charges <= 0 || node.respawnSec > 0);

  if (isTarget && !depleted) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 4, 20, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = depleted ? '#334155' : '#475569';
  ctx.beginPath();
  ctx.moveTo(-13, 4);
  ctx.lineTo(-9, -9);
  ctx.lineTo(4, -12);
  ctx.lineTo(13, -3);
  ctx.lineTo(10, 5);
  ctx.closePath();
  ctx.fill();

  if (depleted) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${node.respawnSec}s`, 0, -14);
    ctx.restore();
    return;
  }

  const oreColor = node?.color || '#60a5fa';
  ctx.fillStyle = oreColor;
  ctx.beginPath();
  ctx.arc(-3, -4, 3.5, 0, Math.PI * 2);
  ctx.arc(5, -2, 2.8, 0, Math.PI * 2);
  ctx.fill();

  if (node) {
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${node.charges}`, 0, -16);
  }

  ctx.restore();
}

function drawMob25D(ctx, x, y, bobOffset = 0, isTarget = false) {
  ctx.save();
  ctx.translate(x, y + bobOffset);

  if (isTarget) {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 8, 20, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 9 - bobOffset, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.ellipse(0, -2, 13, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fca5a5';
  ctx.beginPath();
  ctx.moveTo(-8, -10);
  ctx.lineTo(-12, -19);
  ctx.lineTo(-3, -12);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(8, -10);
  ctx.lineTo(12, -19);
  ctx.lineTo(3, -12);
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.fillRect(-5, -5, 3, 3);
  ctx.fillRect(2, -5, 3, 3);

  ctx.restore();
}

function drawPlayer25D(ctx, x, y, timeSec, isWorking, isMoving) {
  const animSpeed = isMoving ? 14 : isWorking ? 10 : 2.5;
  const animAmp = isMoving ? 4.5 : isWorking ? 3 : 1.2;
  const stride = Math.sin(timeSec * animSpeed) * animAmp;
  const swing = isWorking && !isMoving ? Math.sin(timeSec * 9) * 0.65 : 0;

  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 14, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-6, 3 + stride * 0.4, 4.5, 8);
  ctx.fillRect(1.5, 3 - stride * 0.4, 4.5, 8);

  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.roundRect(-8, -9, 16, 14, 4);
  ctx.fill();
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#b45309';
  ctx.fillRect(-8, 1, 16, 3);

  ctx.save();
  ctx.translate(9, -4);
  ctx.rotate(swing);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(9, -8);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#f1c27d';
  ctx.beginPath();
  ctx.arc(0, -17, 7.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e5b84b';
  ctx.beginPath();
  ctx.arc(0, -19.5, 7.8, Math.PI, Math.PI * 2);
  ctx.fill();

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
  const now = performance.now();
  const isDoubleTap = now - lastTapMs < 350;
  lastTapMs = now;
  if (isDoubleTap) {
    const { wx, wy } = screenToWorld(e.clientX, e.clientY);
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

  for (const t of state.sceneryTrees) {
    drawTree25D(ctx, t.x, t.y, t.s);
  }

  if (area.safe) {
    ctx.strokeStyle = '#e5b84b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(600, 604, 72, 40, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(665, 574, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(665, 569, 6 + Math.sin(timeSec * 8) * 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const isCombat = area.action === 'Combat' || state.actionName === 'Bounty Hunt';
    const isWood = area.action === 'Woodcutting';

    if (isWood) {
      const trees = state.nodes.filter((n) => n.kind === 'tree');
      trees.forEach((t) => {
        drawTree25D(ctx, t.x, t.y, 1.08, t, state.running && state.targetNodeId === t.id);
      });
    } else if (!isCombat) {
      const rocks = state.nodes.filter((n) => n.kind === 'rock');
      rocks.forEach((r) => {
        drawRock25D(ctx, r.x, r.y, r, state.running && state.targetNodeId === r.id);
      });
    }

    const mobBob = Math.sin(timeSec * 4) * 2.5;
    drawMob25D(ctx, state.mob.x, state.mob.y, mobBob, state.running && isCombat);
  }

  drawPlayer25D(ctx, state.player.x, state.player.y, timeSec, state.running, state.player.moving);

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
  } else {
    state.running = true;
    state.actionName = area.action || 'Gathering';
    if (state.actionName === 'Mining' || state.actionName === 'Woodcutting') {
      const nextNode = pickNextAvailableNode(state.actionName);
      if (nextNode && nextNode.charges <= 0) {
        nextNode.charges = rollDepletionCharges();
        nextNode.respawnSec = 0;
      }
    }
    addChat('Near', `Started ${state.actionName} in ${area.name}.`);
  }
  syncHud();
});

bountyBtn?.addEventListener('click', () => {
  state.zoneId = 'timberline_ridge';
  state.areaId = 'ridge_outpost';
  state.running = true;
  state.actionName = 'Bounty Hunt';
  addChat('Near', 'Slayer Bounty active in Ridge Slayers!');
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
      resetPlayerToSpawn();
      const { area } = getCurrentArea();
      if (area.action === 'Mining' || area.action === 'Woodcutting') {
        const pool = getAreaNodePool(area.action);
        if (pool[0]) state.targetNodeId = pool[0].id;
      }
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

setInterval(() => {
  for (const node of state.nodes) {
    if (node.respawnSec > 0) {
      node.respawnSec -= 1;
      if (node.respawnSec <= 0) {
        node.charges = rollDepletionCharges();
      }
    }
  }

  if (state.running) {
    const isGathering = state.actionName === 'Mining' || state.actionName === 'Woodcutting';

    if (isGathering) {
      let node = state.nodes.find((n) => n.id === state.targetNodeId);
      if (!node || node.charges <= 0 || node.respawnSec > 0) {
        node = pickNextAvailableNode(state.actionName);
      }

      if (node && node.charges > 0 && node.respawnSec <= 0) {
        node.charges -= 1;
        addItemToBag(node.item, 1);
        spawnPopup(`+1 ${node.item}`, '#38b26f');

        const skillObj = state.skills.find((s) => s.name === state.actionName);
        if (skillObj) {
          skillObj.xp += 30;
          if (skillObj.xp >= skillObj.lv * 100 && skillObj.lv < 120) {
            skillObj.xp -= skillObj.lv * 100;
            skillObj.lv += 1;
            state.totalSkillLv += 1;
            addChat('World', `${skillObj.name} leveled up to Lv ${skillObj.lv}!`);
          }
        }

        if (node.charges <= 0) {
          node.respawnSec = 5;
          addChat('Near', `${node.label} depleted! Switching target...`);
          const fallback = pickNextAvailableNode(state.actionName);
          if (fallback) state.targetNodeId = fallback.id;
        }
      } else {
        spawnPopup('Waiting for respawn...', '#94a3b8');
      }
    } else {
      state.combatXp += 25;
      spawnPopup('+25 XP', '#f87171');
      if (state.combatXp >= state.combatLv * 100) {
        state.combatXp -= state.combatLv * 100;
        state.combatLv += 1;
        addChat('World', `Combat Level up! Now Combat Lv ${state.combatLv}.`);
      }
    }

    syncHud();
  }
}, 1000);

let lastFrameMs = performance.now();

function loop(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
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

  drawField(nowMs);
  requestAnimationFrame(loop);
}

syncHud();
requestAnimationFrame(loop);
