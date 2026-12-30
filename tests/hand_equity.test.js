import { describe, it, expect } from 'vitest';
import { HAND_EQUITY } from '../frontend/util/hand_equity';
import { equity, share } from '../frontend/util/equity';
import { handFacts } from '../frontend/util/range';
import { Board } from '../frontend/util/poker_manager';

const tiles = new Board(13).grid.flat();
const deck = [...'AKQJT98765432'].flatMap((r) => [...'shdc'].map((s) => r + s));
const anyTwo = deck.flatMap((a, i) => deck.slice(i + 1).map((b) => [a, b]));

describe('hand equity table', () => {
  it('has every starting hand', () => {
    expect(Object.keys(HAND_EQUITY).sort()).toEqual(tiles.map((t) => t.string).sort());
  });
  it('agrees with the equity calculator', () => {
    const hands = { AA: ['As', 'Ah'], T9s: ['Ts', '9s'], '72o': ['7s', '2h'] };
    for (const [hand, cards] of Object.entries(hands)) {
      expect(Math.abs(share(equity(cards, anyTwo, [], [], 200000)) * 100 - HAND_EQUITY[hand])).toBeLessThan(0.6);
    }
  });
  it("is close to the slider's order", () => {
    const byEquity = [...tiles].sort((a, b) => HAND_EQUITY[b.string] - HAND_EQUITY[a.string]);
    const gaps = byEquity.map((tile, i) => Math.abs(handFacts(tiles, tile.string).place - (i + 1)));
    expect(gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length).toBeLessThan(3);
    expect(Math.max(...gaps)).toBeLessThan(12);
  });
  it('describes a square', () => {
    expect(handFacts(tiles, 'AA')).toEqual({ hand: 'AA', combos: 6, equity: HAND_EQUITY.AA, place: 1, of: 169 });
  });
});
