// Extra ways of reading the results table.
import { MADE_HANDS, union, TOP_PAIR_OR_BETTER, ANY_DRAW } from './hand_breakdown.js';

// How much of the range is this hand or better, for each made-hand row.
export const cumulative = (made, total) => {
  let sum = 0;
  return made.map((row) => {
    sum += row.count;
    return { ...row, orBetter: total ? sum / total : 0 };
  });
};

export const headlines = (combos, board, total) => {
  if (board.length < 3 || board.length > 5 || !total) return null;
  const strong = union(combos, board, TOP_PAIR_OR_BETTER).count / total;
  const draw = board.length < 5 ? union(combos, board, ANY_DRAW).count / total : null;
  return { strong, draw };
};

// A spreadsheet-friendly copy of the rows.
export const toCsv = (made, draws, total) => {
  const line = (row) => `${row.label},${Number(row.count.toFixed(2))},${total ? ((row.count / total) * 100).toFixed(1) : '0.0'}`;
  return ['Hand,Combos,Percent', ...made.map(line), ...draws.map(line)].join('\n');
};

export const ORDER_OF_STRENGTH = MADE_HANDS.map(([key]) => key);
