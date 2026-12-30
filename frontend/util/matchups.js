// Equity when more than one side is uncertain: a range against a range, and your two cards
// against several ranges. Combos may carry a weight below 1 (see weights.js).
import { score, toInt, random, picker } from './equity.js';

const EXACT_LIMIT = 150000;

const deckWithout = (cards) => {
  const gone = new Set(cards);
  return Array.from({ length: 52 }, (_, card) => card).filter((card) => !gone.has(card));
};

// Turns combos into card numbers, leaving out any that use a card already on the table.
const prepare = (combos, gone) => {
  const hands = [];
  const weights = [];
  for (const combo of combos) {
    const [a, b] = combo.map(toInt);
    if (gone.has(a) || gone.has(b)) continue;
    hands.push([a, b]);
    weights.push(combo.weight ?? 1);
  }
  return { hands, weights };
};

const overlap = (a, b) => a[0] === b[0] || a[0] === b[1] || a[1] === b[0] || a[1] === b[1];

const choose = (n, k) => {
  let result = 1;
  for (let i = 1; i <= k; i++) result = (result * (n - k + i)) / i;
  return result;
};

// Fills the board out with cards nobody holds.
const dealRunout = (runout, need, deck, used, next) => {
  for (let i = 0; i < need; i++) {
    let card;
    do {
      card = deck[Math.floor(next() * deck.length)];
    } while (used.has(card));
    used.add(card);
    runout[i] = card;
  }
};

// How often the first range wins and ties against the second. Null if they can never both be dealt.
export const rangeEquity = (mine, theirs, board, dead = [], samples = 40000) => {
  const table = board.map(toInt);
  const gone = new Set([...table, ...dead.map(toInt)]);
  const a = prepare(mine, gone);
  const b = prepare(theirs, gone);
  if (!a.hands.length || !b.hands.length || table.length > 5) return null;

  const deck = deckWithout(gone);
  const need = 5 - table.length;
  const mineSeven = [0, 0, ...table];
  const theirSeven = [0, 0, ...table];
  let win = 0, tie = 0, total = 0;
  const showdown = (x, y, runout, weight) => {
    mineSeven[0] = x[0]; mineSeven[1] = x[1];
    theirSeven[0] = y[0]; theirSeven[1] = y[1];
    for (let i = 0; i < need; i++) mineSeven[2 + table.length + i] = theirSeven[2 + table.length + i] = runout[i];
    const p = score(mineSeven);
    const q = score(theirSeven);
    if (p > q) win += weight;
    else if (p === q) tie += weight;
    total += weight;
  };

  const exact = a.hands.length * b.hands.length * choose(deck.length - 4, need) <= EXACT_LIMIT;
  const runout = new Array(need);
  if (exact) {
    a.hands.forEach((x, i) => b.hands.forEach((y, j) => {
      if (overlap(x, y)) return;
      const rest = deck.filter((card) => !x.includes(card) && !y.includes(card));
      const deal = (depth, from) => {
        if (depth === need) return showdown(x, y, runout, a.weights[i] * b.weights[j]);
        for (let k = from; k < rest.length; k++) {
          runout[depth] = rest[k];
          deal(depth + 1, k + 1);
        }
      };
      deal(0, 0);
    }));
  } else {
    const next = random(1);
    const pickA = picker(a.weights, next);
    const pickB = picker(b.weights, next);
    for (let n = 0; n < samples; n++) {
      const x = a.hands[pickA()];
      const y = b.hands[pickB()];
      if (overlap(x, y)) continue; // dealt again, so card removal stays fair
      dealRunout(runout, need, deck, new Set([...x, ...y]), next);
      showdown(x, y, runout, 1);
    }
  }
  if (!total) return null;
  return { win: win / total, tie: tie / total, lose: (total - win - tie) / total, exact };
};

// Your two cards against one hand from each of several ranges. A split pot counts as your part
// of it, so "equity" is your average share.
export const potShare = (hero, ranges, board, dead = [], samples = 40000) => {
  const table = board.map(toInt);
  const mine = hero.map(toInt);
  const gone = new Set([...mine, ...table, ...dead.map(toInt)]);
  const villains = ranges.map((combos) => prepare(combos, gone));
  if (hero.length !== 2 || !villains.length || villains.some((v) => !v.hands.length) || table.length > 5) return null;

  const deck = deckWithout(gone);
  const need = 5 - table.length;
  const next = random(1);
  const pickers = villains.map((v) => picker(v.weights, next));
  const seven = [0, 0, ...table];
  const runout = new Array(need);
  const holds = new Array(villains.length);
  let wins = 0, ties = 0, share = 0, total = 0;

  for (let n = 0; n < samples; n++) {
    const used = new Set();
    let clash = false;
    for (let v = 0; v < villains.length && !clash; v++) {
      const hand = villains[v].hands[pickers[v]()];
      clash = used.has(hand[0]) || used.has(hand[1]);
      used.add(hand[0]).add(hand[1]);
      holds[v] = hand;
    }
    if (clash) continue;
    dealRunout(runout, need, deck, used, next);
    for (let i = 0; i < need; i++) seven[2 + table.length + i] = runout[i];
    seven[0] = mine[0]; seven[1] = mine[1];
    const best = score(seven);
    let level = 1;
    let beaten = false;
    for (const hand of holds) {
      seven[0] = hand[0]; seven[1] = hand[1];
      const other = score(seven);
      if (other > best) { beaten = true; break; }
      if (other === best) level++;
    }
    total++;
    if (beaten) continue;
    if (level === 1) wins++;
    else ties++;
    share += 1 / level;
  }
  if (!total) return null;
  return { win: wins / total, tie: ties / total, equity: share / total };
};
