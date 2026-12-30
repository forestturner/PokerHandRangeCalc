// Narrowing a range street by street: keeps only the combos that are in the chosen result rows.
import { matches, handName } from './hand_breakdown.js';
import { combosOf, comboKey } from './weights.js';

// Returns the hands that still have a combo, and the combos of those hands to leave out. Combos
// already left out stay out, and so do those that use a card on the board.
export const narrow = (hands, board, rows, dropped = []) => {
  const chosen = new Set(rows);
  const gone = new Set(dropped);
  const kept = [];
  const out = [];
  for (const hand of hands) {
    const combos = combosOf(hand);
    const stays = combos.filter((combo) => !gone.has(comboKey(combo))
      && !combo.some((card) => board.includes(card)) && matches(combo, board, chosen));
    if (!stays.length) continue;
    kept.push(hand);
    const keys = new Set(stays.map(comboKey));
    combos.map(comboKey).filter((key) => !keys.has(key)).forEach((key) => out.push(key));
  }
  return { hands: kept, dropped: out };
};
