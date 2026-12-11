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

const state = {
  zoneId: 'sunveil_crossing',
  areaId: 'sunveil_town',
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
  activeTab: null,
  popups: []
};

function spawnPopup(text, color = '#e5b84b') {
  state.popups.push({
    text,
    color,
    ox: (Math.random() - 0.5) * 36,
    oy: -42,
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

function renderDrawerContent() {
  if (!drawerBody || !state.activeTab) return;

  if (state.activeTab === 'home') {
    const { zone, area } = getCurrentArea();
    drawerBody.innerHTML = `
      <p class="sub-text">Adventurer • Combat Lv <strong>${state.combatLv}</strong> • Gold: <strong>${state.gold}g</strong></p>
      <p class="sub-text">Location: <strong>${zone.name}</strong> — ${area.name}</p>
      <p class="sub-text">Tap <strong>Map</strong> to travel out of town and gather or fight mobs.</p>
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
      <button id="sell-log-btn" type="button" style="margin-top:8px;padding:8px 12px;border:none;border-radius:8px;background:#e5b84b;color:#111;font-weight:700;">Sell 1x Oak Logs (+15g)</button>
    `;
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
      <p class="sub-text">Max Skill Cap: 120 • Max Combat Cap: 250</p>
      <button id="reset-town-btn" type="button" style="margin-top:8px;padding:8px 12px;border:none;border-radius:8px;background:#233042;color:#f1f5f9;font-weight:700;">Return to Sunveil Town</button>
    `;
    document.getElementById('reset-town-btn')?.addEventListener('click', () => {
      state.zoneId = 'sunveil_crossing';
      state.areaId = 'sunveil_town';
      state.running = false;
      state.actionName = null;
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

function drawTree25D(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trunk
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(-4, -10, 8, 15);

  // Layered 2.5D canopy
  ctx.fillStyle = '#1f5c36';
  ctx.beginPath();
  ctx.arc(0, -16, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2e7d4b';
  ctx.beginPath();
  ctx.arc(-3, -20, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawRock25D(ctx, x, y, oreColor = '#64748b', isTarget = false) {
  ctx.save();
  ctx.translate(x, y);

  if (isTarget) {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 4, 20, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Faceted 2.5D boulder
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.moveTo(-13, 4);
  ctx.lineTo(-9, -9);
  ctx.lineTo(4, -12);
  ctx.lineTo(13, -3);
  ctx.lineTo(10, 5);
  ctx.closePath();
  ctx.fill();

  // Ore / Rune Essence veins
  ctx.fillStyle = oreColor;
  ctx.beginPath();
  ctx.arc(-3, -4, 3.5, 0, Math.PI * 2);
  ctx.arc(5, -2, 2.8, 0, Math.PI * 2);
  ctx.fill();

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

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 9 - bobOffset, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Monster body
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.ellipse(0, -2, 13, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Horns / crest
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

  // Glowing eyes
  ctx.fillStyle = '#fde047';
  ctx.fillRect(-5, -5, 3, 3);
  ctx.fillRect(2, -5, 3, 3);

  ctx.restore();
}

function drawPlayer25D(ctx, x, y, timeSec, isWorking) {
  const stride = isWorking ? Math.sin(timeSec * 10) * 3 : Math.sin(timeSec * 2.5) * 1.2;
  const swing = isWorking ? Math.sin(timeSec * 9) * 0.65 : 0;

  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 14, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots / legs
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-6, 3 + stride * 0.4, 4.5, 8);
  ctx.fillRect(1.5, 3 - stride * 0.4, 4.5, 8);

  // Torso tunic / plate
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.roundRect(-8, -9, 16, 14, 4);
  ctx.fill();
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Belt
  ctx.fillStyle = '#b45309';
  ctx.fillRect(-8, 1, 16, 3);

  // Weapon / tool arm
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

  // Head
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath();
  ctx.arc(0, -17, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // Hair / adventure cap
  ctx.fillStyle = '#e5b84b';
  ctx.beginPath();
  ctx.arc(0, -19.5, 7.8, Math.PI, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-3.5, -17.5, 2, 2.5);
  ctx.fillRect(1.5, -17.5, 2, 2.5);

  ctx.restore();
}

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

  // Base terrain
  ctx.fillStyle = area.ground || '#141c24';
  ctx.fillRect(0, 0, w, h);

  // Grass / turf patches
  ctx.fillStyle = area.turf || '#1c2833';
  for (let gx = 28; gx < w; gx += 76) {
    for (let gy = 148; gy < h - 85; gy += 72) {
      ctx.beginPath();
      ctx.ellipse(gx, gy, 22, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const cx = w * 0.5;
  const cy = h * 0.52;

  // Dirt trail / clearing path
  ctx.strokeStyle = area.path || '#4a3d2d';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 110, cy + 70);
  ctx.quadraticCurveTo(cx, cy + 12, cx + 110, cy - 55);
  ctx.stroke();

  // Scenery trees around border
  drawTree25D(ctx, cx - 125, cy - 75, 1.05);
  drawTree25D(ctx, cx + 128, cy - 82, 0.95);
  drawTree25D(ctx, cx - 130, cy + 55, 1);

  if (area.safe) {
    // Town plaza ring & warm hearth stone
    ctx.strokeStyle = '#e5b84b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 66, 36, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(cx + 58, cy - 26, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(cx + 58, cy - 31, 6 + Math.sin(timeSec * 8) * 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Active gathering nodes & mob around clearing
    const isCombat = area.action === 'Combat' || state.actionName === 'Bounty Hunt';
    const isWood = area.action === 'Woodcutting';

    if (isWood) {
      drawTree25D(ctx, cx - 66, cy - 34, 1.1);
      drawTree25D(ctx, cx + 68, cy - 30, 1.05);
    } else {
      drawRock25D(
        ctx,
        cx - 66,
        cy - 34,
        area.accent || '#60a5fa',
        state.running && !isCombat
      );
      drawRock25D(ctx, cx + 68, cy - 28, '#38bdf8', false);
    }

    const mobBob = Math.sin(timeSec * 4) * 2.5;
    drawMob25D(ctx, cx + 4, cy - 74, mobBob, state.running && isCombat);
  }

  // Player 2.5D model
  drawPlayer25D(ctx, cx, cy, timeSec, state.running);

  // Floating popups
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const p = state.popups[i];
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, cx + p.ox, cy + p.oy);
    p.oy -= 0.7;
    p.alpha -= 0.018;
    if (p.alpha <= 0) state.popups.splice(i, 1);
  }
  ctx.globalAlpha = 1;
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
      modalBackdrop.classList.add('hidden');
      const { area } = getCurrentArea();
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
  if (state.running) {
    state.combatXp += 25;
    spawnPopup('+25 XP', '#38b26f');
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
}, 1000);

function loop(nowMs) {
  drawField(nowMs);
  requestAnimationFrame(loop);
}

syncHud();
requestAnimationFrame(loop);
