import { describe, it, expect } from 'vitest';
import { start, record, undo, redo } from '../frontend/util/history';

const after = (...spots) => spots.reduce(record, start());

describe('history', () => {
  it('starts from the first spot without anything to undo', () => {
    expect(after('a')).toEqual({ past: [], present: 'a', future: [] });
  });
  it('steps back and forward again', () => {
    const back = undo(undo(after('a', 'b', 'c')));
    expect(back.present).toBe('a');
    expect(redo(back).present).toBe('b');
    expect(redo(redo(back)).present).toBe('c');
  });
  it('ignores repeats and drops the redo list after a new change', () => {
    expect(after('a', 'a').past).toEqual([]);
    expect(record(undo(after('a', 'b')), 'c')).toEqual({ past: ['a'], present: 'c', future: [] });
  });
  it('does nothing at either end and forgets the oldest past 100', () => {
    expect(undo(after('a'))).toEqual(after('a'));
    expect(redo(after('a'))).toEqual(after('a'));
    expect(after(...Array.from({ length: 150 }, (_, i) => `${i}`)).past).toHaveLength(100);
  });
});
