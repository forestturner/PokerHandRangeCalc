// Your equity against each hand they could have, and how a range fares across many flops.
import { equity, share, score, toInt, random } from './equity.js';
import { classify, draws, handName, TOP_PAIR_OR_BETTER } from './hand_breakdown.js';

export const perHand = (hero, combos, board, dead = [], samples = 3000) => {
  if (hero.length !== 2) return [];
  const taken = new Set([...hero, ...board, ...dead]);
  const groups = new Map();
  for (const combo of combos) {
    if (combo.some((card) => taken.has(card))) continue;
    const hand = handName(combo);
    if (!groups.has(hand)) groups.set(hand, []);
    groups.get(hand).push(combo);
  }
  return [...groups].map(([hand, list]) => {
    const result = equity(hero, list, board, dead, samples);
    return { hand, count: list.reduce((sum, combo) => sum + (combo.weight ?? 1), 0), equity: share(result) };
  }).sort((a, b) => a.equity - b.equity);
};

// The range split by your equity, in ten equal bands, counted in combos.
export const bands = (rows) => {
  const counts = new Array(10).fill(0);
  rows.forEach((row) => { counts[Math.min(9, Math.floor(row.equity * 10))] += row.count; });
  return counts;
};

const DECK = [...'AKQJT98765432'].flatMap((rank) => [...'shdc'].map((suit) => rank + suit));
const STRONG = new Set(TOP_PAIR_OR_BETTER);

// "combos" is the whole range, whatever the board. The same seed gives the same flops each time.
export const exploreFlops = (hero, combos, dead = [], flops = 300) => {
  const used = new Set([...hero, ...dead]);
  const deck = DECK.filter((card) => !used.has(card));
  const next = random(7);
  const totals = { strong: 0, draw: 0, air: 0, rest: 0, ahead: 0 };
  let counted = 0;
  for (let n = 0; n < flops; n += 1) {
    const left = [...deck];
    const flop = [0, 1, 2].map(() => left.splice(Math.floor(next() * left.length), 1)[0]);
    const mine = hero.length === 2 ? score([...hero, ...flop].map(toInt)) : 0;
    const here = { strong: 0, draw: 0, air: 0, rest: 0 };
    let weight = 0;
    let beaten = 0;
    for (const combo of combos) {
      if (flop.includes(combo[0]) || flop.includes(combo[1]) || used.has(combo[0]) || used.has(combo[1])) continue;
      const w = combo.weight ?? 1;
      const made = classify(combo, flop);
      let kind = 'rest';
      if (STRONG.has(made)) kind = 'strong';
      else if (draws(combo, flop).length) kind = 'draw';
      else if (made === 'ace-high' || made === 'high-card' || made === 'board-pair') kind = 'air';
      here[kind] += w;
      weight += w;
      if (mine) {
        const theirs = score([...combo, ...flop].map(toInt));
        beaten += mine > theirs ? w : mine === theirs ? w / 2 : 0;
      }
    }
    if (!weight) continue;
    counted += 1;
    Object.keys(here).forEach((key) => { totals[key] += here[key] / weight; });
    if (mine && beaten / weight > 0.5) totals.ahead += 1;
  }
  if (!counted) return null;
  return { flops: counted, ...Object.fromEntries(Object.entries(totals).map(([key, value]) => [key, value / counted])) };
};
