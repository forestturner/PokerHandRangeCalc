// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { addSpot, cleanSpots, describe as describeSpot, setNote, backup, readBackup, worthKeeping, pinSpot, KEPT } from '../frontend/util/memory.js';
import { MORE_SETS } from '../frontend/util/range.js';
import { BUNDLES, BASE, GROUPS, withBundle, cleanSetups, saveSetup } from '../frontend/util/options.js';

describe('recent spots', () => {
  it('keeps the newest first without repeats', () => {
    let list = addSpot([], '#/?h=AsKd', 1);
    list = addSpot(list, '#/?h=2s2d', 2);
    list = addSpot(list, '#/?h=AsKd', 3);
    expect(list.map((entry) => entry.spot)).toEqual(['#/?h=AsKd', '#/?h=2s2d']);
    for (let i = 0; i < 20; i += 1) list = addSpot(list, `#/?b=${i}`);
    expect(list).toHaveLength(KEPT);
  });

  it('ignores damaged entries and empty spots', () => {
    expect(cleanSpots([{ spot: '#/?h=AsKd' }, { spot: 5 }, null])).toHaveLength(1);
    expect(worthKeeping('#/')).toBe(false);
    expect(worthKeeping('#/?b=Kh8h4c')).toBe(true);
  });

  it('describes a spot', () => {
    expect(describeSpot('#/?h=AsKd&b=Kh8h4c', ['AA', 'AKs'])).toEqual({ hero: ['As', 'Kd'], board: ['Kh', '8h', '4c'], combos: 0 });
  });
});

describe('notes and backup', () => {
  beforeEach(() => window.localStorage.clear());

  it('removes a note that is emptied', () => {
    expect(setNote({ a: 'x' }, 'b', 'y')).toEqual({ a: 'x', b: 'y' });
    expect(setNote({ a: 'x' }, 'a', '  ')).toEqual({});
  });

  it('takes only this page\u2019s own keys, and reads them back', () => {
    window.localStorage.setItem('pokerRanges', '[]');
    window.localStorage.setItem('other', 'secret');
    expect(readBackup(backup(window.localStorage))).toEqual([['pokerRanges', '[]']]);
  });

  it('refuses text that is not a backup', () => {
    expect(readBackup('hello')).toBeNull();
    expect(readBackup('{"kept":{"pokerX":"1"}}')).toBeNull();
    expect(readBackup('{"app":"poker-hand-range","kept":{"evil":"1"}}')).toBeNull();
  });
});

describe('more sets', () => {
  it('picks what each name says', () => {
    const set = (name) => MORE_SETS.find(([label]) => label === name)[1];
    expect(['66', '22', '77'].filter(set('Small pairs'))).toEqual(['66', '22']);
    expect(['AKo', 'KQs', '72o'].filter(set('Offsuit broadways'))).toEqual(['AKo']);
  });
});

describe('kept spots and setups', () => {
  it('never pushes out a spot you asked to keep', () => {
    let list = pinSpot(addSpot([], '#/?b=keep'), '#/?b=keep');
    for (let i = 0; i < 20; i += 1) list = addSpot(list, `#/?b=${i}`);
    expect(list).toHaveLength(KEPT);
    expect(list.some((entry) => entry.spot === '#/?b=keep' && entry.pinned)).toBe(true);
    expect(list[0].spot).toBe('#/?b=19');
    expect(addSpot(list, '#/?b=keep')[0]).toMatchObject({ spot: '#/?b=keep', pinned: true });
  });

  it('adds a bundle to what is on, and keeps setups clean', () => {
    const [, keys] = BUNDLES[0];
    expect(withBundle({ ...BASE, sound: true }, keys)).toMatchObject({ sound: true, nuts: true, drills: false });
    const list = saveSetup(saveSetup([], 'a', BASE), 'a', { ...BASE, nuts: true });
    expect(cleanSetups(list)).toHaveLength(1);
    expect(cleanSetups([{ name: 'x', options: { nuts: 'yes', evil: 1 } }])[0].options.evil).toBeUndefined();
    expect(cleanSetups('nonsense')).toEqual([]);
  });

  it('names only switches that exist', () => {
    const real = new Set(GROUPS.flatMap(([, list]) => list.map(([key]) => key)));
    BUNDLES.forEach(([, keys]) => keys.forEach((key) => expect(real.has(key)).toBe(true)));
  });
});
