import React, { useState } from 'react';
import { BETS, needed, advice, ratio, value, implied } from '../../util/odds.js';
import { readStored, writeStored } from '../../util/stored.js';

const percent = (share) => `${(share * 100).toFixed(1)}%`;
const WORDS = {
  call: 'Calling makes money on average',
  fold: 'Folding is better at this price',
  even: 'About break-even',
};

const amount = (text) => (Number(text) > 0 ? Number(text) : 0);
const round = (number) => Number(number.toFixed(number >= 100 ? 0 : 2));

const PotOdds = ({ equity }) => {
  const [size, setSize] = useState(() => readStored('pokerBet', 0.5));
  const [own, setOwn] = useState({ pot: '', call: '' }); // real amounts, if you type them
  const typed = amount(own.pot) > 0 && amount(own.call) > 0;
  const pot = typed ? amount(own.pot) : 1;
  const bet = typed ? amount(own.call) / amount(own.pot) : size;
  const pick = (next) => {
    writeStored('pokerBet', next);
    setSize(next);
    setOwn({ pot: '', call: '' });
  };
  const verdict = advice(equity, bet);
  const worth = value(equity, bet * pot, pot);
  return (
    <div className="pot-odds">
      <div className="quick-sets" role="group" aria-label="Their bet, compared with the pot">
        <span>They bet</span>
        {BETS.map(([share, name]) => (
          <button type="button" key={name} aria-pressed={!typed && size === share} onClick={() => pick(share)}>{name}</button>
        ))}
      </div>
      <div className="odds-own">
        <label>or pot <input type="number" min="0" inputMode="decimal" value={own.pot} onChange={(e) => setOwn({ ...own, pot: e.target.value })} /></label>
        <label>to call <input type="number" min="0" inputMode="decimal" value={own.call} onChange={(e) => setOwn({ ...own, call: e.target.value })} /></label>
        {typed && <small>the pot before their bet</small>}
      </div>
      <p className={`odds-verdict is-${verdict}`} role="status">
        <b>{WORDS[verdict]}.</b> You need {percent(needed(bet))} and have {percent(equity)}.
      </p>
      <p className="odds-more">
        Getting {Number(ratio(bet).toFixed(1))} to 1. A call is worth {worth >= 0 ? '+' : '−'}{round(Math.abs(worth))} {typed ? '' : 'pots '}on average.
        {verdict === 'fold' && Number.isFinite(implied(equity, bet * pot, pot)) && (
          <> It breaks even if you win {round(implied(equity, bet * pot, pot))} {typed ? '' : 'pots '}more later when you hit.</>
        )}
      </p>
      <p className="text-note">Counts this call only: no later betting, and it trusts the range you picked.</p>
    </div>
  );
};

export default PotOdds;
