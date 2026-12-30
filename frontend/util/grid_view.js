// What can be shown on top of the grid, worked out per starting hand.
import { combosOf } from './weights.js';
import { HAND_EQUITY } from './hand_equity.js';

const ORDER = 'AKQJT98765432';

// How many of a hand's combos can still be held, given the cards that are known.
export const liveCount = (hand, cards) => combosOf(hand).filter((combo) => !combo.some((card) => cards.includes(card))).length;

// The square for the same two ranks the other way: AKs for AKo. Pairs have none.
export const partner = (hand) => (hand && hand.length === 3 ? `${hand.slice(0, 2)}${hand[2] === 's' ? 'o' : 's'}` : null);

export const small = (hand, { counts, numbers }, cards) => {
  if (numbers) return String(Math.round(HAND_EQUITY[hand]));
  return counts ? String(liveCount(hand, cards)) : null;
};

export const differences = (mine, other) => {
  const size = (hands) => hands.reduce((sum, hand) => sum + combosOf(hand).length, 0);
  return { added: size(mine.filter((hand) => !other.includes(hand))), missing: size(other.filter((hand) => !mine.includes(hand))) };
};

export const rankPlace = (hand) => ORDER.indexOf(hand[0]);
