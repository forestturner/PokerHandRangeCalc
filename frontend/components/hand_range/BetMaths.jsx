import React, { useState } from 'react';
import { BETS } from '../../util/odds.js';
import { betMaths, sprMeaning } from '../../util/board_read.js';

const percent = (share) => `${Math.round(share * 100)}%`;

const BetMaths = () => {
  const [size, setSize] = useState(0.5);
  const [stack, setStack] = useState('');
  const [pot, setPot] = useState('');
  const { folds, defend, bluffs } = betMaths(size);
  const spr = sprMeaning(Number(stack), Number(pot));
  return (
    <section className="panel maths">
      <div className="panel-head"><h2>Betting maths</h2></div>
      <div className="quick-sets" role="group" aria-label="Bet size">
        <span>If you bet</span>
        {BETS.map(([value, name]) => (
          <button type="button" key={name} aria-pressed={size === value} onClick={() => setSize(value)}>{name}</button>
        ))}
      </div>
      <dl>
        <div><dt>A bluff pays if they fold more than</dt><dd>{percent(folds)}</dd></div>
        <div><dt>So they should continue at least</dt><dd>{percent(defend)}</dd></div>
        <div><dt>On the river, bluffs can be this much of your bets</dt><dd>{percent(bluffs)}</dd></div>
      </dl>
      <p className="spr">
        <label>Stack <input inputMode="decimal" value={stack} onChange={(e) => setStack(e.target.value)} /></label>
        <label>Pot <input inputMode="decimal" value={pot} onChange={(e) => setPot(e.target.value)} /></label>
        {spr && <b>{spr.ratio.toFixed(1)} to 1</b>}
      </p>
      <p className="text-note">{spr ? spr.text : 'Put in the stack behind and the pot to see how deep you are.'}</p>
    </section>
  );
};

export default BetMaths;
