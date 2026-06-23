/* ===== Local Storage persistence for battle history ===== */

const STORAGE_KEY = 'codeBattleArena';

function getStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { config: null, history: [], avatars: {} };
  } catch {
    return { config: null, history: [], avatars: {} };
  }
}

function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

/** Save player config (names, handles). */
export function saveConfig(config) {
  const store = getStore();
  store.config = config;
  saveStore(store);
}

/** Load player config. */
export function loadConfig() {
  return getStore().config;
}

/** Save avatar data URLs. */
export function saveAvatars(avatars) {
  const store = getStore();
  store.avatars = avatars;
  saveStore(store);
}

/** Load avatar data URLs. */
export function loadAvatars() {
  return getStore().avatars || {};
}

/**
 * Record a week result.
 * entry = { weekLabel, p1Total, p2Total, p1LC, p1CF, p2LC, p2CF, winner: 'p1'|'p2'|'tie' }
 */
export function recordWeekResult(entry) {
  const store = getStore();
  // Don't duplicate the same week
  const existing = store.history.findIndex(h => h.weekLabel === entry.weekLabel);
  if (existing >= 0) {
    store.history[existing] = entry;
  } else {
    store.history.unshift(entry);
  }
  saveStore(store);
}

/** Get all week results. */
export function getHistory() {
  return getStore().history || [];
}

/** Calculate wins from history. Returns { p1Wins, p2Wins, ties } */
export function calcWins(history) {
  let p1Wins = 0, p2Wins = 0, ties = 0;
  for (const h of history) {
    if (h.winner === 'p1') p1Wins++;
    else if (h.winner === 'p2') p2Wins++;
    else ties++;
  }
  return { p1Wins, p2Wins, ties };
}
