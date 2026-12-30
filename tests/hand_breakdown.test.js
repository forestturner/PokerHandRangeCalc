import { describe, it, expect } from 'vitest';
import { breakdown, classify, draws, handName } from '../frontend/util/hand_breakdown';
import { Board } from '../frontend/util/poker_manager';

const cards = (text) => text.split(' ');

// A deliberately separate best-five-of-N evaluator to check the real one against.
const RANKS = '23456789TJQKA';
const scoreFive = (five) => {
  const values = five.map((card) => RANKS.indexOf(card[0])).sort((a, b) => b - a);
  const distinct = [...new Set(values)];
  const flush = new Set(five.map((card) => card[1])).size === 1;
  const straight = distinct.length === 5 && (distinct[0] - distinct[4] === 4 || distinct.join() === '12,3,2,1,0');
  const groups = distinct.map((v) => values.filter((x) => x === v).length).sort((a, b) => b - a);
  if (straight && flush) return 8;
  if (groups[0] === 4) return 7;
  if (groups[0] === 3 && groups[1] === 2) return 6;
  if (flush) return 5;
  if (straight) return 4;
  if (groups[0] === 3) return 3;
  if (groups[0] === 2 && groups[1] === 2) return 2;
  return groups[0] === 2 ? 1 : 0;
};
const choose = (list, k) =>
  k === 0 ? [[]] : list.flatMap((item, i) => choose(list.slice(i + 1), k - 1).map((rest) => [item, ...rest]));

const GROUPS = [
  ['high-card', 'ace-high'],
  ['overpair', 'top-pair', 'middle-pair', 'bottom-pair', 'underpair', 'board-pair'],
  ['two-pair'], ['trips'], ['straight'], ['flush'], ['full-house'], ['quads'], ['straight-flush'],
];

const everyCombo = (board) => {
  const range = new Board(13);
  range.sliderChange(1);
  range.createPossibleHandsFromSelectedHands(board);
  return range.listOfHands;
};

describe('made hands match a brute-force evaluator for every combo', () => {
  it.each(['Ah 7d 2c', 'Kh Kd 5s', '9h 8h 7h', 'Ah 7d 2c 9h', 'Ah 7d 2c 9h 8h', '5h 4h 3h 2h Ks'])('%s', (text) => {
    const board = cards(text);
    const combos = everyCombo(board);
    const wrong = combos.filter((hand) => {
      const truth = Math.max(...choose([...hand, ...board], 5).map(scoreFive));
      return !GROUPS[truth].includes(classify(hand, board));
    });
    expect(wrong).toEqual([]);
  });
});

describe('pair types', () => {
  const board = cards('Kh 8d 3c');
  it.each([
    ['As Ad', 'overpair'], ['Ks 2d', 'top-pair'], ['8s 2d', 'middle-pair'], ['3s 2d', 'bottom-pair'],
    ['Qs Qd', 'underpair'], ['2s 2d', 'underpair'], ['As 4d', 'ace-high'], ['Qs 4d', 'high-card'],
  ])('%s is %s', (hand, expected) => expect(classify(cards(hand), board)).toBe(expected));

  it('does not credit a hand with the pair already on the board', () => {
    expect(classify(cards('Qs 4d'), cards('Kh Kd 3c'))).toBe('board-pair');
  });
});

describe('draws', () => {
  it('finds flush and straight draws that use a hole card', () => {
    expect(draws(cards('Ah 2h'), cards('Kh 8h 3c'))).toEqual(['flush-draw']);
    expect(draws(cards('9s 8d'), cards('7h 6d 2c'))).toEqual(['open-ended']);
    expect(draws(cards('9s 8d'), cards('6h 5d 2c'))).toEqual(['gutshot']);
    expect(draws(cards('As 2d'), cards('3h 4d 9c'))).toEqual(['gutshot']);
  });
  it('ignores draws the board has by itself, made hands and the river', () => {
    expect(draws(cards('2s 2d'), cards('9h 8h 7h 6h'))).toEqual([]);
    expect(draws(cards('As Kd'), cards('9h 8d 7c 6h'))).toEqual([]);
    expect(draws(cards('9s 8d'), cards('7h 6d 5c'))).toEqual([]);
    expect(draws(cards('Ah 2h'), cards('Kh 8h 3c 4d 9s'))).toEqual([]);
  });
});

describe('breakdown', () => {
  it('adds up to the number of combos, with no hand counted twice', () => {
    const board = cards('Kh Kd 5s');
    const combos = everyCombo(board);
    const result = breakdown(combos, board);
    expect(result.total).toBe(combos.length);
    expect(result.made.reduce((sum, row) => sum + row.count, 0)).toBe(combos.length);
  });
  it('says which starting hands make up each row', () => {
    const result = breakdown(everyCombo(cards('Ah 7d 2c')), cards('Ah 7d 2c'));
    const trips = result.made.find((row) => row.key === 'trips');
    expect(trips.hands).toEqual({ AA: 3, '77': 3, '22': 3 });
    for (const row of result.made) {
      expect(Object.values(row.hands).reduce((sum, n) => sum + n, 0)).toBe(row.count);
    }
    expect(result.live.AKs).toBe(3);
    expect(result.live.AKo).toBe(9);
  });
  it('names combos the way the grid does', () => {
    expect([['2c', 'Ah'], ['Kd', 'Ad'], ['7s', '7h']].map(handName)).toEqual(['A2o', 'AKs', '77']);
  });
  it('has nothing to show before the flop', () => {
    expect(breakdown(everyCombo([]), cards('Ah 7d'))).toMatchObject({ made: [], draws: [] });
  });
});
