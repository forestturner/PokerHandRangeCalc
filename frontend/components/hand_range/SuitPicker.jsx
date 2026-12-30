import React from 'react';
import { CardFace } from './CardPicker.jsx';
import { combosOf, comboKey } from '../../util/weights.js';
import { cardName } from '../../util/cards.js';

// One button per combo of the hand. "taken" are the cards already on the table.
const SuitPicker = ({ hand, dropped, taken, onToggle }) => {
  if (!hand) return <p className="suit-picker">Click a hand in the grid to choose which of its suits are in.</p>;
  const combos = combosOf(hand);
  return (
    <div className="suit-picker" role="group" aria-label={`Suit combos of ${hand}`}>
      <b>{hand}</b>
      {combos.map((combo) => {
        const key = comboKey(combo);
        const used = combo.some((card) => taken.includes(card));
        return (
          <button type="button" key={key} aria-label={`${cardName(combo[0])} and ${cardName(combo[1])}`} aria-pressed={!dropped.includes(key)} className={used ? 'is-taken' : undefined}
            title={used ? 'One of these cards is already on the table' : undefined}
            onClick={() => onToggle(hand, key)}>
            <CardFace card={combo[0]} /><CardFace card={combo[1]} />
          </button>
        );
      })}
    </div>
  );
};

export default SuitPicker;
