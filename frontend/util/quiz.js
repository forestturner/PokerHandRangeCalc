// The range quiz: compares the hands painted from memory with a seat's range, counted in combos.
import { comboCount } from './range.js';

const size = (hands) => hands.reduce((sum, hand) => sum + comboCount(hand), 0);

export const grade = (target, picked) => {
  const wanted = new Set(target);
  const have = new Set(picked);
  const right = target.filter((hand) => have.has(hand));
  const missed = target.filter((hand) => !have.has(hand));
  const extra = picked.filter((hand) => !wanted.has(hand));
  const counts = { right: size(right), missed: size(missed), extra: size(extra) };
  const all = counts.right + counts.missed + counts.extra;
  // 100 only for a perfect match: hands left out and hands added both count against it.
  return { right, missed, extra, counts, score: all ? Math.floor((counts.right / all) * 100) : 0 };
};
