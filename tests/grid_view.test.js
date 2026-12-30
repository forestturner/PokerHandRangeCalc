import { describe, it, expect } from 'vitest';
import { liveCount, partner, small, differences } from '../frontend/util/grid_view.js';
import { expandShorthand, topShare, parseRange } from '../frontend/util/summary.js';

describe('on the squares', () => {
  it('counts what your cards leave', () => {
    expect(liveCount('AA', ['As'])).toBe(3);
    expect(liveCount('AKs', ['As', 'Kh'])).toBe(2);
    expect(liveCount('72o', [])).toBe(12);
  });

  it('knows each hand’s partner', () => {
    expect([partner('AKs'), partner('AKo'), partner('QQ'), partner(null)]).toEqual(['AKo', 'AKs', null, null]);
  });

  it('shows equity or a count', () => {
    expect(small('AA', { numbers: true }, [])).toBe('85');
    expect(small('AA', { counts: true }, ['Ad'])).toBe('3');
    expect(small('AA', {}, [])).toBeNull();
  });

  it('counts the difference between two ranges', () => {
    expect(differences(['AA', 'KK'], ['AA', 'AKs'])).toEqual({ added: 6, missing: 4 });
  });
});

describe('looser shorthand', () => {
  const read = (text) => parseRange(expandShorthand(text));

  it('reads x as any kicker', () => {
    expect(read('Axs').hands).toHaveLength(12);
    expect(read('Kx').hands).toHaveLength(22);
    expect(read('2x').bad).toEqual(['2x']);
  });

  it('reads words', () => {
    expect(read('pairs').hands).toHaveLength(13);
    expect(read('suited aces, pairs').hands).toHaveLength(25);
    expect(read('broadways').bad).toEqual([]);
    expect(read('connectors').hands).toHaveLength(12);
  });

  it('reads a top share', () => {
    expect([topShare('top 15%'), topShare('7.5 %'), topShare('AKs'), topShare('0%')]).toEqual([0.15, 0.075, null, null]);
  });
});
