// Spots you looked at, notes on them, and a copy of everything this page keeps in the browser.
import { fromHash, decodeRange } from './share.js';
import { comboCount } from './range.js';

export const KEPT = 8;
export const NOTES = 200;

// A spot worth keeping has a range or cards in it.
export const worthKeeping = (spot) => /[?&](r|h|b)=/.test(spot);

// Newest first. Going back to a spot moves it to the front instead of listing it twice.
export const addSpot = (list, spot, at = Date.now()) => {
  const pinned = list.find((entry) => entry.spot === spot)?.pinned;
  return trim([{ spot, at, ...(pinned && { pinned }) }, ...list.filter((entry) => entry.spot !== spot)]);
};
// The newest stays first; spots you asked to keep are never pushed out by newer ones.
const trim = (list) => {
  let spare = KEPT - list.filter((entry) => entry.pinned).length;
  return list.filter((entry, i) => {
    if (entry.pinned) return true;
    spare -= 1;
    return spare >= 0 || i === 0;
  });
};
export const pinSpot = (list, spot) => list.map((entry) => (entry.spot === spot ? { ...entry, pinned: !entry.pinned } : entry));

export const cleanSpots = (value) =>
  (Array.isArray(value) ? value.filter((entry) => typeof entry?.spot === 'string' && entry.spot.startsWith('#')) : []).slice(0, KEPT * 2);

// What to show for a spot: your cards, the board and how big their range is.
export const describe = (spot, hands) => {
  const { range, hero, board } = fromHash(spot);
  const picked = decodeRange(range, hands.length);
  const combos = hands.reduce((sum, hand, i) => sum + (picked?.[i] ? comboCount(hand) : 0), 0);
  return { hero, board, combos };
};

// The oldest notes go first once there are too many. An empty note is removed.
export const setNote = (notes, key, text) => {
  const rest = Object.entries(notes).filter(([other]) => other !== key);
  return Object.fromEntries(text.trim() ? [...rest, [key, text]].slice(-NOTES) : rest);
};

export const backup = (storage) => {
  const kept = {};
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key.startsWith('poker')) kept[key] = storage.getItem(key);
  }
  return JSON.stringify({ app: 'poker-hand-range', version: 1, kept });
};

// Returns what a backup holds, or null if the text is not one.
export const readBackup = (text) => {
  try {
    const data = JSON.parse(text);
    if (data?.app !== 'poker-hand-range') return null;
    const entries = Object.entries(data.kept || {}).filter(([key, value]) => key.startsWith('poker') && typeof value === 'string');
    return entries.length ? entries : null;
  } catch {
    return null;
  }
};
