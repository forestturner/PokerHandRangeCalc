// Reads your cards and the board out of a pasted hand history, or out of plain cards.
import { parseCards } from './cards.js';

const CARD = '[2-9TJQKA][shdc]';

export const parseHandText = (text) => {
  const held = text.match(new RegExp(`Dealt to [^\\[\\n]+\\[(${CARD}) (${CARD})\\]`));
  // Board lines repeat the earlier cards in one bracket and add the new one in another, so the
  // last such line carries the whole board.
  const streets = [...text.matchAll(/^\*\*\* (?:\w+ )?(?:FLOP|TURN|RIVER) \*\*\*(.*)$/gm)];
  if (held || streets.length) {
    const board = streets.length ? streets[streets.length - 1][1].match(new RegExp(CARD, 'g')) || [] : [];
    return { hero: held ? [held[1], held[2]] : [], board: board.slice(0, 5) };
  }
  const { cards, bad } = parseCards(text.trim());
  const unique = [...new Set(cards)];
  if (bad.length || unique.length < 2 || unique.length !== cards.length || unique.length > 7) return null;
  return { hero: unique.slice(0, 2), board: unique.slice(2) };
};
