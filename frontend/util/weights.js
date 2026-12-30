// Partial hands and single suit combos. A combo is ['As', 'Ks']; one that only counts some of
// the time carries a "weight" below 1. A combo without one counts in full.
import { handName } from './hand_breakdown.js';
import { comboCount } from './range.js';

export const WEIGHTS = [100, 75, 50, 25];
const SUITS = ['s', 'h', 'd', 'c'];

export const comboKey = ([first, second]) => first + second;

// Every combo of a hand such as AA, AKs or AKo, cards in the same order the range builds them.
export const combosOf = (hand) => {
  const [a, b] = hand;
  const pair = a === b;
  return SUITS.flatMap((s, i) => SUITS
    .filter((t, j) => (pair ? j > i : hand[2] === 's' ? s === t : s !== t))
    .map((t) => [a + s, b + t]));
};

// Returns the same array when nothing applies, so unweighted numbers are worked out as before.
export const weighCombos = (combos, weights = {}, dropped = []) => {
  if (!Object.keys(weights).length && !dropped.length) return combos;
  const gone = new Set(dropped);
  return combos.filter((combo) => !gone.has(comboKey(combo))).map((combo) => {
    const weight = (weights[handName(combo)] ?? 100) / 100;
    return weight === 1 ? combo : Object.assign([...combo], { weight });
  });
};

// How much of a selected hand is in the range, from 0 to 1.
export const handShare = (hand, weights = {}, dropped = []) => {
  const gone = new Set(dropped);
  const kept = combosOf(hand).filter((combo) => !gone.has(comboKey(combo))).length;
  return (kept / comboCount(hand)) * ((weights[hand] ?? 100) / 100);
};

// The range's size in combos, ignoring which cards are on the table.
export const rangeSize = (hands, weights = {}, dropped = []) =>
  hands.reduce((sum, hand) => sum + comboCount(hand) * handShare(hand, weights, dropped), 0);

// Forgets settings for hands that are no longer selected. Returns the same objects if unchanged.
export const prune = (weights, dropped, selected) => {
  const keptWeights = Object.entries(weights).filter(([hand, weight]) => selected.has(hand) && weight !== 100);
  const keptDropped = dropped.filter((key) => selected.has(handName([key.slice(0, 2), key.slice(2)])));
  return {
    weights: keptWeights.length === Object.keys(weights).length ? weights : Object.fromEntries(keptWeights),
    dropped: keptDropped.length === dropped.length ? dropped : keptDropped,
  };
};

export const formatCount = (count) => String(Number(count.toFixed(2)));
