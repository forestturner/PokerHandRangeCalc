// Sorts every combo in a range into exactly one made hand, and lists draws separately.
const RANKS = '23456789TJQKA';

export const MADE_HANDS = [
  ['straight-flush', 'Straight flush'],
  ['quads', 'Quads'],
  ['full-house', 'Full house'],
  ['flush', 'Flush'],
  ['straight', 'Straight'],
  ['trips', 'Three of a kind'],
  ['two-pair', 'Two pair'],
  ['overpair', 'Overpair'],
  ['top-pair', 'Top pair'],
  ['middle-pair', 'Middle pair'],
  ['bottom-pair', 'Bottom pair'],
  ['underpair', 'Pocket pair below top card'],
  ['board-pair', 'Only the board is paired'],
  ['ace-high', 'Ace high'],
  ['high-card', 'No made hand'],
];

export const DRAWS = [
  ['flush-draw', 'Flush draw'],
  ['open-ended', 'Open-ended draw'],
  ['gutshot', 'Gutshot draw'],
];

const rankOf = (card) => RANKS.indexOf(card[0]) + 2;

const countBy = (cards, key) => {
  const counts = new Map();
  for (const card of cards) counts.set(key(card), (counts.get(key(card)) || 0) + 1);
  return counts;
};

const hasStraight = (ranks) => {
  const set = new Set(ranks);
  if (set.has(14)) set.add(1); // the ace also plays low
  for (let low = 1; low <= 10; low++) {
    if ([0, 1, 2, 3, 4].every((step) => set.has(low + step))) return true;
  }
  return false;
};

export const classify = (hole, board) => {
  const cards = [...hole, ...board];
  const suits = countBy(cards, (card) => card[1]);
  const flushSuit = [...suits.keys()].find((suit) => suits.get(suit) >= 5);
  if (flushSuit && hasStraight(cards.filter((card) => card[1] === flushSuit).map(rankOf))) {
    return 'straight-flush';
  }

  const ranks = countBy(cards, rankOf);
  const sizes = [...ranks.values()].sort((a, b) => b - a);
  if (sizes[0] === 4) return 'quads';
  if (sizes[0] === 3 && sizes[1] >= 2) return 'full-house';
  if (flushSuit) return 'flush';
  if (hasStraight(cards.map(rankOf))) return 'straight';
  if (sizes[0] === 3) return 'trips';
  if (sizes[0] === 2 && sizes[1] === 2) return 'two-pair';

  const boardRanks = board.map(rankOf);
  const [first, second] = hole.map(rankOf);
  if (sizes[0] === 2) {
    if (first === second) return first > Math.max(...boardRanks) ? 'overpair' : 'underpair';
    const paired = [first, second].find((rank) => boardRanks.includes(rank));
    if (paired === undefined) return 'board-pair';
    if (paired === Math.max(...boardRanks)) return 'top-pair';
    return paired === Math.min(...boardRanks) ? 'bottom-pair' : 'middle-pair';
  }
  return first === 14 || second === 14 ? 'ace-high' : 'high-card';
};

// Draws only exist with a card still to come, and only count if a hole card is part of them.
export const draws = (hole, board) => {
  if (board.length < 3 || board.length > 4) return [];
  const made = classify(hole, board);
  if (['straight-flush', 'quads', 'full-house'].includes(made)) return [];

  const cards = [...hole, ...board];
  const found = [];
  if (made !== 'flush') {
    const suits = countBy(cards, (card) => card[1]);
    if (hole.some((card) => suits.get(card[1]) === 4)) found.push('flush-draw');
  }
  if (made !== 'flush' && made !== 'straight') {
    let outs = 0;
    for (let rank = 2; rank <= 14; rank++) {
      const completes = hasStraight([...cards.map(rankOf), rank]);
      if (completes && !hasStraight([...board.map(rankOf), rank])) outs++;
    }
    if (outs >= 2) found.push('open-ended');
    else if (outs === 1) found.push('gutshot');
  }
  return found;
};

// The grid label for two hole cards: AA, AKs or AKo, higher rank first.
export const handName = ([first, second]) => {
  const [high, low] = rankOf(first) >= rankOf(second) ? [first, second] : [second, first];
  if (high[0] === low[0]) return high[0] + low[0];
  return high[0] + low[0] + (high[1] === low[1] ? 's' : 'o');
};

const weightOf = (combos) => combos.reduce((sum, hole) => sum + (hole.weight ?? 1), 0);

// Each row also carries how many combos of each starting hand are in it, and "live" how many
// combos of that hand are in the range at all.
export const breakdown = (combos, board) => {
  if (board.length < 3 || board.length > 5) return { total: weightOf(combos), made: [], draws: [], live: {} };
  const tally = new Map();
  const live = {};
  let total = 0;
  const add = (key, hand, weight) => {
    const row = tally.get(key) || { count: 0, hands: {} };
    row.count += weight;
    row.hands[hand] = (row.hands[hand] || 0) + weight;
    tally.set(key, row);
  };
  for (const hole of combos) {
    const hand = handName(hole);
    const weight = hole.weight ?? 1;
    total += weight;
    live[hand] = (live[hand] || 0) + weight;
    add(classify(hole, board), hand, weight);
    draws(hole, board).forEach((key) => add(key, hand, weight));
  }
  const rows = (list) => list.map(([key, label]) => ({ key, label, ...(tally.get(key) || { count: 0, hands: {} }) }));
  return { total, made: rows(MADE_HANDS), draws: board.length < 5 ? rows(DRAWS) : [], live };
};

// Combos that are in any of the chosen rows, each counted once however many rows it is in.
// Whether a combo is in any of the chosen rows, made hands or draws.
export const matches = (hole, board, chosen) =>
  chosen.has(classify(hole, board)) || draws(hole, board).some((key) => chosen.has(key));

export const union = (combos, board, keys) => {
  const chosen = new Set(keys);
  const hands = {};
  let count = 0;
  if (board.length >= 3 && board.length <= 5) {
    for (const hole of combos) {
      if (!matches(hole, board, chosen)) continue;
      const hand = handName(hole);
      hands[hand] = (hands[hand] || 0) + (hole.weight ?? 1);
      count += hole.weight ?? 1;
    }
  }
  return { count, hands };
};

export const TOP_PAIR_OR_BETTER = MADE_HANDS.slice(0, MADE_HANDS.findIndex(([key]) => key === 'top-pair') + 1).map(([key]) => key);
export const ANY_DRAW = DRAWS.map(([key]) => key);
