export const MAX_SKILL_LEVEL = 120;
export const MAX_COMBAT_LEVEL = 250;
export const COMBAT_SOFT_CAP = 259;

export const TIERS = ['T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9'];

export function getXpForLevel(level, cap = MAX_SKILL_LEVEL) {
  const clamped = Math.max(1, Math.min(level, cap));
  if (clamped <= 1) return 0;

  let total = 0;
  for (let l = 1; l < clamped; l++) {
    total += Math.floor(l + 300 * Math.pow(2, l / 7));
  }
  return Math.floor(total / 4);
}

export function getLevelFromXp(xp, { maxLevel = MAX_SKILL_LEVEL, softCap = null } = {}) {
  const safeXp = Math.max(0, Number(xp) || 0);
  const ceiling = softCap ?? maxLevel;
  let level = 1;

  while (level < ceiling && safeXp >= getXpForLevel(level + 1, ceiling)) {
    level++;
  }

  return {
    level,
    cappedAtHardMax: level >= maxLevel && softCap !== null && level <= softCap,
    inSoftCapRange: softCap !== null && level > maxLevel
  };
}

export function getTierForLevel(level) {
  const idx = Math.max(0, Math.min(TIERS.length - 1, Math.floor((level - 1) / 26)));
  return TIERS[idx];
}

export function getTierMultiplier(tier) {
  const idx = TIERS.indexOf(tier);
  if (idx <= 0) return 1;
  return Number((1 + idx * 0.25).toFixed(2));
}
