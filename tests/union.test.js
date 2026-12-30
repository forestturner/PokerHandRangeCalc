import { describe, it, expect } from 'vitest';
import { union, breakdown, TOP_PAIR_OR_BETTER, ANY_DRAW } from '../frontend/util/hand_breakdown';

const deck = [...'AKQJT98765432'].flatMap((r) => [...'shdc'].map((s) => r + s));
const board = ['Kh', '8h', '4c'];
const combos = deck.flatMap((a, i) => deck.slice(i + 1).map((b) => [a, b])).filter((hole) => !hole.some((c) => board.includes(c)));
const rows = breakdown(combos, board);
const count = (key) => rows.made.concat(rows.draws).find((row) => row.key === key).count;

describe('adding up rows', () => {
  it('adds made hands straight up, since they never overlap', () => {
    const chosen = union(combos, board, TOP_PAIR_OR_BETTER);
    expect(chosen.count).toBe(TOP_PAIR_OR_BETTER.reduce((sum, key) => sum + count(key), 0));
    expect(Object.values(chosen.hands).reduce((sum, n) => sum + n, 0)).toBe(chosen.count);
  });
  it('counts a combo once when it is both a made hand and a draw', () => {
    // AhQh, for one, is both ace high and a flush draw.
    const both = union(combos, board, ['ace-high', 'flush-draw']).count;
    expect(both).toBeLessThan(count('ace-high') + count('flush-draw'));
    expect(both).toBeGreaterThan(Math.max(count('ace-high'), count('flush-draw')));
    expect(union(combos, board, ANY_DRAW).count).toBeLessThanOrEqual(ANY_DRAW.reduce((sum, key) => sum + count(key), 0));
  });
  it('is empty with nothing chosen or no board', () => {
    expect(union(combos, board, []).count).toBe(0);
    expect(union(combos, [], TOP_PAIR_OR_BETTER).count).toBe(0);
  });
});
