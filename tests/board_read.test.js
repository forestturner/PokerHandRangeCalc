import { describe, it, expect } from 'vitest';
import { bestHands, rankAmongAll, strengths, overlap, betMaths, sprMeaning, verdictWords, scareCards } from '../frontend/util/board_read.js';
import { findTerms } from '../frontend/util/glossary.js';
import { combosOf } from '../frontend/util/weights.js';

describe('reading the board', () => {
  it('finds the best possible hands and counts theirs', () => {
    const [first] = bestHands(['Kh', '8h', '4c'], [], combosOf('KK'));
    expect(first.label).toBe('Three of a kind');
    expect(first.hands).toEqual(['KK']);
    expect(first.theirs).toBe(3);
    expect(bestHands(['Kh'])).toEqual([]);
  });

  it('places your hand among all holdings', () => {
    expect(rankAmongAll(['Ks', 'Kd'], ['Kh', '8h', '4c'])).toBeGreaterThan(0.99);
    expect(rankAmongAll(['2s', '3d'], ['Kh', '8h', '4c'])).toBeLessThan(0.1);
    expect(rankAmongAll([], ['Kh', '8h', '4c'])).toBeNull();
  });

  it('groups a range by strength', () => {
    const made = [{ key: 'trips', count: 1 }, { key: 'top-pair', count: 3 }, { key: 'high-card', count: 4 }];
    expect(strengths(made, 8).map((part) => part.share)).toEqual([0.125, 0.375, 0, 0.5]);
  });

  it('counts combos in both ranges', () => {
    expect(overlap(combosOf('AA'), [...combosOf('AA'), ...combosOf('KK')])).toBe(6);
  });
});

describe('betting sums', () => {
  it('matches the known figures for a pot-sized bet', () => {
    const { folds, defend, bluffs } = betMaths(1);
    expect([folds, defend]).toEqual([0.5, 0.5]);
    expect(bluffs).toBeCloseTo(1 / 3);
  });

  it('says how deep you are', () => {
    expect(sprMeaning(100, 50).ratio).toBe(2);
    expect(sprMeaning(0, 50)).toBeNull();
  });

  it('puts equity into words', () => {
    expect(verdictWords(0.841)).toBe('Far ahead · about 5.3 to 1 for you');
    expect(verdictWords(0.5)).toBe('About even');
    expect(verdictWords(0.25)).toBe('Behind · about 3 to 1 against you');
    expect(verdictWords(0)).toBe('Far behind');
  });

  it('finds words by meaning too', () => {
    expect(findTerms('ten to ace').map(([term]) => term)).toEqual(['Broadway']);
  });
});

describe('cards that change things', () => {
  it('lists only cards that move the range', () => {
    const data = scareCards(combosOf('AKs'), ['7h', '8d', '2c']);
    expect(data.now).toBe(0);
    expect(data.up.length).toBeGreaterThan(0);
    expect(data.down).toEqual([]);
    expect(scareCards(combosOf('AA'), [])).toBeNull();
  });
});
