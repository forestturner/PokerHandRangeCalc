import { describe, it, expect } from 'vitest';
import { allCombos, texture, standing, blockers } from '../frontend/util/study.js';
import { parseHandText } from '../frontend/util/history_text.js';

const board = ['Kh', '8h', '4c'];

describe('study', () => {
  it('describes a board', () => {
    expect(texture(board)).toEqual(['K-high', 'Two of a suit', 'Some draws']);
    expect(texture(['9s', '8s', '7s'])).toEqual(['9-high', 'One suit', 'Straight possible', 'Low board', 'Wet']);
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

describe('pasted hands', () => {
  it('reads only the first of several hands', () => {
    const two = 'PokerStars Hand #1\nDealt to Me [As Kd]\n*** FLOP *** [Kh 8h 4c]\n\nPokerStars Hand #2\nDealt to Me [2s 2d]\n*** FLOP *** [9h 9d 9c]';
    expect(parseHandText(two)).toEqual({ hero: ['As', 'Kd'], board: ['Kh', '8h', '4c'] });
  });

  it('reads the style that lists only new cards on each street', () => {
    const text = 'Dealt to Hero [ As, Kd ]\n** Dealing flop ** [ Kh, 8h, 4c ]\n** Dealing turn ** [ 2s ]';
    expect(parseHandText(text)).toEqual({ hero: ['As', 'Kd'], board: ['Kh', '8h', '4c', '2s'] });
  });

  it('accepts tens written as 10 and any capitals', () => {
    expect(parseHandText('Dealt to Me [10s aH]')).toEqual({ hero: ['Ts', 'Ah'], board: [] });
  });

  it('refuses the same card twice', () => {
    expect(parseHandText('Dealt to Me [As Kd]\n*** FLOP *** [As 8h 4c]')).toBeNull();
  });
});
