import React from 'react';
import { randomFlop } from '../../util/cards.js';

const DECK = [...'AKQJT98765432'].flatMap((rank) => [...'shdc'].map((suit) => rank + suit));
const any = (used, count) => {
  const left = DECK.filter((card) => !used.includes(card));
  return Array.from({ length: count }, () => left.splice(Math.floor(Math.random() * left.length), 1)[0]);
};

const CardTools = ({ hero, board, dead, onChange }) => {
  const used = [...hero, ...board, ...dead];
  const street = board.length < 3 ? 'flop' : board.length === 3 ? 'turn' : board.length === 4 ? 'river' : null;
  const deal = () => onChange(board.length < 3 ? randomFlop([...hero, ...dead]) : [...board, ...any(used, 1)], dead, hero);
  const spot = () => {
    const [a, b, ...flop] = any(dead, 5);
    onChange(flop, dead, [a, b]);
  };
  return (
    <div className="quick-sets card-tools" role="group" aria-label="Deal and take back cards">
      <button type="button" disabled={!street} onClick={deal}>Deal the {street || 'river'}</button>
      <button type="button" disabled={!board.length} onClick={() => onChange(board.slice(0, -1), dead, hero)}>Take back one</button>
      <button type="button" onClick={() => onChange(board, dead, any([...board, ...dead], 2))}>Random hand</button>
      <button type="button" onClick={spot}>Random spot</button>
      <button type="button" disabled={!board.length} onClick={() => onChange([], dead, hero)}>Clear board</button>
      <button type="button" disabled={!hero.length} onClick={() => onChange(board, dead, [])}>Clear my hand</button>
    </div>
  );
};

export default CardTools;
