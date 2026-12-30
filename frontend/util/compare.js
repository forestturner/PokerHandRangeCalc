// A second range, held as the same text that links use, worked out against the same cards.
import { Board } from './poker_manager.js';
import { decodeRange } from './share.js';
import { rangeCombos } from './range.js';

export const pinnedRange = (range, blocked) => {
  const board = new Board(13);
  const tiles = board.grid.flat();
  const picked = decodeRange(range, tiles.length);
  tiles.forEach((tile, i) => { tile.selected = Boolean(picked?.[i]); });
  board.createPossibleHandsFromSelectedHands(blocked);
  return { size: rangeCombos(tiles), combos: board.listOfHands };
};
