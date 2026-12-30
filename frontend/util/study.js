// Ways of looking at a range and a board, for the study options.
import { classify, draws, handName, MADE_HANDS } from './hand_breakdown.js';
import { score, toInt } from './equity.js';
import { combosOf, comboKey } from './weights.js';

const RANKS = '23456789TJQKA';
const weightOf = (combo) => combo.weight ?? 1;

// Every combo of the selected hands that the board and dead cards allow, whatever you hold.
export const allCombos = (hands, table, weights = {}, dropped = []) => {
  const gone = new Set(table);
  const out = new Set(dropped);
  return hands.flatMap((hand) => combosOf(hand)
    .filter((combo) => !out.has(comboKey(combo)) && !combo.some((card) => gone.has(card)))
    .map((combo) => {
      const weight = (weights[hand] ?? 100) / 100;
      return weight === 1 ? combo : Object.assign(combo, { weight });
    }));
};

// Five plain groups by strength; every combo is in exactly one.
export const BUCKETS = [
  ['strong', 'Two pair or better'],
  ['top', 'Top pair or overpair'],
  ['pair', 'Weaker pair'],
  ['draw', 'Draw with no pair'],
  ['air', 'Nothing'],
];
const STRONG = new Set(MADE_HANDS.slice(0, MADE_HANDS.findIndex(([key]) => key === 'two-pair') + 1).map(([key]) => key));
const PAIRS = new Set(['middle-pair', 'bottom-pair', 'underpair']);

export const bucketOf = (combo, board) => {
  const made = classify(combo, board);
  if (STRONG.has(made)) return 'strong';
  if (made === 'overpair' || made === 'top-pair') return 'top';
  if (PAIRS.has(made)) return 'pair';
  return draws(combo, board).length ? 'draw' : 'air';
};

export const buckets = (combos, board) => {
  const counts = Object.fromEntries(BUCKETS.map(([key]) => [key, 0]));
  let total = 0;
  for (const combo of combos) {
    counts[bucketOf(combo, board)] += weightOf(combo);
    total += weightOf(combo);
  }
  return { total, counts };
};

// A few words about what kind of board this is.
export const texture = (board) => {
  if (board.length < 3) return [];
  const count = (key) => Object.values(board.reduce((all, card) => ({ ...all, [card[key]]: (all[card[key]] || 0) + 1 }), {}));
  const ranks = board.map((card) => RANKS.indexOf(card[0]));
  const high = Math.max(...ranks);
  const same = Math.max(...count(0));
  const suited = Math.max(...count(1));
  const tags = [`${RANKS[high] === 'T' ? '10' : RANKS[high]}-high`];
  if (same >= 3) tags.push('Trips on board');
  else if (same === 2) tags.push(count(0).filter((n) => n === 2).length === 2 ? 'Two pair on board' : 'Paired');
  if (suited >= 3) tags.push(board.length === 3 ? 'One suit' : 'Flush possible');
  else if (suited === 2 && board.length < 5) tags.push('Two of a suit');
  else if (board.length === 3) tags.push('Three suits');
  // three ranks inside a run of five can make a straight; the ace counts at both ends
  const set = new Set(ranks);
  if (set.has(12)) set.add(-1);
  const straight = Array.from({ length: 10 }, (_, i) => i - 1)
    .some((low) => [0, 1, 2, 3, 4].filter((step) => set.has(low + step)).length >= 3);
  if (straight) tags.push('Straight possible');
  tags.push(suited >= 3 || straight ? 'Wet' : suited === 2 && board.length < 5 ? 'Some draws' : 'Dry');
  return tags;
};

// Who is in front with the cards showing now. Needs your two cards and a flop.
export const standing = (hero, combos, board) => {
  if (hero.length !== 2 || board.length < 3 || board.length > 5) return null;
  const mine = score([...hero, ...board].map(toInt));
  const totals = { ahead: 0, tied: 0, behind: 0 };
  const beating = {};
  for (const combo of combos) {
    if (combo.some((card) => hero.includes(card) || board.includes(card))) continue;
    const theirs = score([...combo, ...board].map(toInt));
    const where = mine > theirs ? 'ahead' : mine === theirs ? 'tied' : 'behind';
    totals[where] += weightOf(combo);
    if (where === 'behind') {
      const hand = handName(combo);
      beating[hand] = (beating[hand] || 0) + weightOf(combo);
    }
  }
  const total = totals.ahead + totals.tied + totals.behind;
  if (!total) return null;
  return { ...totals, total, hands: Object.entries(beating).sort((a, b) => b[1] - a[1]) };
};

// What your own cards take out of their range. "combos" must include those that use your cards.
export const blockers = (hero, combos, board) => {
  if (!hero.length) return null;
  let total = 0;
  let removed = 0;
  const rows = {};
  for (const combo of combos) {
    const weight = weightOf(combo);
    const gone = combo.some((card) => hero.includes(card));
    total += weight;
    if (gone) removed += weight;
    if (board.length < 3 || board.length > 5) continue;
    const key = classify(combo, board);
    const row = rows[key] || (rows[key] = { before: 0, after: 0 });
    row.before += weight;
    if (!gone) row.after += weight;
  }
  if (!total) return null;
  return {
    total, removed,
    rows: MADE_HANDS.filter(([key]) => rows[key] && rows[key].after < rows[key].before)
      .map(([key, label]) => ({ key, label, ...rows[key] })),
  };
};
