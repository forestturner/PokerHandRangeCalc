// Sizes, quick sets and "top N%" for a range of starting hands such as AA, AKs or AKo.
import { HAND_EQUITY } from './hand_equity.js';

export const TOTAL_COMBOS = 1326;
const ORDER = 'AKQJT98765432';


export const comboCount = (hand) => {
  if (hand.length === 2) return 6;
  return hand[2] === 's' ? 4 : 12;
};

export const rangeCombos = (tiles) =>
  tiles.filter((tile) => tile.selected).reduce((sum, tile) => sum + comboCount(tile.string), 0);

// Selects the strongest hands, by each tile's ranking value, that fit within the share of all combos.
export const selectTop = (tiles, share) => {
  const limit = share * TOTAL_COMBOS + 1e-9;
  let used = 0;
  for (const tile of [...tiles].sort((a, b) => a.percentage - b.percentage)) {
    used += comboCount(tile.string);
    tile.selected = used <= limit;
  }
};

const isBroadway = (rank) => 'AKQJT'.includes(rank);

export const QUICK_SETS = [
  ['Pocket pairs', (hand) => hand.length === 2],
  ['Suited aces', (hand) => hand[0] === 'A' && hand[2] === 's'],
  ['Broadways', (hand) => hand.length === 3 && isBroadway(hand[0]) && isBroadway(hand[1])],
  ['Suited connectors', (hand) => hand[2] === 's' && ORDER.indexOf(hand[1]) - ORDER.indexOf(hand[0]) === 1],
  ['All hands', () => true],
];

// Turns a whole set on, or off again if every hand in it is already selected.
export const toggleSet = (tiles, matches) => {
  const members = tiles.filter((tile) => matches(tile.string));
  const turnOn = members.some((tile) => !tile.selected);
  members.forEach((tile) => { tile.selected = turnOn; });
};

// What to show for one square: its size, its strength and its place in the slider's order.
export const handFacts = (tiles, hand) => {
  const tile = tiles.find((t) => t.string === hand);
  if (!tile) return null;
  return {
    hand,
    combos: comboCount(hand),
    equity: HAND_EQUITY[hand],
    place: 1 + tiles.filter((t) => t.percentage < tile.percentage).length,
    of: tiles.length,
  };
};

// More sets, for the option that adds them.
const PREMIUM = new Set(['AA', 'KK', 'QQ', 'JJ', 'TT', 'AKs', 'AQs', 'AKo']);
export const MORE_SETS = [
  ['Premium', (hand) => PREMIUM.has(hand)],
  ['Small pairs', (hand) => hand.length === 2 && ORDER.indexOf(hand[0]) >= ORDER.indexOf('6')],
  ['Any ace', (hand) => hand[0] === 'A'],
  ['Suited kings', (hand) => hand[0] === 'K' && hand[2] === 's'],
  ['Offsuit broadways', (hand) => hand[2] === 'o' && isBroadway(hand[0]) && isBroadway(hand[1])],
  ['All suited', (hand) => hand[2] === 's'],
];
