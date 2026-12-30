import React from 'react';
import { CardFace } from './CardPicker.jsx';
import Tween from './Tween.jsx';
import PotOdds from './PotOdds.jsx';
import { verdictWords } from '../../util/board_read.js';

const percent = (share) => `${(share * 100).toFixed(1)}%`;

const Extremes = ({ title, entries }) => (
  <p className="equity-extremes">
    <span>{title}</span>
    {entries.map(([card, value]) => (
      <b key={card}><CardFace card={card} /> {Math.round(value * 100)}%</b>
    ))}
  </p>
);

const Equity = ({ hero, combos, result, next, showNext, onShowNext, street, odds, verdict }) => {
  if (!hero.length) return null;

  let hint = null;
  if (hero.length < 2) hint = 'Pick your second card to see your equity.';
  else if (!combos.length) hint = 'Select an opponent range to compare your hand with.';
  else if (!result) hint = 'Working it out…';

  const ranked = Object.entries(next || {}).sort((a, b) => b[1] - a[1]);

  return (
    <section className="panel equity" aria-live="polite">
      <div className="panel-head">
        <h2>Your equity</h2>
        {!hint && <strong className="equity-total"><Tween value={result.win + result.tie / 2} format={percent} /></strong>}
      </div>
      {hint ? <p className="results-hint">{hint}</p> : (
        <>
          <div className="equity-bar" aria-hidden="true">
            <span className="equity-win" style={{ width: percent(result.win) }} />
            <span className="equity-tie" style={{ width: percent(result.tie) }} />
          </div>
          <p className="equity-detail">
            Win {percent(result.win)} · Tie {percent(result.tie)} · Lose {percent(result.lose)}
            <span>{result.exact ? 'exact' : 'simulated, within about 0.3%'}</span>
          </p>
          {verdict && <p className="verdict">{verdictWords(result.win + result.tie / 2)}</p>}
          {odds && <PotOdds equity={result.win + result.tie / 2} />}
          {onShowNext && (
            <button type="button" className="toggle" aria-pressed={showNext} onClick={() => onShowNext(!showNext)}>
              {showNext ? 'Hide' : 'Show'} best and worst {street} cards
            </button>
          )}
          {showNext && ranked.length > 0 && (
            <>
              <Extremes title="Best" entries={ranked.slice(0, 5)} />
              <Extremes title="Worst" entries={ranked.slice(-5).reverse()} />
              <p className="heat-key">
                Cards above show your equity if they come next:
                <i className="heat-up" /> better than now <i className="heat-same" /> same <i className="heat-down" /> worse
              </p>
            </>
          )}
        </>
      )}
    </section>
  );
};

export default Equity;
