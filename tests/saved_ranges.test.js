import { describe, it, expect } from 'vitest';
import { readRanges, writeRanges, addRange } from '../frontend/util/saved_ranges';

const memory = () => {
  const items = {};
  return { getItem: (key) => items[key] ?? null, setItem: (key, value) => { items[key] = value; }, items };
};

describe('saved ranges', () => {
  it('keeps ranges by name, replacing one saved again under the same name', () => {
    let list = addRange([], ' Button ', 'aaa');
    list = addRange(list, 'Big blind', 'bbb');
    list = addRange(list, 'Button', 'ccc');
    expect(list).toEqual([{ name: 'Button', range: 'ccc' }, { name: 'Big blind', range: 'bbb' }]);
    const storage = memory();
    expect(writeRanges(storage, list)).toBe(true);
    expect(readRanges(storage)).toEqual(list);
  });
  it('copes with damaged or unavailable storage', () => {
    const storage = memory();
    storage.items.pokerRanges = '{not json';
    expect(readRanges(storage)).toEqual([]);
    storage.items.pokerRanges = '[{"name":1},{"name":"ok","range":"x"},null]';
    expect(readRanges(storage)).toEqual([{ name: 'ok', range: 'x' }]);
    const off = { getItem: () => { throw new Error('off'); }, setItem: () => { throw new Error('off'); } };
    expect(readRanges(off)).toEqual([]);
    expect(writeRanges(off, [])).toBe(false);
  });
});
