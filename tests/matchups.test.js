import { describe, it, expect } from 'vitest';
import { rangeEquity, potShare } from '../frontend/util/matchups';
import { equity } from '../frontend/util/equity';
import { combosOf } from '../frontend/util/weights';

describe('range against range', () => {
  it('matches known preflop numbers', () => {
    const aces = rangeEquity(combosOf('AA'), combosOf('KK'), []);
    expect(aces.win).toBeGreaterThan(0.80);
    expect(aces.win).toBeLessThan(0.83);
  });
  it('is exact on the river and even against itself', () => {
    const board = ['2c', '7d', '9h', 'Js', '3s'];
    const same = rangeEquity(combosOf('AKo'), combosOf('AKo'), board);
    expect(same.exact).toBe(true);
    expect(same.win).toBeCloseTo(same.lose, 10);
  });
  it('agrees with hand equity when your range is one combo', () => {
    const board = ['2c', '7d', '9h', 'Js'];
    const theirs = [...combosOf('QQ'), ...combosOf('AKs')];
    const one = rangeEquity([['Ah', 'Kd']], theirs, board);
    expect(one.win).toBeCloseTo(equity(['Ah', 'Kd'], theirs, board).win, 10);
  });
  it('gives nothing when the two can never be dealt together', () => {
    expect(rangeEquity([['As', 'Ah']], [['As', 'Kd']], [])).toBeNull();
  });
});

describe('several opponents', () => {
  it('takes less of the pot with each extra player', () => {
    const range = combosOf('72o');
    const one = potShare(['As', 'Ad'], [range], []);
    const two = potShare(['As', 'Ad'], [range, combosOf('T9s')], []);
    expect(two.equity).toBeLessThan(one.equity);
  });
  it('splits the pot when everyone plays the board', () => {
    const board = ['Ts', 'Js', 'Qs', 'Ks', 'As'];
    const result = potShare(['2c', '3d'], [combosOf('44'), combosOf('55')], board);
    expect(result).toEqual({ win: 0, tie: 1, equity: expect.closeTo(1 / 3, 10) });
  });
  it('needs two cards and a range for everyone', () => {
    expect(potShare(['As'], [combosOf('KK')], [])).toBeNull();
    expect(potShare(['As', 'Ad'], [[]], [])).toBeNull();
  });
});
