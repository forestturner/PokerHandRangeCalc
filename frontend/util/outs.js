// Cards that would move your hand up a level, such as from a draw to a flush.
import { score, toInt, share } from './equity.js';
import { standing } from './study.js';
import { classify, MADE_HANDS } from './hand_breakdown.js';

const LEVELS = ['High card', 'A pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Quads', 'Straight flush'];
const DECK = [...'AKQJT98765432'].flatMap((rank) => [...'shdc'].map((suit) => rank + suit));
const level = (cards) => score(cards.map(toInt)) >> 20;

export const madeNow = (hero, board) => {
  if (hero.length !== 2 || board.length < 3 || board.length > 5) return null;
  const key = classify(hero, board);
  return MADE_HANDS.find(([made]) => made === key)[1];
};

// Chance of hitting at least once in one or two cards, from the cards you can't see.
export const chance = (outs, unseen, cards = 1) => {
  let miss = 1;
  for (let i = 0; i < cards; i += 1) miss *= Math.max(0, unseen - outs - i) / (unseen - i);
  return 1 - miss;
};

// An out has to use your cards: one that improves the board for everyone doesn't count.
export const outs = (hero, board, dead = [], combos = []) => {
  if (hero.length !== 2 || board.length < 3 || board.length > 4) return null;
  const used = new Set([...hero, ...board, ...dead]);
  const unseen = DECK.filter((card) => !used.has(card));
  const now = level([...hero, ...board]);
  const before = level(board);
  const found = unseen.map((card) => ({ card, level: level([...hero, ...board, card]) }))
    .filter(({ card, level: next }) => next - now > level([...board, card]) - before);
  const groups = [...LEVELS.keys()].reverse()
    .map((i) => ({ label: LEVELS[i], cards: found.filter((out) => out.level === i).map((out) => out.card) }))
    .filter((group) => group.cards.length);
  // of those, the ones that leave you in front of most of their range
  const winning = combos.length ? found.filter(({ card }) => {
    const spot = standing(hero, combos, [...board, card]);
    return spot && share({ win: spot.ahead / spot.total, tie: spot.tied / spot.total }) > 0.5;
  }).length : null;
  return {
    total: found.length, unseen: unseen.length, groups, winning,
    next: chance(found.length, unseen.length, 1),
    river: board.length === 3 ? chance(found.length, unseen.length, 2) : null,
  };
};
