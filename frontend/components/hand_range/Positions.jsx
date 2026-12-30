import React from 'react';
import { POSITIONS } from '../../util/positions.js';

// "current" is the set of hands selected now, so the matching seat can show as pressed.
const Positions = ({ current, onPick, label = 'Seat' }) => (
  <div className="quick-sets positions" role="group" aria-label="Ready-made ranges by seat">
    <span>{label}</span>
    {POSITIONS.map((seat) => (
      <button type="button" key={seat.name} title={`${seat.meaning}: about ${seat.percent}% of hands. A rough starting point.`}
        aria-pressed={seat.hands.length === current.size && seat.hands.every((hand) => current.has(hand))}
        onClick={() => onPick(seat.hands)}>
        {seat.name} <small>{seat.percent}%</small>
      </button>
    ))}
  </div>
);

export default Positions;
