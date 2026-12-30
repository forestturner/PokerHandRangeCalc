import { describe, it, expect } from 'vitest';
import { encodeRange, decodeRange, toHash, fromHash } from '../frontend/util/share';

const tiles = (on) => Array.from({ length: 169 }, (_, i) => ({ selected: on(i) }));

describe('range links', () => {
  it.each([['one square', (i) => i === 0], ['the last square', (i) => i === 168], ['a mix', (i) => i % 3 === 0 || i % 7 === 0], ['all', () => true]])(
    'round-trips %s',
    (_, on) => {
      const range = tiles(on);
      const text = encodeRange(range);
      expect(text).toHaveLength(30);
      expect(decodeRange(text, 169)).toEqual(range.map((tile) => tile.selected));
    },
  );
  it('leaves an empty range out and rejects damaged text', () => {
    expect(encodeRange(tiles(() => false))).toBe('');
    expect(decodeRange('', 169)).toBeNull();
    expect(decodeRange('abc', 169)).toBeNull();
    expect(decodeRange('!'.repeat(30), 169)).toBeNull();
  });
  it('round-trips cards', () => {
    const spot = { range: 'abc', hero: ['As', 'Kd'], board: ['Ah', '7d', '2c'], dead: ['Ks'] };
    expect(toHash(spot)).toBe('#/?r=abc&h=AsKd&b=Ah7d2c&d=Ks');
    expect(fromHash(toHash(spot))).toEqual(spot);
    expect(toHash({ range: '', board: [], dead: [] })).toBe('#/');
  });
  it('drops bad, repeated and surplus cards', () => {
    expect(fromHash('#/?b=AhAhZz7d2c3s4s5s&d=7dKs')).toEqual({ range: '', hero: [], board: ['Ah', '7d', '2c', '3s', '4s'], dead: ['Ks'] });
    expect(fromHash('#/')).toEqual({ range: '', hero: [], board: [], dead: [] });
  });
});
