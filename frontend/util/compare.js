// A second range, held as the same text that links use, worked out against the same cards.
import { Board } from './poker_manager.js';
import { decodeRange } from './share.js';
import { rangeSize, weighCombos } from './weights.js';

export const pinnedRange = (range, blocked, { weights = {}, dropped = [] } = {}) => {
  const board = new Board(13);
  const tiles = board.grid.flat();
  const picked = decodeRange(range, tiles.length);
  tiles.forEach((tile, i) => { tile.selected = Boolean(picked?.[i]); });
  board.createPossibleHandsFromSelectedHands(blocked);
  const hands = tiles.filter((tile) => tile.selected).map((tile) => tile.string);
  return { size: rangeSize(hands, weights, dropped), combos: weighCombos(board.listOfHands, weights, dropped) };
};
