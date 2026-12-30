import { describe, it, expect } from 'vitest';
import { DRILLS, question, bestFive } from '../frontend/util/drills.js';
import { scoreRows } from '../frontend/util/scoreboard.js';
import { random } from '../frontend/util/equity.js';

describe('drills', () => {
  it.each(DRILLS)('%s always offers the right answer once', (kind) => {
    const next = random(3);
    for (let i = 0; i < 40; i += 1) {
      const asked = question(kind, next);
      expect(asked.options.filter((option) => option === asked.right)).toHaveLength(1);
      expect(new Set(asked.options).size).toBe(asked.options.length);
      const cards = [...(asked.hole || []), ...(asked.other || []), ...(asked.board || [])];
      expect(new Set(cards).size).toBe(cards.length);
    }
  });
});

describe('reasons and records', () => {
  it('picks the five cards that count', () => {
    expect(bestFive(['Ks', 'Kd', '8h', '8c', 'As', '2d', '3c'])).toEqual(['As', 'Kd', 'Ks', '8c', '8h']);
  });

  it('gives a reason with every question, mixed ones too', () => {
    const next = random(9);
    for (let i = 0; i < 20; i += 1) {
      const asked = question('mixed', next);
      expect(DRILLS.map(([key]) => key)).toContain(asked.kind);
      expect(asked.why.length).toBeGreaterThan(10);
    }
  });

  it('lists a record only for games that were played', () => {
    expect(scoreRows((key, fallback) => fallback)).toEqual([]);
    const stored = { pokerDrills: { name: { asked: 4, right: 3, best: 2, timed: 7 } }, pokerDailyDays: { '2026-01-01': 3 } };
    expect(scoreRows((key, fallback) => stored[key] ?? fallback)).toEqual([
      ['Name the hand', '3 of 4 right, best streak 2, 7 in a minute'],
      ['Daily five', '1 day, 3 of 5 close'],
    ]);
  });
});
