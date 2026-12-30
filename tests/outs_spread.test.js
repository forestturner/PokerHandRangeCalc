import { describe, it, expect } from 'vitest';
import { outs, madeNow, chance } from '../frontend/util/outs.js';
import { perHand, bands, exploreFlops } from '../frontend/util/spread.js';
import { ratio, value, implied } from '../frontend/util/odds.js';
import { combosOf } from '../frontend/util/weights.js';
import { allCombos } from '../frontend/util/study.js';

describe('outs', () => {
  it('counts the nine cards of a flush draw, and the pairs', () => {
    const found = outs(['Ah', 'Kh'], ['7h', '2h', '9s']);
    expect(found.groups.find((group) => group.label === 'Flush').cards).toHaveLength(9);
    expect(found.groups.find((group) => group.label === 'A pair').cards).toHaveLength(6);
    expect(found.total).toBe(15);
    expect(found.unseen).toBe(47);
  });

  it('leaves out cards that only pair the board', () => {
    const cards = outs(['Ah', 'Ad'], ['7c', '2h', '9s']).groups.flatMap((group) => group.cards);
    expect(cards.sort()).toEqual(['Ac', 'As']);
  });

  it('knows how likely nine outs are', () => {
    expect(chance(9, 47, 1)).toBeCloseTo(0.191, 3);
    expect(chance(9, 47, 2)).toBeCloseTo(0.35, 2);
  });

  it('names what you hold, once there is a flop', () => {
    expect(madeNow(['Ah', 'Kd'], ['Kh', '8h', '4c'])).toBe('Top pair');
    expect(madeNow(['Ah', 'Kd'], [])).toBeNull();
    expect(outs(['Ah', 'Kd'], ['Kh', '8h', '4c', '2s', '3d'])).toBeNull();
  });
});

describe('against each hand', () => {
  it('puts the hands that beat you first', () => {
    const rows = perHand(['As', 'Kd'], [...combosOf('KK'), ...combosOf('22')], ['Kh', '8h', '4c', '2s', '7d']);
    expect(rows.map((row) => [row.hand, row.equity])).toEqual([['KK', 0], ['22', 0]]);
    expect(rows[0].count).toBe(1);
    expect(bands(rows)[0]).toBe(rows[0].count + rows[1].count);
  });
});

describe('flop explorer', () => {
  it('splits every flop into the four kinds', () => {
    const result = exploreFlops(['As', 'Ad'], allCombos(['KK', '72o'], []), [], 60);
    expect(result.strong + result.draw + result.air + result.rest).toBeCloseTo(1, 6);
    expect(result.ahead).toBeGreaterThan(0.5);
  });
});

describe('more pot odds', () => {
  it('gives the price as odds and what a call is worth', () => {
    expect(ratio(0.5)).toBe(3);
    expect(value(0.25, 0.5)).toBeCloseTo(0, 6);
    expect(implied(0.2, 0.5)).toBeCloseTo(0.5, 6);
    expect(implied(0.5, 0.5)).toBe(0);
  });
});
