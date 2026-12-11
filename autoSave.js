import { createInitialState, SAVE_VERSION } from './gameState.js';

const STORAGE_KEY = 'idlemmo_fresh_save_v1';
const AUTO_SAVE_INTERVAL_MS = 10000;

export function loadGameState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();

    const parsed = JSON.parse(raw);
    const fresh = createInitialState();

    return {
      ...fresh,
      ...parsed,
      version: SAVE_VERSION,
      location: { ...fresh.location, ...(parsed.location || {}) },
      combat: {
        ...fresh.combat,
        ...(parsed.combat || {}),
        styles: { ...fresh.combat.styles, ...(parsed.combat?.styles || {}) }
      },
      skills: { ...fresh.skills, ...(parsed.skills || {}) },
      equipment: { ...fresh.equipment, ...(parsed.equipment || {}) },
      settings: { ...fresh.settings, ...(parsed.settings || {}) }
    };
  } catch {
    return createInitialState();
  }
}

export function saveGameState(state) {
  try {
    state.lastSavedAt = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Auto-save failed:', err);
  }
}

export function initAutoSave(state) {
  const intervalId = setInterval(() => saveGameState(state), AUTO_SAVE_INTERVAL_MS);

  const handleVisibility = () => {
    if (document.visibilityState === 'hidden') {
      saveGameState(state);
    }
  };

  window.addEventListener('visibilitychange', handleVisibility);
  window.addEventListener('beforeunload', () => saveGameState(state));

  return () => {
    clearInterval(intervalId);
    window.removeEventListener('visibilitychange', handleVisibility);
  };
}
