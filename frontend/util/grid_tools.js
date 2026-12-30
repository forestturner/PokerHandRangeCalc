// Changes made to the whole selection at once. Each takes the tiles and alters "selected".
const ORDER = 'AKQJT98765432';
import { comboCount } from './range.js';

export const invert = (tiles) => tiles.forEach((tile) => { tile.selected = !tile.selected; });
export const keep = (tiles, matches) => tiles.forEach((tile) => { tile.selected = tile.selected && matches(tile.string); });
export const isPair = (hand) => hand.length === 2;
export const isSuited = (hand) => hand[2] === 's';
export const isOffsuit = (hand) => hand[2] === 'o';

// Adds the strongest hands not yet in, or takes out the weakest ones in, until about "combos" have moved.
export const nudge = (tiles, combos) => {
  const adding = combos > 0;
  const order = [...tiles].sort((a, b) => (adding ? a.percentage - b.percentage : b.percentage - a.percentage));
  let left = Math.abs(combos);
  for (const tile of order) {
    if (left <= 0) break;
    if (tile.selected === adding) continue;
    tile.selected = adding;
    left -= comboCount(tile.string);
  }
};

// "ATs+" from one square: that hand and every better one of its kind. A pair goes up to aces.
export const andBetter = (hand) => {
  const high = ORDER.indexOf(hand[0]);
  const low = ORDER.indexOf(hand[1]);
  if (hand.length === 2) return [...ORDER.slice(0, high + 1)].map((rank) => rank + rank);
  return [...ORDER.slice(high + 1, low + 1)].map((rank) => hand[0] + rank + hand[2]);
};

export const makeUp = (hands) => {
  const totals = { pairs: 0, suited: 0, offsuit: 0 };
  hands.forEach((hand) => { totals[isPair(hand) ? 'pairs' : isSuited(hand) ? 'suited' : 'offsuit'] += comboCount(hand); });
  return totals;
};
