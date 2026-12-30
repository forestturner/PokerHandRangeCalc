import { describe, it, expect } from 'vitest';
import { combosOf, weighCombos, handShare, rangeSize, prune } from '../frontend/util/weights';
import { breakdown, union } from '../frontend/util/hand_breakdown';
import { equity } from '../frontend/util/equity';
import { Board } from '../frontend/util/poker_manager';
import { toHash, fromHash } from '../frontend/util/share';

const combos = (...hands) => hands.flatMap(combosOf);

describe('partial hands and suit combos', () => {
  it('lists the combos of a hand the way the range does', () => {
    expect([combosOf('AA').length, combosOf('AKs').length, combosOf('AKo').length]).toEqual([6, 4, 12]);
    for (const hand of ['QQ', 'T9s', 'KJo']) {
      const board = new Board(13);
      board.grid.flat().find((tile) => tile.string === hand).selected = true;
      board.createPossibleHandsFromSelectedHands();
      expect(combosOf(hand).map(String).sort()).toEqual(board.listOfHands.map(String).sort());
    }
  });
  it('leaves the list alone when nothing is weighted', () => {
    const list = combos('AA');
    expect(weighCombos(list)).toBe(list);
  });
  it('counts weighted and dropped combos in the breakdown', () => {
    const list = weighCombos(combos('AA', 'AKs'), { AA: 50 }, ['AsKs']);
    const result = breakdown(list, ['Ac', '8h', '4d']);
    expect(result.total).toBe(6 * 0.5 + 3); // six aces at half, and ace-king suited without AsKs
  });
  it('knows the size of a hand and of a range', () => {
    expect(handShare('AKs', {}, ['AsKs'])).toBe(0.75);
    expect(rangeSize(['AA', 'AKs'], { AA: 50 }, ['AsKs'])).toBe(6);
  });
  it('adds weights into equity and row totals', () => {
    const board = ['2c', '7d', '9h', 'Js', '3s'];
    const list = [...combosOf('AA'), ...combosOf('22')];
    const even = equity(['Kh', 'Kd'], list, board);
    const rare = equity(['Kh', 'Kd'], weighCombos(list, { AA: 25 }), board);
    expect(rare.win).toBe(even.win); // kings never beat either
    expect(rare.lose).toBe(1);
    const half = union(weighCombos(combosOf('JJ'), { JJ: 50 }), ['Jc', '8h', '4d'], ['trips']);
    expect(half.count).toBe(3);
  });
  it('forgets settings for hands taken out of the range', () => {
    const weights = { AA: 50 };
    expect(prune(weights, ['AsKs'], new Set())).toEqual({ weights: {}, dropped: [] });
    expect(prune(weights, [], new Set(['AA'])).weights).toBe(weights);
  });
  it('travels in a link', () => {
    const hash = toHash({ range: 'abc', board: [], dead: [], weights: { AQo: 50, KK: 25 }, dropped: ['AsKs'] });
    expect(fromHash(hash)).toMatchObject({ weights: { AQo: 50, KK: 25 }, dropped: ['AsKs'] });
    expect(fromHash('#/?w=ZZ9.AA200&x=AsAs.nonsense')).not.toHaveProperty('weights');
  });
});
