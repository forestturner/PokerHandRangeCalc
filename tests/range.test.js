import { describe, it, expect, beforeEach } from 'vitest';
import { TOTAL_COMBOS, QUICK_SETS, rangeCombos, selectTop, toggleSet } from '../frontend/util/range';
import { Board } from '../frontend/util/poker_manager';

let tiles;
beforeEach(() => { tiles = new Board(13).grid.flat(); });
const selected = () => tiles.filter((tile) => tile.selected).map((tile) => tile.string);
const set = (name) => QUICK_SETS.find(([label]) => label === name)[1];

describe('selectTop', () => {
  it.each([0.05, 0.1, 0.25, 0.3, 0.5, 0.75])('picks no more than, and close to, %s of all combos', (share) => {
    selectTop(tiles, share);
    const got = rangeCombos(tiles) / TOTAL_COMBOS;
    expect(got).toBeLessThanOrEqual(share);
    expect(got).toBeGreaterThan(share - 12 / TOTAL_COMBOS);
  });
  it('covers nothing at 0 and everything at 1', () => {
    selectTop(tiles, 0);
    expect(rangeCombos(tiles)).toBe(0);
    selectTop(tiles, 1);
    expect(rangeCombos(tiles)).toBe(TOTAL_COMBOS);
  });
});

describe('quick sets', () => {
  it.each([['Pocket pairs', 13, 78], ['Suited aces', 12, 48], ['Broadways', 20, 160], ['Suited connectors', 12, 48], ['All hands', 169, TOTAL_COMBOS]])(
    '%s has %i hands and %i combos',
    (name, hands, combos) => {
      toggleSet(tiles, set(name));
      expect(selected()).toHaveLength(hands);
      expect(rangeCombos(tiles)).toBe(combos);
    },
  );
  it('fills in a partly selected set, then removes it, leaving other hands alone', () => {
    tiles.find((t) => t.string === 'AA').selected = true;
    tiles.find((t) => t.string === '72o').selected = true;
    toggleSet(tiles, set('Pocket pairs'));
    expect(selected()).toHaveLength(14);
    toggleSet(tiles, set('Pocket pairs'));
    expect(selected()).toEqual(['72o']);
  });
});
