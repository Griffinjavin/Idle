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
      { id: 'sunveil_town', name: 'Sunveil Town', safe: true, action: null, color: '#17251e' },
      { id: 'whisper_woods', name: 'Whisper Woods', safe: false, action: 'Woodcutting', color: '#182b21' },
      { id: 'sunveil_quarry', name: 'Sunveil Quarry', safe: false, action: 'Mining', color: '#22262c' }
    ]
  },
  {
    id: 'timberline_ridge',
    name: 'Timberline Iron Ridge',
    subAreas: [
      { id: 'iron_crag', name: 'Iron Crag', safe: false, action: 'Mining', color: '#1f242d' },
      { id: 'ridge_outpost', name: 'Ridge Slayers', safe: false, action: 'Combat', color: '#2b1b1b' }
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
  activeTab: null
};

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
  const { area } = getCurrentArea();

  ctx.fillStyle = area.color || '#141c24';
  ctx.fillRect(0, 0, w, h);

  // Subtle grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const cx = w * 0.5;
  const cy = h * 0.5;

  if (area.safe) {
    ctx.strokeStyle = '#e5b84b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const spots = [
      { dx: -64, dy: -44, color: '#38b26f' },
      { dx: 64, dy: -44, color: '#f87171' },
      { dx: 0, dy: -76, color: '#e5b84b' }
    ];
    spots.forEach((s, i) => {
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(cx + s.dx, cy + s.dy, state.running && i === 0 ? 15 : 12, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Player marker
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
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
  drawField();
});

bountyBtn?.addEventListener('click', () => {
  state.zoneId = 'timberline_ridge';
  state.areaId = 'ridge_outpost';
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
      modalBackdrop.classList.add('hidden');
      const { area } = getCurrentArea();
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
