import { describe, it, expect } from 'vitest';
import { needed, advice } from '../frontend/util/odds.js';
import { narrow } from '../frontend/util/narrow.js';

describe('pot odds', () => {
  it('works out the equity a call needs', () => {
    expect(needed(0.5)).toBeCloseTo(0.25);
    expect(needed(1)).toBeCloseTo(1 / 3);
    expect(needed(2)).toBeCloseTo(0.4);
    expect(needed(0)).toBe(0);
  });

  it('says call, fold or about even', () => {
    expect(advice(0.4, 1)).toBe('call');
    expect(advice(0.2, 1)).toBe('fold');
    expect(advice(0.3335, 1)).toBe('even');
  });
});

describe('narrowing a range', () => {
  const board = ['Kh', '8h', '4c'];

  it('keeps only the combos in the chosen rows', () => {
    // AA is an overpair on this board; 72o misses it
    const left = narrow(['AA', '72o'], board, ['overpair']);
    expect(left.hands).toEqual(['AA']);
    expect(left.dropped).toEqual([]);
  });

  it('drops the other combos of a hand that only partly continues', () => {
    // only the hearts of AQs have a flush draw
    const left = narrow(['AQs'], board, ['flush-draw']);
    expect(left.hands).toEqual(['AQs']);
    expect(left.dropped).toHaveLength(3);
    expect(left.dropped).not.toContain('AhQh');
  });

  it('keeps combos out that were already out', () => {
    expect(narrow(['AA'], board, ['overpair'], ['AsAh']).dropped).toEqual(['AsAh']);
  });
});
