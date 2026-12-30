import { describe, it, expect } from 'vitest';
import { allCombos, buckets, texture, standing, blockers } from '../frontend/util/study.js';
import { parseHandText } from '../frontend/util/history_text.js';

const board = ['Kh', '8h', '4c'];

describe('study', () => {
  it('puts every combo in one strength group', () => {
    const combos = allCombos(['88', 'AKo', '99', '72o'], board);
    const { total, counts } = buckets(combos, board);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(total);
    expect(counts.strong).toBe(3); // three combos of 88 are left
    expect(counts.pair).toBe(6); // 99
    expect(counts.top).toBe(9); // AK with a king left
  });

  it('describes a board', () => {
    expect(texture(board)).toEqual(['K-high', 'Two of a suit', 'Some draws']);
    expect(texture(['9s', '8s', '7s'])).toEqual(['9-high', 'One suit', 'Straight possible', 'Wet']);
    expect(texture(['Ac', 'Ad', '7s'])).toEqual(['A-high', 'Paired', 'Three suits', 'Dry']);
    expect(texture(['Kh'])).toEqual([]);
  });

  it('says who is ahead now', () => {
    const result = standing(['As', 'Kd'], allCombos(['88', '99'], board), board);
    expect(result).toMatchObject({ behind: 3, ahead: 6, tied: 0, hands: [['88', 3]] });
    expect(standing(['As'], [], board)).toBe(null);
  });

  it('counts what your cards take away', () => {
    const result = blockers(['As', 'Kd'], allCombos(['AA'], board), board);
    expect(result).toMatchObject({ total: 6, removed: 3 });
    expect(result.rows).toEqual([{ key: 'overpair', label: 'Overpair', before: 6, after: 3 }]);
  });
});

describe('pasted hands', () => {
  it('reads a hand history', () => {
    const text = 'Dealt to hero_1 [As Kd]\n*** FLOP *** [Kh 8h 4c]\n*** TURN *** [Kh 8h 4c] [2d]\n*** SUMMARY ***';
    expect(parseHandText(text)).toEqual({ hero: ['As', 'Kd'], board: ['Kh', '8h', '4c', '2d'] });
  });

  it('reads plain cards and refuses other text', () => {
    expect(parseHandText('AsKd Kh8h4c')).toEqual({ hero: ['As', 'Kd'], board: ['Kh', '8h', '4c'] });
    expect(parseHandText('hello there')).toBe(null);
    expect(parseHandText('As As')).toBe(null);
  });
});
