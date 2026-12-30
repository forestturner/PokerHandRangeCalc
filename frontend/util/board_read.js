// What the board allows, how strong a range is on it, and the sums behind a bet.
import { score, toInt } from './equity.js';
import { classify, handName, union, MADE_HANDS, TOP_PAIR_OR_BETTER } from './hand_breakdown.js';

const DECK = [...'AKQJT98765432'].flatMap((rank) => [...'shdc'].map((suit) => rank + suit));
const LABELS = Object.fromEntries(MADE_HANDS);

// Every two cards that could still be held, scored on this board, strongest first.
const holdings = (board, gone) => {
  const left = DECK.filter((card) => !board.includes(card) && !gone.includes(card));
  const table = board.map(toInt);
  const all = [];
  for (let i = 0; i < left.length; i += 1) {
    for (let j = i + 1; j < left.length; j += 1) {
      all.push({ cards: [left[i], left[j]], value: score([toInt(left[i]), toInt(left[j]), ...table]) });
    }
  }
  return all.sort((a, b) => b.value - a.value);
};

// The best few strengths possible, with the starting hands that make each and how many of "combos" do.
export const bestHands = (board, dead = [], combos = [], count = 5) => {
  if (board.length < 3 || board.length > 5) return [];
  const groups = [];
  for (const holding of holdings(board, dead)) {
    let group = groups[groups.length - 1];
    if (!group || group.value !== holding.value) {
      if (groups.length === count) break;
      group = { value: holding.value, label: LABELS[classify(holding.cards, board)], example: holding.cards, hands: new Set(), theirs: 0 };
      groups.push(group);
    }
    group.hands.add(handName(holding.cards));
  }
  const table = board.map(toInt);
  for (const combo of combos) {
    if (combo.some((card) => board.includes(card) || dead.includes(card))) continue;
    const value = score([...combo.map(toInt), ...table]);
    const group = groups.find((entry) => entry.value === value);
    if (group) group.theirs += combo.weight ?? 1;
  }
  return groups.map((group) => ({ ...group, hands: [...group.hands] }));
};

// The share of all other holdings your two cards beat right now, ties counting half.
export const rankAmongAll = (hero, board, dead = []) => {
  if (hero.length !== 2 || board.length < 3 || board.length > 5) return null;
  const mine = score([...hero, ...board].map(toInt));
  const all = holdings(board, [...hero, ...dead]);
  if (!all.length) return null;
  const beaten = all.reduce((sum, other) => sum + (mine > other.value ? 1 : mine === other.value ? 0.5 : 0), 0);
  return beaten / all.length;
};

export const STRENGTHS = [
  ['strong', 'Very strong', ['straight-flush', 'quads', 'full-house', 'flush', 'straight', 'trips', 'two-pair']],
  ['good', 'Good', ['overpair', 'top-pair']],
  ['weak', 'Marginal', ['middle-pair', 'bottom-pair', 'underpair', 'board-pair']],
  ['air', 'No pair', ['ace-high', 'high-card']],
];

// "made" is the breakdown's made-hand rows, in which every combo appears once.
export const strengths = (made, total) => STRENGTHS.map(([key, label, keys]) => {
  const count = made.filter((row) => keys.includes(row.key)).reduce((sum, row) => sum + row.count, 0);
  return { key, label, keys, count, share: total ? count / total : 0 };
});

// Combos both lists hold.
export const overlap = (mine, theirs) => {
  const keys = new Set(mine.map((combo) => [...combo].sort().join('')));
  return theirs.filter((combo) => keys.has([...combo].sort().join(''))).length;
};

// For a bet of "size" pots: how often it must win by folds, how often they must continue,
// and what share of a river betting range can be bluffs.
export const betMaths = (size) => ({
  folds: size / (1 + size),
  defend: 1 / (1 + size),
  bluffs: size / (1 + 2 * size),
});

export const sprMeaning = (stack, pot) => {
  if (!(stack > 0) || !(pot > 0)) return null;
  const ratio = stack / pot;
  if (ratio <= 3) return { ratio, text: 'Low: top pair or better is usually enough to get all the chips in.' };
  if (ratio <= 10) return { ratio, text: 'Middling: one pair can win a fair pot but is rarely worth a whole stack.' };
  return { ratio, text: 'High: two pair, sets and strong draws do the earning; one pair should keep the pot small.' };
};

export const verdictWords = (equity) => {
  const words = equity >= 0.8 ? 'Far ahead' : equity >= 0.6 ? 'Ahead' : equity >= 0.52 ? 'Slightly ahead'
    : equity >= 0.48 ? 'About even' : equity >= 0.4 ? 'Slightly behind' : equity >= 0.2 ? 'Behind' : 'Far behind';
  if (equity <= 0 || equity >= 1) return words;
  const odds = equity >= 0.5 ? equity / (1 - equity) : (1 - equity) / equity;
  if (odds < 1.1) return words;
  return `${words} · about ${odds >= 9.5 ? Math.round(odds) : Number(odds.toFixed(1))} to 1 ${equity >= 0.5 ? 'for' : 'against'} you`;
};

// For each card still to come: how much of their range would then be top pair or better.
export const scareCards = (combos, board, dead = []) => {
  if (board.length < 3 || board.length > 4 || !combos.length) return null;
  const strong = (list, table) => {
    const total = list.reduce((sum, combo) => sum + (combo.weight ?? 1), 0);
    return total ? union(list, table, TOP_PAIR_OR_BETTER).count / total : 0;
  };
  const now = strong(combos, board);
  const cards = DECK.filter((card) => !board.includes(card) && !dead.includes(card)).map((card) => {
    const share = strong(combos.filter((combo) => !combo.includes(card)), [...board, card]);
    return { card, share, change: share - now };
  }).sort((a, b) => b.change - a.change);
  // a card that barely moves things is not worth listing as either
  return { now, up: cards.filter((entry) => entry.change > 0.005).slice(0, 5), down: cards.filter((entry) => entry.change < -0.005).slice(-5).reverse() };
};
