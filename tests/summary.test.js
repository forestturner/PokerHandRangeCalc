import { describe, it, expect } from 'vitest';
import { notation, parseRange, summaryText } from '../frontend/util/summary';
import { Board } from '../frontend/util/poker_manager';
import { selectTop } from '../frontend/util/range';

const all = () => new Board(13).grid.flat();

describe('range notation', () => {
  it('uses + for the top of a run and - for the middle', () => {
    expect(notation(['AA', 'KK', 'QQ'])).toBe('QQ+');
    expect(notation(['99', '88', '77', '22'])).toBe('99-77, 22');
    expect(notation(['AKs', 'AQs', 'AJs', 'ATs', 'A5s', 'A4s', 'KQo', 'AKo'])).toBe('ATs+, A5s-A4s, AKo, KQo');
    expect(notation(['KQs', 'KJs', 'T9s'])).toBe('KJs+, T9s');
    expect(notation([])).toBe('');
    expect(notation(all().map((t) => t.string))).toBe('any two cards');
  });
  it('says exactly the hands that are selected, for every slider step', () => {
    const tiles = all();
    for (let step = 1; step < 100; step++) {
      selectTop(tiles, step / 100);
      const hands = tiles.filter((t) => t.selected).map((t) => t.string);
      if (hands.length) expect(parseRange(notation(hands))).toEqual({ hands: expect.arrayContaining(hands), bad: [] });
      if (hands.length) expect(parseRange(notation(hands)).hands).toHaveLength(hands.length);
    }
  });
});

describe('reading a range', () => {
  const read = (text) => parseRange(text).hands.sort();
  it('accepts the common ways of writing hands', () => {
    expect(read('qq+')).toEqual(['AA', 'KK', 'QQ']);
    expect(read('77 - 99')).toEqual(['77', '88', '99']);
    expect(read('ATs+')).toEqual(['AJs', 'AKs', 'AQs', 'ATs']);
    expect(read('A2s-A4s; KAo')).toEqual(['A2s', 'A3s', 'A4s', 'AKo']);
    expect(read('AK, 109s')).toEqual(['AKo', 'AKs', 'T9s']);
    expect(read('any two cards')).toHaveLength(169);
    expect(read('')).toEqual([]);
  });
  it('names what it cannot read instead of guessing', () => {
    expect(parseRange('88+, AKx, AhKh, A5s-K2s, AAs, 99-AKs').bad).toEqual(['AKx', 'AhKh', 'A5s-K2s', 'AAs', '99-AKs']);
  });
});

describe('summary', () => {
  const spot = {
    hands: ['AA'], combos: 6, hero: ['Ks', 'Kd'], board: [], dead: ['2c'],
    result: { win: 0.18, tie: 0.01, lose: 0.81, exact: false },
    breakdown: { total: 6, made: [], draws: [] }, link: 'https://example.test/#/?r=x',
  };
  it('lists what is set and leaves out the rest', () => {
    expect(summaryText(spot)).toBe([
      'Opponent range (6 combos, 0.5%): AA',
      'My hand: K♠ K♦',
      'Dead: 2♣',
      'My equity: 18.5% (win 18.0%, tie 1.0%, simulated)',
      '',
      'https://example.test/#/?r=x',
    ].join('\n'));
  });
  it('adds the breakdown once there is a board', () => {
    const made = [{ label: 'Overpair', count: 3 }, { label: 'Quads', count: 0 }];
    const text = summaryText({ ...spot, board: ['7h', '8h', '9c'], breakdown: { total: 3, made, draws: [] } });
    expect(text).toContain('Board: 7♥ 8♥ 9♣');
    expect(text).toContain('How the range hits (3 combos possible):\n- Overpair: 100.0% (3)\n\n');
    expect(text).not.toContain('Quads');
  });
});
