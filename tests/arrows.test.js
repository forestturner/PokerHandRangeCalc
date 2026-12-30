import { describe, it, expect } from 'vitest';
import { nextIndex } from '../frontend/util/arrows';

const go = (at, key, usable) => nextIndex(at, key, 13, 52, usable);

describe('arrow keys in a grid', () => {
  it('moves a square at a time and stops at the edges', () => {
    expect(go(14, 'ArrowLeft')).toBe(13);
    expect(go(13, 'ArrowLeft')).toBe(13);
    expect(go(12, 'ArrowRight')).toBe(12);
    expect(go(14, 'ArrowUp')).toBe(1);
    expect(go(1, 'ArrowUp')).toBe(1);
    expect(go(40, 'ArrowDown')).toBe(40);
    expect([go(20, 'Home'), go(20, 'End')]).toEqual([13, 25]);
  });
  it('steps over buttons that cannot be used and ignores other keys', () => {
    expect(go(0, 'ArrowRight', (i) => i !== 1)).toBe(2);
    expect(go(0, 'ArrowDown', (i) => i !== 13)).toBe(26);
    expect(go(0, 'ArrowRight', () => false)).toBe(0);
    expect(go(0, 'a')).toBeNull();
  });
});
