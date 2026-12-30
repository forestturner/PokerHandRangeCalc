// Reading typed cards, adding them to a spot and dealing a random flop.
const RANKS = 'AKQJT98765432';
const SUITS = 'shdc';
const SYMBOLS = { '♠': 's', '♥': 'h', '♦': 'd', '♣': 'c' };
export const LIMIT = { hero: 2, board: 5, dead: 52 };

// "Ah 7d tc", "ah7dtc", "10♥, K♣" -> { cards: ['Ah', ...], bad: [text that is not a card] }
export const parseCards = (text) => {
  const cards = [];
  const bad = [];
  const clean = text.replace(/[♠♥♦♣]/g, (symbol) => SYMBOLS[symbol]).replace(/10/g, 'T');
  for (const word of clean.split(/[\s,]+/).filter(Boolean)) {
    const pairs = word.match(/.{1,2}/g);
    const read = pairs.map((pair) => {
      const rank = (pair[0] || '').toUpperCase();
      const suit = (pair[1] || '').toLowerCase();
      return pair.length === 2 && RANKS.includes(rank) && SUITS.includes(suit) ? rank + suit : null;
    });
    if (read.every(Boolean)) cards.push(...read);
    else bad.push(word);
  }
  return { cards, bad };
};

// Adds cards to one group in order. Extra cards typed for your hand carry on to the board.
export const addCards = (groups, mode, cards) => {
  const next = { hero: [...groups.hero], board: [...groups.board], dead: [...groups.dead] };
  const skipped = [];
  for (const card of cards) {
    const used = [...next.hero, ...next.board, ...next.dead].includes(card);
    let to = mode;
    if (to === 'hero' && next.hero.length >= LIMIT.hero) to = 'board';
    if (used || next[to].length >= LIMIT[to]) skipped.push(card);
    else next[to].push(card);
  }
  return { groups: next, skipped };
};

export const randomFlop = (used, random = Math.random) => {
  const left = [...RANKS].flatMap((rank) => [...SUITS].map((suit) => rank + suit)).filter((card) => !used.includes(card));
  return [0, 1, 2].map(() => left.splice(Math.floor(random() * left.length), 1)[0]);
};

// Cards and hands in words, for screen readers: "A of spades", "AK suited".
const SUIT_WORDS = { s: 'spades', h: 'hearts', d: 'diamonds', c: 'clubs' };
export const cardName = (card) => `${card[0] === 'T' ? '10' : card[0]} of ${SUIT_WORDS[card[1]]}`;
export const handWords = (hand) =>
  (hand.length === 2 ? `pair of ${hand[0] === 'T' ? '10' : hand[0]}s` : `${hand.slice(0, 2)} ${hand[2] === 's' ? 'suited' : 'offsuit'}`);
