import React, { useState } from 'react';
import { BETS, needed, advice } from '../../util/odds.js';

const percent = (share) => `${(share * 100).toFixed(1)}%`;
const WORDS = {
  call: 'Calling makes money on average',
  fold: 'Folding is better at this price',
  even: 'About break-even',
};

const PotOdds = ({ equity }) => {
  const [bet, setBet] = useState(0.5);
  const verdict = advice(equity, bet);
  return (
    <div className="pot-odds">
      <div className="quick-sets" role="group" aria-label="Their bet, compared with the pot">
        <span>They bet</span>
        {BETS.map(([size, name]) => (
          <button type="button" key={name} aria-pressed={bet === size} onClick={() => setBet(size)}>{name}</button>
        ))}
      </div>
      <p className={`odds-verdict is-${verdict}`} role="status">
        <b>{WORDS[verdict]}.</b> You need {percent(needed(bet))} and have {percent(equity)}.
      </p>
      <p className="text-note">Counts this call only: no later betting, and it trusts the range you picked.</p>
    </div>
  );
};

export default PotOdds;
