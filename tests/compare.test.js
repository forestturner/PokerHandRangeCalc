import { describe, it, expect } from 'vitest';
import { pinnedRange } from '../frontend/util/compare';
import { encodeRange } from '../frontend/util/share';
import { Board } from '../frontend/util/poker_manager';

const range = (...hands) => encodeRange(new Board(13).grid.flat().map((t) => ({ selected: hands.includes(t.string) })));

describe('pinned range', () => {
  it('lists its combos without the cards already in use', () => {
    const pinned = pinnedRange(range('AA', 'AKs'), ['Ah', '7d', '2c']);
    expect(pinned.size).toBe(10);
    expect(pinned.combos).toHaveLength(3 + 3); // AA without Ah; AKs without hearts
    expect(pinned.combos.flat()).not.toContain('Ah');
  });
  it('is empty when nothing is pinned or the text is damaged', () => {
    expect(pinnedRange('', [])).toEqual({ size: 0, combos: [] });
    expect(pinnedRange('nonsense', [])).toEqual({ size: 0, combos: [] });
  });
});
