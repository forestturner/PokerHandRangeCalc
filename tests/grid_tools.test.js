import { describe, it, expect } from 'vitest';
import { invert, keep, nudge, andBetter, makeUp, isSuited } from '../frontend/util/grid_tools.js';
import { cumulative, toCsv, headlines } from '../frontend/util/results_more.js';
import { combosOf } from '../frontend/util/weights.js';

const tiles = () => [['AA', 0.005], ['AKs', 0.035], ['AKo', 0.05], ['72o', 0.97]].map(([string, percentage]) => ({ string, percentage, selected: false }));
const picked = (list) => list.filter((tile) => tile.selected).map((tile) => tile.string);

describe('grid tools', () => {
  it('adds the strongest first and removes the weakest first', () => {
    const list = tiles();
    nudge(list, 10);
    expect(picked(list)).toEqual(['AA', 'AKs']);
    nudge(list, -4);
    expect(picked(list)).toEqual(['AA']);
  });

  it('flips and filters', () => {
    const list = tiles();
    invert(list);
    keep(list, (hand) => !isSuited(hand));
    expect(picked(list)).toEqual(['AA', 'AKo', '72o']);
  });

  it('knows a hand and every better one', () => {
    expect(andBetter('ATs')).toEqual(['AKs', 'AQs', 'AJs', 'ATs']);
    expect(andBetter('QQ')).toEqual(['AA', 'KK', 'QQ']);
    expect(andBetter('T8o')).toEqual(['T9o', 'T8o']);
  });

  it('counts pairs, suited and offsuit combos', () => {
    expect(makeUp(['AA', 'AKs', 'AKo'])).toEqual({ pairs: 6, suited: 4, offsuit: 12 });
  });
});

describe('more from the results', () => {
  const made = [{ key: 'trips', label: 'Three of a kind', count: 1 }, { key: 'top-pair', label: 'Top pair', count: 3 }];

  it('adds rows up from the strongest', () => {
    expect(cumulative(made, 8).map((row) => row.orBetter)).toEqual([0.125, 0.5]);
  });

  it('writes a spreadsheet copy', () => {
    expect(toCsv(made, [], 8)).toBe('Hand,Combos,Percent\nThree of a kind,1,12.5\nTop pair,3,37.5');
  });

  it('gives the two headline numbers', () => {
    expect(headlines(combosOf('AA'), ['Kh', '8h', '4c'], 6)).toEqual({ strong: 1, draw: 0 });
    expect(headlines(combosOf('AA'), [], 6)).toBeNull();
  });
});
