// How often a hand wins, ties and loses against a list of combos.
const RANKS = '23456789TJQKA';
const SUITS = 'shdc';
const EXACT_LIMIT = 150000;

export const toInt = (card) => RANKS.indexOf(card[0]) * 4 + SUITS.indexOf(card[1]);

// Highest card of a straight in a 13-bit rank mask, or -1. The ace also plays low.
const straightHigh = (mask) => {
  for (let high = 12; high >= 4; high--) {
    const run = 0b11111 << (high - 4);
    if ((mask & run) === run) return high;
  }
  return (mask & 0b1000000001111) === 0b1000000001111 ? 3 : -1;
};

// Adds up to "count" ranks from the mask, highest first, four bits each.
const pack = (score, mask, count) => {
  for (let rank = 12; rank >= 0 && count > 0; rank--) {
    if (mask & (1 << rank)) {
      score = (score << 4) | rank;
      count--;
    }
  }
  return score << (4 * count);
};

const counts = new Uint8Array(13);
const suitMask = new Uint16Array(4);
const suitCount = new Uint8Array(4);

// Scores the best five cards out of 5 to 7 card numbers. A higher score is a better hand.
export const score = (cards) => {
  counts.fill(0);
  suitMask.fill(0);
  suitCount.fill(0);
  let all = 0;
  for (let i = 0; i < cards.length; i++) {
    const rank = cards[i] >> 2;
    const suit = cards[i] & 3;
    counts[rank]++;
    suitMask[suit] |= 1 << rank;
    suitCount[suit]++;
    all |= 1 << rank;
  }

  let flush = 0;
  for (let suit = 0; suit < 4; suit++) if (suitCount[suit] >= 5) flush = suitMask[suit];
  if (flush) {
    const high = straightHigh(flush);
    if (high >= 0) return (8 << 20) | (high << 16);
  }

  let quads = 0, trips = 0, pairs = 0;
  for (let rank = 0; rank < 13; rank++) {
    if (counts[rank] === 4) quads |= 1 << rank;
    else if (counts[rank] === 3) trips |= 1 << rank;
    else if (counts[rank] === 2) pairs |= 1 << rank;
  }
  const top = (mask) => 31 - Math.clz32(mask);

  if (quads) return pack((7 << 4) | top(quads), all & ~quads, 1) << 12;
  if (trips) {
    const rest = (trips & ~(1 << top(trips))) | pairs; // a second set of trips counts as a pair
    if (rest) return (6 << 20) | (top(trips) << 16) | (top(rest) << 12);
  }
  if (flush) return pack(5, flush, 5);
  const high = straightHigh(all);
  if (high >= 0) return (4 << 20) | (high << 16);
  if (trips) return pack((3 << 4) | top(trips), all & ~trips, 2) << 8;
  if (pairs) {
    const first = top(pairs);
    const others = pairs & ~(1 << first);
    if (others) {
      const second = top(others);
      return pack((2 << 8) | (first << 4) | second, all & ~(1 << first) & ~(1 << second), 1) << 8;
    }
    return pack((1 << 4) | first, all & ~pairs, 3) << 4;
  }
  return pack(0, all, 5);
};

// A small seeded generator, so the same spot always shows the same number.
export const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const choose = (n, k) => {
  let result = 1;
  for (let i = 1; i <= k; i++) result = (result * (n - k + i)) / i;
  return result;
};

export const share = (result) => result.win + result.tie / 2;

const DECK = [...'AKQJT98765432'].flatMap((rank) => [...SUITS].map((suit) => rank + suit));

// The cards that could be dealt next. Only the flop and turn have a next card worth looking at.
export const nextCards = (hero, combos, board, dead = []) => {
  if (hero.length !== 2 || !combos.length || board.length < 3 || board.length > 4) return [];
  const used = new Set([...hero, ...board, ...dead]);
  return DECK.filter((card) => !used.has(card));
};

// Picks a position at random, each as often as its weight says.
export const picker = (weights, next) => {
  if (weights.every((weight) => weight === weights[0])) return () => Math.floor(next() * weights.length);
  const sums = [];
  weights.reduce((sum, weight) => { sums.push(sum + weight); return sum + weight; }, 0);
  return () => {
    const at = next() * sums[sums.length - 1];
    let low = 0, high = sums.length - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (sums[middle] > at) high = middle;
      else low = middle + 1;
    }
    return low;
  };
};

// Every case is counted when there are few enough; otherwise it is simulated.
export const equity = (hero, combos, board, dead = [], samples = 100000) => {
  const gone = new Set([...hero, ...board, ...dead].map(toInt));
  const deck = [];
  for (let card = 0; card < 52; card++) if (!gone.has(card)) deck.push(card);
  const villains = [];
  const weights = [];
  for (const combo of combos) {
    const [a, b] = combo.map(toInt);
    if (gone.has(a) || gone.has(b)) continue;
    villains.push([a, b]);
    weights.push(combo.weight ?? 1);
  }
  if (hero.length !== 2 || villains.length === 0) return null;

  const need = 5 - board.length;
  const mine = [...hero, ...board].map(toInt);
  const theirs = [0, 0, ...board.map(toInt)];
  let win = 0, tie = 0, total = 0, cases = 0;
  const showdown = (villain, runout, weight = 1) => {
    theirs[0] = villain[0];
    theirs[1] = villain[1];
    for (let i = 0; i < need; i++) {
      mine[2 + board.length + i] = runout[i];
      theirs[2 + board.length + i] = runout[i];
    }
    const a = score(mine);
    const b = score(theirs);
    if (a > b) win += weight;
    else if (a === b) tie += weight;
    total += weight;
    cases++;
  };

  const exact = villains.length * choose(deck.length - 2, need) <= EXACT_LIMIT;
  const runout = new Array(need);
  if (exact) {
    for (const [index, villain] of villains.entries()) {
      const rest = deck.filter((card) => card !== villain[0] && card !== villain[1]);
      const deal = (depth, from) => {
        if (depth === need) return showdown(villain, runout, weights[index]);
        for (let i = from; i < rest.length; i++) {
          runout[depth] = rest[i];
          deal(depth + 1, i + 1);
        }
      };
      deal(0, 0);
    }
  } else {
    const next = random(1);
    const pick = picker(weights, next);
    for (let n = 0; n < samples; n++) {
      const villain = villains[pick()];
      for (let i = 0; i < need; i++) {
        let card;
        do {
          card = deck[Math.floor(next() * deck.length)];
        } while (card === villain[0] || card === villain[1] || runout.indexOf(card) !== -1 && runout.indexOf(card) < i);
        runout[i] = card;
      }
      showdown(villain, runout);
    }
  }

  return { win: win / total, tie: tie / total, lose: (total - win - tie) / total, exact, cases };
};
