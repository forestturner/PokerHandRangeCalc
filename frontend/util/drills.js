// Four short drills. Each question has its choices and the right one; all dealing takes "random".
import { classify, MADE_HANDS } from './hand_breakdown.js';
import { outs } from './outs.js';
import { needed, BETS } from './odds.js';
import { score, toInt } from './equity.js';

export const DRILLS = [
  ['name', 'Name the hand'],
  ['winner', 'Who wins?'],
  ['outs', 'Count the outs'],
  ['price', 'Price a call'],
];

const DECK = [...'AKQJT98765432'].flatMap((rank) => [...'shdc'].map((suit) => rank + suit));
const deal = (count, random) => {
  const left = [...DECK];
  return Array.from({ length: count }, () => left.splice(Math.floor(random() * left.length), 1)[0]);
};
const shuffle = (list, random) => list.map((item) => [random(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
const label = (key) => MADE_HANDS.find(([made]) => made === key)[1];
const SYMBOL = { s: '♠', h: '♥', d: '♦', c: '♣' };
const written = (cards) => cards.map((card) => card[0] + SYMBOL[card[1]]).join(' ');

// The five cards that count, out of seven, highest first.
export const bestFive = (cards) => {
  let best = null;
  for (let a = 0; a < cards.length; a += 1) {
    for (let b = a + 1; b < cards.length; b += 1) {
      const five = cards.filter((_, i) => i !== a && i !== b);
      const value = score(five.map(toInt));
      if (!best || value > best.value) best = { five, value };
    }
  }
  return best.five.sort((x, y) => toInt(y) - toInt(x));
};

// The right answer plus three wrong ones, in a random order.
const choices = (right, others, random) => shuffle([right, ...shuffle(others.filter((other) => other !== right), random).slice(0, 3)], random);

const name = (random) => {
  const cards = deal(7, random);
  const hole = cards.slice(0, 2);
  const board = cards.slice(2);
  const key = classify(hole, board);
  const at = MADE_HANDS.findIndex(([made]) => made === key);
  // wrong answers from nearby in strength, so they are worth thinking about
  const near = MADE_HANDS.slice(Math.max(0, at - 3), at + 4).map(([, text]) => text);
  return { hole, board, ask: 'What do you have?', right: label(key), options: choices(label(key), near, random), why: `The five that count: ${written(bestFive(cards))}.` };
};

const winner = (random) => {
  const cards = deal(9, random);
  const [first, second, board] = [cards.slice(0, 2), cards.slice(2, 4), cards.slice(4)];
  const a = score([...first, ...board].map(toInt));
  const b = score([...second, ...board].map(toInt));
  const described = (hole) => `${label(classify(hole, board)).toLowerCase()} (${written(bestFive([...hole, ...board]))})`;
  return {
    hole: first, other: second, board, ask: 'Which hand wins?', right: a > b ? 'First' : a < b ? 'Second' : 'Split', options: ['First', 'Second', 'Split'],
    why: `First has ${described(first)}. Second has ${described(second)}.`,
  };
};

// Deals until there is a real draw to count.
const count = (random) => {
  for (let tries = 0; tries < 500; tries += 1) {
    const cards = deal(5, random);
    const hole = cards.slice(0, 2);
    const board = cards.slice(2);
    const found = outs(hole, board);
    if (found.total < 8) continue;
    const right = String(found.total);
    const near = [-4, -3, -2, 2, 3, 4, 6].map((step) => String(found.total + step)).filter((n) => Number(n) > 0);
    const why = found.groups.map((group) => `${group.label}: ${written(group.cards)}`).join('. ');
    return { hole, board, ask: 'How many cards move you up a level?', right, options: choices(right, near, random).sort((x, y) => x - y), why: `${why}.` };
  }
  return name(random);
};

const price = (random) => {
  const pot = [10, 20, 40, 60, 100, 150, 200][Math.floor(random() * 7)];
  const [share, shown] = BETS[Math.floor(random() * BETS.length)];
  const bet = Math.round(pot * share);
  const percent = (value) => `${Math.round(value * 100)}%`;
  const right = percent(needed(bet / pot));
  const others = ['17%', '20%', '25%', '29%', '33%', '40%', '50%'];
  return {
    ask: `The pot is ${pot} and they bet ${bet} (${shown}). What equity do you need to call?`,
    right, options: choices(right, others, random).sort((x, y) => parseInt(x, 10) - parseInt(y, 10)),
    why: `You put in ${bet} for a pot that will hold ${pot + 2 * bet}: ${bet} ÷ ${pot + 2 * bet} = ${right}.`,
  };
};

const MAKE = { name, winner, outs: count, price };
// "mixed" picks one of the four each time.
export const question = (kind, random = Math.random) => {
  const made = kind === 'mixed' ? DRILLS[Math.floor(random() * DRILLS.length)][0] : kind;
  return { kind: made, ...MAKE[made](random) };
};
