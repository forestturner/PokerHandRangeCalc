import { describe, it, expect } from 'vitest';
import { POSITIONS } from '../frontend/util/positions';

describe('ready-made ranges by seat', () => {
  it('can all be read in full', () => {
    expect(POSITIONS.flatMap((seat) => seat.bad)).toEqual([]);
  });
  it('gets wider from first to act round to the button', () => {
    const percent = POSITIONS.slice(0, 4).map((seat) => seat.percent);
    expect(percent).toEqual([...percent].sort((a, b) => a - b));
    expect(percent[0]).toBeGreaterThan(10);
    expect(percent[3]).toBeLessThan(55);
  });
});
