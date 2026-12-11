import { MAX_SKILL_LEVEL, MAX_COMBAT_LEVEL, COMBAT_SOFT_CAP, getLevelFromXp } from './progression.js';
import { SKILLS, rollGatherYield, pickNextNode } from './skills.js';
import { getItem } from './items.js';
import { saveGameState } from './autoSave.js';

export const OFFLINE_CAP_MS = 12 * 60 * 60 * 1000; // 12-hour offline cap
const ACTIVE_SPEED_MULTIPLIER = 1.15;

export function addBagItem(state, itemId, qty = 1) {
  if (!itemId || qty <= 0) return;
  const existing = state.bag.find((entry) => entry.id === itemId);
  if (existing) {
    existing.qty += qty;
  } else {
    state.bag.push({ id: itemId, qty });
  }
}

export function removeBagItem(state, itemId, qty = 1) {
  const idx = state.bag.findIndex((entry) => entry.id === itemId);
  if (idx === -1 || state.bag[idx].qty < qty) return false;
  state.bag[idx].qty -= qty;
  if (state.bag[idx].qty <= 0) {
    state.bag.splice(idx, 1);
  }
  return true;
}

export function getBagQty(state, itemId) {
  return state.bag.find((entry) => entry.id === itemId)?.qty ?? 0;
}

export function grantSkillXp(state, skillId, xpGain) {
  const skillState = state.skills[skillId];
  if (!skillState) return false;
  const prevLevel = skillState.level;
  skillState.xp += xpGain;
  const { level } = getLevelFromXp(skillState.xp, { maxLevel: MAX_SKILL_LEVEL });
  skillState.level = level;
  return level > prevLevel;
}

export function grantCombatXp(state, styleId, xpGain) {
  const styleState = state.combat.styles[styleId];
  if (!styleState) return false;
  const prevLevel = styleState.level;
  styleState.xp += xpGain;
  const { level } = getLevelFromXp(styleState.xp, {
    maxLevel: MAX_COMBAT_LEVEL,
    softCap: COMBAT_SOFT_CAP
  });
  styleState.level = level;
  return level > prevLevel;
}

export function stepAction(state, deltaMs, { isOffline = false, onEvent = null } = {}) {
  const action = state.activeAction;
  if (!action) return;

  const speed = isOffline ? 1 : ACTIVE_SPEED_MULTIPLIER;
  action.progressMs = (action.progressMs || 0) + deltaMs * speed;

  if (action.type === 'gather') {
    const skill = SKILLS[action.skillId];
    if (!skill) return;
    const node = skill.nodes.find((n) => n.id === action.nodeId) || skill.nodes[0];
    if (!node) return;

    if (!action.remainingYield || action.remainingYield <= 0) {
      action.remainingYield = rollGatherYield(action.skillId);
    }

    while (action.progressMs >= node.baseMs) {
      action.progressMs -= node.baseMs;
      addBagItem(state, node.itemId, 1);
      const leveledUp = grantSkillXp(state, action.skillId, node.xp);
      action.remainingYield -= 1;

      onEvent?.({
        kind: 'gather',
        skillId: action.skillId,
        itemId: node.itemId,
        xp: node.xp,
        leveledUp
      });

      // Node depleted after 1-8 harvests: automatically target next node and keep going
      if (action.remainingYield <= 0) {
        const nextNode = pickNextNode(skill.nodes, node.id, state.skills[action.skillId].level);
        action.nodeId = nextNode ? nextNode.id : node.id;
        action.remainingYield = rollGatherYield(action.skillId);
        break;
      }
    }
    return;
  }

  if (action.type === 'produce') {
    const skill = SKILLS[action.skillId];
    const recipe = skill?.recipes?.find((r) => r.id === action.recipeId);
    if (!recipe) {
      state.activeAction = null;
      return;
    }

    while (action.progressMs >= recipe.baseMs) {
      const hasAllInputs = recipe.inputs.every((inp) => getBagQty(state, inp.itemId) >= inp.qty);
      if (!hasAllInputs) {
        state.activeAction = null;
        onEvent?.({ kind: 'stopped', reason: 'Out of materials' });
        return;
      }

      recipe.inputs.forEach((inp) => removeBagItem(state, inp.itemId, inp.qty));
      addBagItem(state, recipe.output.itemId, recipe.output.qty);
      const leveledUp = grantSkillXp(state, action.skillId, recipe.xp);
      action.progressMs -= recipe.baseMs;

      onEvent?.({
        kind: 'produce',
        skillId: action.skillId,
        itemId: recipe.output.itemId,
        qty: recipe.output.qty,
        xp: recipe.xp,
        leveledUp
      });
    }
    return;
  }

  if (action.type === 'combat') {
    const swingMs = action.swingMs || 2400;
    while (action.progressMs >= swingMs) {
      action.progressMs -= swingMs;
      const weapon = getItem(state.equipment.weapon);
      const style = state.combat.activeStyle || 'melee';
      const styleLv = state.combat.styles[style]?.level || 1;
      const dmg = Math.max(2, Math.floor(styleLv * 1.4 + (weapon?.stats?.atk || 4)));
      const mobLevel = action.mobLevel || 1;
      const xpGain = Math.floor(14 + mobLevel * 2.5);
      const goldGain = Math.floor(3 + mobLevel * 0.8);

      state.gold += goldGain;
      const leveledUp = grantCombatXp(state, style, xpGain);
      if (action.isBounty) {
        grantSkillXp(state, 'slayer', Math.max(8, Math.floor(xpGain * 0.4)));
      }

      onEvent?.({
        kind: 'combat',
        style,
        dmg,
        xp: xpGain,
        gold: goldGain,
        leveledUp
      });
    }
  }
}

export function processOfflineProgress(state) {
  const now = Date.now();
  const rawElapsed = Math.max(0, now - (state.lastSavedAt || now));
  const cappedMs = Math.min(rawElapsed, OFFLINE_CAP_MS);

  if (cappedMs < 5000 || !state.activeAction) {
    return { elapsedMs: 0, itemsGained: {}, xpGained: 0, goldGained: 0 };
  }

  const summary = {
    elapsedMs: cappedMs,
    wasCapped: rawElapsed > OFFLINE_CAP_MS,
    itemsGained: {},
    xpGained: 0,
    goldGained: 0
  };

  const stepSize = 2000;
  let remaining = cappedMs;
  while (remaining > 0 && state.activeAction) {
    const chunk = Math.min(stepSize, remaining);
    remaining -= chunk;
    stepAction(state, chunk, {
      isOffline: true,
      onEvent: (evt) => {
        if (evt.itemId) {
          summary.itemsGained[evt.itemId] = (summary.itemsGained[evt.itemId] || 0) + (evt.qty || 1);
        }
        if (evt.xp) summary.xpGained += evt.xp;
        if (evt.gold) summary.goldGained += evt.gold;
      }
    });
  }

  saveGameState(state);
  return summary;
}

export function startTickLoop(state, onTickRender) {
  let lastFrame = performance.now();
  let rafId = null;

  function frame(now) {
    const dt = Math.min(1000, now - lastFrame);
    lastFrame = now;
    stepAction(state, dt, { isOffline: false, onEvent: onTickRender });
    onTickRender?.(null);
    rafId = requestAnimationFrame(frame);
  }

  rafId = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(rafId);
}
