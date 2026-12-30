import { describe, it, expect } from 'vitest';
import { parseCards, addCards, randomFlop, cardName, handWords } from '../frontend/util/cards';

const empty = { hero: [], board: [], dead: [] };

describe('typed cards', () => {
  it('reads the usual ways of writing them', () => {
    expect(parseCards('Ah 7d tc').cards).toEqual(['Ah', '7d', 'Tc']);
    expect(parseCards('ah7dTC, 10♥  K♣').cards).toEqual(['Ah', '7d', 'Tc', 'Th', 'Kc']);
    expect(parseCards('  ')).toEqual({ cards: [], bad: [] });
  });
  it('reports what is not a card, without guessing at part of a word', () => {
    expect(parseCards('Ah xx 7d K Ahx')).toEqual({ cards: ['Ah', '7d'], bad: ['xx', 'K', 'Ahx'] });
  });
  it('fills your hand, then the board, and skips used or surplus cards', () => {
    const { groups, skipped } = addCards(empty, 'hero', ['As', 'Ks', 'Ah', '7d', 'Tc', 'As']);
    expect(groups).toEqual({ hero: ['As', 'Ks'], board: ['Ah', '7d', 'Tc'], dead: [] });
    expect(skipped).toEqual(['As']);
    expect(addCards(groups, 'board', ['2c', '3c', '4c']).skipped).toEqual(['4c']);
  });
});

describe('random flop', () => {
  it('deals three different cards that are not in use', () => {
    for (let i = 0; i < 200; i++) {
      const flop = randomFlop(['As', 'Ks']);
      expect(new Set(flop).size).toBe(3);
      expect(flop).not.toContain('As');
      expect(flop).not.toContain('Ks');
      expect(parseCards(flop.join(' ')).cards).toEqual(flop);
    }
    expect(randomFlop([], () => 0)).toEqual(['As', 'Ah', 'Ad']);
  });
});

describe('cards in words', () => {
  it('names a card and a kind of hand', () => {
    expect(cardName('Th')).toBe('10 of hearts');
    expect(handWords('AKs')).toBe('AK suited');
    expect(handWords('AKo')).toBe('AK offsuit');
    expect(handWords('TT')).toBe('pair of 10s');
  });
});
