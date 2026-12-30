import React, { useState } from 'react';
import { exploreFlops } from '../../util/spread.js';

const percent = (share) => `${(share * 100).toFixed(1)}%`;
const ROWS = [['strong', 'Top pair or better'], ['draw', 'Draw, less than top pair'], ['rest', 'A weaker pair'], ['air', 'Nothing']];

// "every" is the whole range, whatever the board. Runs when asked, as it takes a moment.
const FlopExplorer = ({ hero, every, dead }) => {
  const [run, setRun] = useState(null); // the result, with the spot it was made from
  const stale = run && (run.every !== every || run.hero !== hero || run.dead !== dead);
  const go = () => setRun({ every, hero, dead, result: exploreFlops(hero, every, dead) });
  const result = run && !stale ? run.result : null;

  return (
    <section className="panel flops" aria-live="polite">
      <div className="panel-head"><h2>Flop explorer</h2></div>
      <p className="study-line">How their range does across 300 random flops.</p>
      <button type="button" className="toggle" disabled={!every.length} onClick={go}>{stale ? 'Run again' : 'Run'}</button>
      {result && (
        <>
          <ul className="bucket-list">
            {ROWS.map(([key, name]) => (
              <li key={key}>{name}<b>{percent(result[key])}</b></li>
            ))}
          </ul>
          {hero.length === 2 && <p className="study-line">You are ahead of most of their range on <b>{percent(result.ahead)}</b> of flops.</p>}
          <p className="text-note">Averages over {result.flops} flops; the numbers are approximate.</p>
        </>
      )}
    </section>
  );
};

export default FlopExplorer;
