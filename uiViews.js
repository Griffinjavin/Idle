import { SKILLS, SKILL_LIST } from './skills.js';
import { ITEMS, ITEM_LIST, getItem } from './items.js';
import { ZONES, getZoneById } from './zones.js';
import { MAX_SKILL_LEVEL, MAX_COMBAT_LEVEL, COMBAT_SOFT_CAP } from './progression.js';
import { addBagItem, removeBagItem, getBagQty } from './tickEngine.js';

const skillCardCache = new Map();
const startTimeMs = Date.now();

export function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = sec % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${rem}s`;
  return `${mins}m ${rem}s`;
}

export function getBossRemainingSeconds(zone) {
  const cycle = zone.boss.respawnSeconds || 3600;
  const elapsed = Math.floor((Date.now() - startTimeMs) / 1000);
  return cycle - (elapsed % cycle);
}

export function renderHud(state) {
  const zone = getZoneById(state.location.zoneId);
  const area =
    state.location.areaId === zone.town.id
      ? zone.town
      : zone.subAreas.find((a) => a.id === state.location.areaId) || zone.town;

  const areaLabel = document.getElementById('area-label');
  const statusEl = document.getElementById('active-status');
  const primaryBtn = document.getElementById('primary-action-btn');
  const xpText = document.getElementById('xp-text');

  if (areaLabel) {
    areaLabel.textContent = `${area.name} • ${zone.tiers}`;
  }

  if (statusEl) {
    if (!state.activeAction) {
      statusEl.textContent = 'Idle';
    } else if (state.activeAction.type === 'gather') {
      const sk = SKILLS[state.activeAction.skillId];
      statusEl.textContent = `${sk?.name || 'Gathering'} (${state.activeAction.remainingYield || 0} left)`;
    } else if (state.activeAction.type === 'produce') {
      const sk = SKILLS[state.activeAction.skillId];
      statusEl.textContent = `${sk?.name || 'Crafting'} Active`;
    } else if (state.activeAction.type === 'combat') {
      statusEl.textContent = `Fighting (${state.combat.activeStyle.toUpperCase()})`;
    }
  }

  if (primaryBtn) {
    if (area.safe) {
      primaryBtn.disabled = true;
      primaryBtn.textContent = 'Safe in Town';
    } else if (state.activeAction) {
      primaryBtn.disabled = false;
      primaryBtn.textContent = 'Stop Action';
    } else if (area.actionType === 'combat') {
      primaryBtn.disabled = false;
      primaryBtn.textContent = `Fight (${area.levels})`;
    } else {
      primaryBtn.disabled = false;
      primaryBtn.textContent = `Start ${area.actionType[0].toUpperCase() + area.actionType.slice(1)}`;
    }
  }

  const style = state.combat.activeStyle || 'melee';
  const combatLv = state.combat.styles[style]?.level ?? 1;
  const totalSkillLv = Object.values(state.skills).reduce((sum, s) => sum + s.level, 0);
  if (xpText) {
    const capTag = combatLv > MAX_COMBAT_LEVEL ? ` (SoftCap ${COMBAT_SOFT_CAP})` : '';
    xpText.textContent = `Combat Lv ${combatLv}/${MAX_COMBAT_LEVEL}${capTag} • Total Skill Lv ${totalSkillLv}/${SKILL_LIST.length * MAX_SKILL_LEVEL}`;
  }
}

export function renderTabDrawer(tabName, state, actions) {
  const drawerBody = document.getElementById('drawer-body');
  if (!drawerBody) return;

  if (tabName === 'home') {
    const style = state.combat.activeStyle || 'melee';
    const slots = ['weapon', 'offhand', 'head', 'chest', 'legs', 'accessory'];
    drawerBody.innerHTML = `
      <div style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;">
        <strong>Gold: ${state.gold.toLocaleString()}</strong>
        <div style="display:flex;gap:6px;">
          ${['melee', 'ranged', 'magic']
            .map(
              (st) => `<button data-style="${st}" style="padding:4px 8px;border-radius:6px;border:1px solid #2c3b4e;background:${
                style === st ? '#38b26f' : '#10151c'
              };color:${style === st ? '#062112' : '#f1f5f9'};font-weight:700;font-size:11px;">
                ${st.toUpperCase()} (${state.combat.styles[st].level})
              </button>`
            )
            .join('')}
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        ${slots
          .map((slot) => {
            const item = getItem(state.equipment[slot]);
            return `<div style="background:#10151c;border:1px solid #2c3b4e;border-radius:8px;padding:8px;">
              <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;">${slot}</div>
              <div style="font-weight:700;font-size:13px;margin-top:2px;">${item ? `${item.name} [${item.tier}]` : 'Empty'}</div>
            </div>`;
          })
          .join('')}
      </div>
    `;

    drawerBody.querySelectorAll('[data-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.combat.activeStyle = btn.dataset.style;
        actions.onStateChange();
        renderTabDrawer('home', state, actions);
      });
    });
    return;
  }

  if (tabName === 'bag') {
    if (!state.bag.length) {
      drawerBody.innerHTML = '<p style="color:#94a3b8;font-size:13px;">Your bag is empty.</p>';
      return;
    }
    drawerBody.innerHTML = state.bag
      .map((entry) => {
        const item = getItem(entry.id);
        if (!item) return '';
        const canEquip = Boolean(item.slot);
        const canHeal = item.category === 'consumable' && item.heal;
        return `<div style="display:flex;justify-content:space-between;align-items:center;background:#10151c;border:1px solid #2c3b4e;border-radius:8px;padding:8px 10px;margin-bottom:8px;">
          <div>
            <div style="font-weight:700;font-size:13px;">${item.name} <span style="color:#e5b84b;">[${item.tier}]</span></div>
            <div style="font-size:11px;color:#94a3b8;">Qty: ${entry.qty} • ${item.category}</div>
          </div>
          <div style="display:flex;gap:6px;">
            ${
              canEquip
                ? `<button data-equip="${item.id}" style="padding:5px 8px;border-radius:6px;border:none;background:#3b82f6;color:#fff;font-weight:700;font-size:11px;">Equip</button>`
                : ''
            }
            ${
              canHeal
                ? `<button data-use="${item.id}" style="padding:5px 8px;border-radius:6px;border:none;background:#38b26f;color:#062112;font-weight:700;font-size:11px;">Eat (+${item.heal} HP)</button>`
                : ''
            }
          </div>
        </div>`;
      })
      .join('');

    drawerBody.querySelectorAll('[data-equip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = getItem(btn.dataset.equip);
        if (!item?.slot) return;
        const prev = state.equipment[item.slot];
        state.equipment[item.slot] = item.id;
        removeBagItem(state, item.id, 1);
        if (prev && prev !== item.id) addBagItem(state, prev, 1);
        actions.onStateChange();
        renderTabDrawer('bag', state, actions);
      });
    });

    drawerBody.querySelectorAll('[data-use]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = getItem(btn.dataset.use);
        if (!item?.heal) return;
        if (removeBagItem(state, item.id, 1)) {
          state.combat.hp = Math.min(state.combat.maxHp, state.combat.hp + item.heal);
          actions.onStateChange();
          renderTabDrawer('bag', state, actions);
        }
      });
    });
    return;
  }

  if (tabName === 'skills') {
    const savedScroll = drawerBody.scrollTop;
    let listEl = drawerBody.querySelector('#skills-cached-list');
    if (!listEl) {
      drawerBody.innerHTML = '<div id="skills-cached-list"></div>';
      listEl = drawerBody.querySelector('#skills-cached-list');
    }

    SKILL_LIST.forEach((sk) => {
      const skState = state.skills[sk.id] || { level: 1, xp: 0 };
      let card = skillCardCache.get(sk.id);
      if (!card) {
        card = document.createElement('div');
        card.style.cssText =
          'display:flex;justify-content:space-between;align-items:center;background:#10151c;border:1px solid #2c3b4e;border-radius:8px;padding:8px 10px;margin-bottom:8px;';
        card.innerHTML = `
          <div>
            <div class="sk-title" style="font-weight:700;font-size:13px;"></div>
            <div class="sk-sub" style="font-size:11px;color:#94a3b8;"></div>
          </div>
          <button class="sk-act" style="padding:5px 8px;border-radius:6px;border:none;background:#e5b84b;color:#10151c;font-weight:700;font-size:11px;">Train</button>
        `;
        card.querySelector('.sk-act').addEventListener('click', () => {
          actions.onStartSkill(sk.id);
        });
        skillCardCache.set(sk.id, card);
      }

      if (!card.parentElement) listEl.appendChild(card);
      card.querySelector('.sk-title').textContent = `${sk.name} — Lv ${skState.level}/${sk.maxLevel}`;
      card.querySelector('.sk-sub').textContent = `XP: ${Math.floor(skState.xp).toLocaleString()} • ${sk.category}`;
    });

    drawerBody.scrollTop = savedScroll;
    return;
  }

  if (tabName === 'market') {
    const tradeableItems = ITEM_LIST.filter((it) => it.value > 0).slice(0, 12);
    drawerBody.innerHTML = `
      <div style="margin-bottom:10px;font-size:12px;color:#94a3b8;">Wallet: <strong style="color:#e5b84b;">${state.gold.toLocaleString()} Gold</strong></div>
      ${tradeableItems
        .map((item) => {
          const owned = getBagQty(state, item.id);
          return `<div style="display:flex;justify-content:space-between;align-items:center;background:#10151c;border:1px solid #2c3b4e;border-radius:8px;padding:8px 10px;margin-bottom:8px;">
            <div>
              <div style="font-weight:700;font-size:13px;">${item.name} <span style="color:#94a3b8;">[${item.tier}]</span></div>
              <div style="font-size:11px;color:#94a3b8;">Value: ${item.value}g • In Bag: ${owned}</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button data-buy="${item.id}" style="padding:5px 8px;border-radius:6px;border:none;background:#38b26f;color:#062112;font-weight:700;font-size:11px;">Buy</button>
              <button data-sell="${item.id}" ${owned <= 0 ? 'disabled' : ''} style="padding:5px 8px;border-radius:6px;border:none;background:#3b82f6;color:#fff;font-weight:700;font-size:11px;opacity:${owned <= 0 ? 0.4 : 1};">Sell</button>
            </div>
          </div>`;
        })
        .join('')}
    `;

    drawerBody.querySelectorAll('[data-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = getItem(btn.dataset.buy);
        if (!item || state.gold < item.value) return;
        state.gold -= item.value;
        addBagItem(state, item.id, 1);
        actions.onStateChange();
        renderTabDrawer('market', state, actions);
      });
    });

    drawerBody.querySelectorAll('[data-sell]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = getItem(btn.dataset.sell);
        if (!item || !removeBagItem(state, item.id, 1)) return;
        state.gold += item.value;
        actions.onStateChange();
        renderTabDrawer('market', state, actions);
      });
    });
    return;
  }

  if (tabName === 'menu') {
    drawerBody.innerHTML = `
      <div style="display:grid;gap:10px;">
        <button id="open-item-index-btn" style="padding:12px;border-radius:10px;border:1px solid #e5b84b;background:#10151c;color:#e5b84b;font-weight:800;text-align:left;">
          Item Index (T0–T9 Codex & Inspector)
        </button>
        <button id="open-boss-timers-btn" style="padding:12px;border-radius:10px;border:1px solid #2c3b4e;background:#10151c;color:#f1f5f9;font-weight:800;text-align:left;">
          Timed Map Bosses (All 5 Zones)
        </button>
        <div style="background:#10151c;border:1px solid #2c3b4e;border-radius:10px;padding:10px;font-size:12px;color:#94a3b8;">
          Auto-Save is active silently in the background. Offline idle progression caps at <strong>12 hours</strong>.
        </div>
      </div>
    `;

    drawerBody.querySelector('#open-item-index-btn')?.addEventListener('click', () => openItemIndexModal());
    drawerBody.querySelector('#open-boss-timers-btn')?.addEventListener('click', () => openBossTimersModal());
  }
}

export function openZoneMapModal(state, onTravel) {
  const backdrop = document.getElementById('modal-backdrop');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  if (!backdrop || !titleEl || !bodyEl) return;

  const currentZone = getZoneById(state.location.zoneId);
  titleEl.textContent = `${currentZone.name} (${currentZone.tiers})`;

  bodyEl.innerHTML = `
    <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:10px;border-bottom:1px solid #2c3b4e;">
      ${ZONES.map(
        (z) => `<button data-switch-zone="${z.id}" style="padding:6px 8px;border-radius:8px;border:1px solid #2c3b4e;background:${
          z.id === currentZone.id ? '#e5b84b' : '#10151c'
        };color:${z.id === currentZone.id ? '#10151c' : '#f1f5f9'};font-weight:700;font-size:11px;white-space:nowrap;">
          ${z.name.split(' ')[0]} (${z.tiers})
        </button>`
      ).join('')}
    </div>

    <div style="background:#10151c;border:1px solid #2c3b4e;border-radius:8px;padding:8px 10px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;">
      <div>
        <div style="font-weight:700;font-size:13px;">${currentZone.town.name} (Town Hub)</div>
        <div style="font-size:11px;color:#94a3b8;">${currentZone.levelRange}</div>
      </div>
      <button data-travel-area="${currentZone.town.id}" style="padding:6px 10px;border-radius:8px;border:none;background:#38b26f;color:#062112;font-weight:700;font-size:11px;">
        Travel to Town
      </button>
    </div>

    ${currentZone.subAreas
      .map(
        (sub) => `<div style="display:flex;justify-content:space-between;align-items:center;background:#10151c;border:1px solid #2c3b4e;border-radius:8px;padding:8px 10px;margin-bottom:8px;">
          <div>
            <div style="font-weight:700;font-size:13px;">${sub.name}</div>
            <div style="font-size:11px;color:#94a3b8;">${sub.levels} • ${sub.actionType}</div>
          </div>
          <button data-travel-area="${sub.id}" style="padding:6px 10px;border-radius:8px;border:none;background:#3b82f6;color:#fff;font-weight:700;font-size:11px;">
            Go
          </button>
        </div>`
      )
      .join('')}

    <div style="margin-top:10px;padding:8px 10px;background:#1a1412;border:1px solid #e5b84b;border-radius:8px;font-size:12px;">
      <strong>${currentZone.boss.name}</strong> rises in <span style="color:#e5b84b;font-weight:700;">${formatDuration(
        getBossRemainingSeconds(currentZone)
      )}</span>
    </div>
  `;

  backdrop.classList.remove('hidden');

  bodyEl.querySelectorAll('[data-switch-zone]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.location.zoneId = btn.dataset.switchZone;
      const nextZ = getZoneById(state.location.zoneId);
      state.location.areaId = nextZ.town.id;
      onTravel(nextZ.id, nextZ.town.id);
      openZoneMapModal(state, onTravel);
    });
  });

  bodyEl.querySelectorAll('[data-travel-area]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.location.areaId = btn.dataset.travelArea;
      onTravel(currentZone.id, btn.dataset.travelArea);
      backdrop.classList.add('hidden');
    });
  });
}

export function openItemIndexModal() {
  const backdrop = document.getElementById('modal-backdrop');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  if (!backdrop || !titleEl || !bodyEl) return;

  titleEl.textContent = 'Item Index (T0–T9)';
  bodyEl.innerHTML = `
    <input id="item-search-input" type="text" placeholder="Search item or tier..." style="width:100%;padding:8px;border-radius:8px;border:1px solid #2c3b4e;background:#10151c;color:#f1f5f9;margin-bottom:10px;font-size:12px;" />
    <div id="item-index-list"></div>
  `;

  const listEl = bodyEl.querySelector('#item-index-list');
  const searchInput = bodyEl.querySelector('#item-search-input');

  function paintList(query = '') {
    const q = query.trim().toLowerCase();
    const matches = ITEM_LIST.filter(
      (it) => !q || it.name.toLowerCase().includes(q) || it.tier.toLowerCase().includes(q) || it.category.toLowerCase().includes(q)
    );
    listEl.innerHTML = matches
      .map(
        (it) => `<div style="background:#10151c;border:1px solid #2c3b4e;border-radius:8px;padding:8px 10px;margin-bottom:8px;">
          <div style="font-weight:700;font-size:13px;">${it.name} <span style="color:#e5b84b;">[${it.tier}]</span></div>
          <div style="font-size:11px;color:#94a3b8;">${it.category} • Req Lv ${it.reqLevel || 1}</div>
          <div style="font-size:11px;color:#38bdf8;margin-top:2px;">Where to find: ${it.source || 'World'}</div>
        </div>`
      )
      .join('');
  }

  paintList();
  searchInput?.addEventListener('input', (e) => paintList(e.target.value));
  backdrop.classList.remove('hidden');
}

export function openBossTimersModal() {
  const backdrop = document.getElementById('modal-backdrop');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  if (!backdrop || !titleEl || !bodyEl) return;

  titleEl.textContent = 'Timed Map Bosses';
  bodyEl.innerHTML = ZONES.map(
    (z) => `<div style="background:#10151c;border:1px solid #2c3b4e;border-radius:8px;padding:8px 10px;margin-bottom:8px;">
      <div style="font-weight:700;font-size:13px;">${z.boss.name}</div>
      <div style="font-size:11px;color:#94a3b8;">${z.name} (${z.tiers})</div>
      <div style="font-size:12px;color:#e5b84b;margin-top:3px;">Spawns in: ${formatDuration(getBossRemainingSeconds(z))}</div>
    </div>`
  ).join('');

  backdrop.classList.remove('hidden');
}
