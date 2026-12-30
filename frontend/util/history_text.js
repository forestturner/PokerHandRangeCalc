// Reads your cards and the board out of a pasted hand history, or out of plain cards.
import { parseCards } from './cards.js';

const CARD = '[2-9TJQKAtjqka][shdcSHDC]';
const tidy = (card) => card[0].toUpperCase() + card[1].toLowerCase();
const cardsIn = (text) => (text.match(new RegExp(CARD, 'g')) || []).map(tidy);

// A paste can hold a whole session; only the first hand is read.
const firstHand = (text) => text.split(/(?=^.*\b(?:Hand|Game) #)/m).find((part) => /Dealt to|\*\*/.test(part)) ?? text;

const spot = (hero, board) => {
  const all = [...hero, ...board];
  return new Set(all).size === all.length ? { hero, board: board.slice(0, 5) } : null;
};

export const parseHandText = (input) => {
  const text = firstHand(input.replace(/\b10(?=[shdc])/gi, 'T'));
  const held = text.match(new RegExp(`Dealt to [^\\[\\n]+\\[\\s*(${CARD}),?\\s+(${CARD})\\s*\\]`));
  const hero = held ? [tidy(held[1]), tidy(held[2])] : [];
  // PokerStars style: each street line repeats the earlier cards, so the last one has them all.
  const streets = [...text.matchAll(/^\*\*\* (?:\w+ )?(?:FLOP|TURN|RIVER) \*\*\*(.*)$/gm)];
  if (streets.length) return spot(hero, cardsIn(streets[streets.length - 1][1]));
  // 888 style: each street line has only its new cards.
  const dealt = [...text.matchAll(/^\*\* Dealing (?:flop|turn|river) \*\*(.*)$/gim)];
  if (held || dealt.length) return spot(hero, dealt.flatMap((line) => cardsIn(line[1])));
  const { cards, bad } = parseCards(text.trim());
  if (bad.length || cards.length < 2 || cards.length > 7) return null;
  return spot(cards.slice(0, 2), cards.slice(2));
};
