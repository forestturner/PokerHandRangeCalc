import { describe, it, expect } from 'vitest';
import { dealSpot, solve, verdict, cleanStats, addGuess } from '../frontend/util/guess.js';
import { random } from '../frontend/util/equity.js';

describe('guess the equity', () => {
  it('deals a hand and a board with no card twice', () => {
    const next = random(7);
    const sizes = new Set();
    for (let i = 0; i < 200; i++) {
      const { hero, board, seat } = dealSpot(next);
      const cards = [...hero, ...board];
      expect(new Set(cards).size).toBe(cards.length);
      expect(seat.hands.length).toBeGreaterThan(0);
      sizes.add(board.length);
    }
    expect([...sizes].sort()).toEqual([0, 3, 4]);
  });

  it('works out equity as a percentage', () => {
    const seat = { hands: ['KK'] };
    const value = solve({ seat, hero: ['As', 'Ah'], board: [] });
    expect(value).toBeGreaterThan(79);
    expect(value).toBeLessThan(84);
  });

  it('keeps a streak of close guesses', () => {
    let stats = cleanStats({ played: 'junk' });
    stats = addGuess(stats, 2);
    stats = addGuess(stats, 10);
    expect(stats).toMatchObject({ played: 2, streak: 2, best: 2 });
    stats = addGuess(stats, 11);
    expect(stats).toMatchObject({ played: 3, missed: 23, streak: 0, best: 2 });
  });

  it('names how close a guess was', () => {
    expect([1, 8, 15, 40].map(verdict)).toEqual(['Spot on', 'Close', 'Not far', 'Way off']);
  });
});
