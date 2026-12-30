import { describe, it, expect } from 'vitest';
import { equity, score, share, nextCards } from '../frontend/util/equity';

const RANKS = '23456789TJQKA';
const deck = [...RANKS].flatMap((rank) => [...'shdc'].map((suit) => rank + suit));
const cards = (text) => text.split(' ');
const toInt = (card) => RANKS.indexOf(card[0]) * 4 + 'shdc'.indexOf(card[1]);

// A slow, separate evaluator: best of every five cards, compared as [category, ...ranks].
const five = (hand) => {
  let values = hand.map((card) => RANKS.indexOf(card[0]));
  const flush = new Set(hand.map((card) => card[1])).size === 1;
  const times = (v) => values.filter((x) => x === v).length;
  values.sort((a, b) => times(b) - times(a) || b - a);
  const distinct = [...new Set(values)];
  const wheel = distinct.join() === '12,3,2,1,0';
  const straight = distinct.length === 5 && (distinct[0] - distinct[4] === 4 || wheel);
  if (wheel) values = [3, 2, 1, 0, -1];
  const groups = distinct.map(times).join('');
  let category = 0;
  if (straight && flush) category = 8;
  else if (groups === '41') category = 7;
  else if (groups === '32') category = 6;
  else if (flush) category = 5;
  else if (straight) category = 4;
  else if (groups === '311') category = 3;
  else if (groups === '221') category = 2;
  else if (groups === '2111') category = 1;
  return [category, ...values];
};
const compare = (a, b) => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return Math.sign(a[i] - b[i]);
  return 0;
};
const best = (seven) => {
  let top = null;
  for (let i = 0; i < 7; i++) {
    for (let j = i + 1; j < 7; j++) {
      const value = five(seven.filter((_, k) => k !== i && k !== j));
      if (!top || compare(value, top) > 0) top = value;
    }
  }
  return top;
};

describe('score', () => {
  it('ranks 3000 random pairs of seven-card hands like the slow evaluator', () => {
    let seed = 7;
    const next = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
    const wrong = [];
    for (let trial = 0; trial < 3000; trial++) {
      const pile = [...deck];
      const draw = (n) => Array.from({ length: n }, () => pile.splice(next(pile.length), 1)[0]);
      const board = draw(5);
      const a = [...draw(2), ...board];
      const b = [...draw(2), ...board];
      const got = Math.sign(score(a.map(toInt)) - score(b.map(toInt)));
      if (got !== compare(best(a), best(b))) wrong.push({ a, b, got });
    }
    expect(wrong).toEqual([]);
  });
});

describe('equity', () => {
  it('counts turn outs exactly', () => {
    // 9 hearts, 3 aces and 3 kings of the 44 unseen cards
    const result = equity(cards('Ah Kh'), [cards('Qs Qd')], cards('2h 7h 9c 3d'));
    expect(result).toMatchObject({ exact: true, cases: 44, tie: 0 });
    expect(result.win).toBeCloseTo(15 / 44, 10);
  });
  it('settles the river and sees ties', () => {
    expect(equity(cards('As Ks'), [cards('Ad Kd'), cards('2c 3c')], cards('Ah Kh 7d 8s 9c'))).toMatchObject({ win: 0.5, tie: 0.5, lose: 0 });
  });
  it('simulates preflop close to the known figure for aces against kings', () => {
    const result = equity(cards('As Ah'), [cards('Kd Kc')], []);
    expect(result.exact).toBe(false);
    expect(result.win + result.tie / 2).toBeGreaterThan(0.805);
    expect(result.win + result.tie / 2).toBeLessThan(0.825);
  });
  it('never deals a card twice and drops combos that use a dead one', () => {
    expect(equity(cards('As Ah'), [cards('As Kd')], [])).toBeNull();
    expect(equity(cards('As Ah'), [cards('Kc Kd')], cards('2h 7h 9c 3d'), cards('Ks Kh')).win).toBe(1);
    expect(equity(cards('As'), [cards('Kc Kd')], [])).toBeNull();
  });
});

describe('next cards', () => {
  const hero = cards('Ah Kh');
  const villain = [cards('Qs Qd')];
  const flop = cards('2h 7h 9c');
  it('lists every unseen card on the flop and turn only', () => {
    expect(nextCards(hero, villain, flop)).toHaveLength(47);
    expect(nextCards(hero, villain, [...flop, '3d'], ['2c'])).toHaveLength(45);
    expect(nextCards(hero, villain, [])).toEqual([]);
    expect(nextCards(hero, villain, [...flop, '3d', '4s'])).toEqual([]);
    expect(nextCards(['Ah'], villain, flop)).toEqual([]);
  });
  it('averages out to the current equity', () => {
    // Every turn card the villain does not hold is equally likely.
    const turns = nextCards(hero, villain, flop, villain[0]);
    const average = turns.reduce((sum, card) => sum + share(equity(hero, villain, [...flop, card])), 0) / turns.length;
    expect(turns).toHaveLength(45);
    expect(average).toBeCloseTo(share(equity(hero, villain, flop)), 10);
  });
});
