import { describe, it, expect } from 'vitest';
import { grade } from '../frontend/util/quiz.js';

describe('range quiz', () => {
  it('splits hands into right, missed and extra, counted in combos', () => {
    const result = grade(['AA', 'AKs', 'KQo'], ['AA', 'KQo', '72o']);
    expect(result.right).toEqual(['AA', 'KQo']);
    expect(result.missed).toEqual(['AKs']);
    expect(result.extra).toEqual(['72o']);
    expect(result.counts).toEqual({ right: 18, missed: 4, extra: 12 });
    expect(result.score).toBe(52); // 18 of 34
  });

  it('gives 100 only for an exact match', () => {
    expect(grade(['AA'], ['AA']).score).toBe(100);
    expect(grade(['AA'], []).score).toBe(0);
    expect(grade(['AA'], ['AA', 'KK']).score).toBe(50);
  });
});
