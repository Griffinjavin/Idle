export const SAVE_VERSION = 1;

export function createInitialState() {
  return {
    version: SAVE_VERSION,
    lastSavedAt: Date.now(),
    gold: 100,
    location: {
      zoneId: 'sunveil_crossing',
      areaId: 'sunveil_town',
      x: 0.5,
      y: 0.5
    },
    combat: {
      activeStyle: 'melee', // 'melee' | 'ranged' | 'magic'
      styles: {
        melee: { level: 1, xp: 0 },
        ranged: { level: 1, xp: 0 },
        magic: { level: 1, xp: 0 }
      },
      hp: 100,
      maxHp: 100
    },
    skills: {
      mining: { level: 1, xp: 0 },
      woodcutting: { level: 1, xp: 0 },
      fishing: { level: 1, xp: 0 },
      smithing: { level: 1, xp: 0 },
      crafting: { level: 1, xp: 0 },
      cooking: { level: 1, xp: 0 },
      alchemy: { level: 1, xp: 0 },
      runecrafting: { level: 1, xp: 0 },
      slayer: { level: 1, xp: 0 }
    },
    equipment: {
      head: null,
      chest: null,
      legs: null,
      weapon: 't0_rusty_sword',
      offhand: null,
      accessory: null
    },
    bag: [
      { id: 't0_rusty_sword', qty: 1 },
      { id: 'cooked_minnow', qty: 10 }
    ],
    activeAction: null,
    settings: {
      showFloatingText: true,
      showOfflineSummary: true
    }
  };
}
