import React, { useCallback, useMemo } from 'react';
import useDelayed from './useDelayed.js';
import { perHand, bands } from '../../util/spread.js';
import { formatCount } from '../../util/weights.js';

const percent = (share) => `${Math.round(share * 100)}%`;

const Side = ({ title, rows }) => (
  <div>
    <h4>{title}</h4>
    <ul className="matchup-list">
      {rows.map((row) => <li key={row.hand}><span>{row.hand}</span><b>{percent(row.equity)}</b></li>)}
    </ul>
  </div>
);

const Matchups = ({ hero, combos, board, dead }) => {
  const work = useCallback(() => perHand(hero, combos, board, dead), [hero, combos, board, dead]);
  const rows = useDelayed(work);
  const counts = useMemo(() => (rows?.length ? bands(rows) : null), [rows]);
  const top = counts ? Math.max(...counts) : 0;
  const total = counts ? counts.reduce((sum, count) => sum + count, 0) : 0;

  let hint = null;
  if (hero.length < 2) hint = 'Needs your two cards.';
  else if (!combos.length) hint = 'Pick their range in the grid.';
  else if (rows === undefined) hint = 'Working it out…';
  else if (!rows.length) hint = 'Every hand in the range uses a card you hold.';

  return (
    <section className="panel matchups" aria-live="polite">
      <div className="panel-head"><h2>Against each hand</h2></div>
      {hint ? <p className="results-hint">{hint}</p> : (
        <>
          <h3>Their combos by your equity</h3>
          <div className="spread" role="img"
            aria-label={counts.map((count, i) => `${i * 10} to ${i * 10 + 10}%: ${formatCount(count)} combos`).join(', ')}>
            {counts.map((count, i) => (
              <span key={i} title={`You have ${i * 10}–${i * 10 + 10}% against ${formatCount(count)} of ${formatCount(total)} combos`}>
                <i style={{ height: `${top ? (count / top) * 100 : 0}%` }} />
              </span>
            ))}
          </div>
          <p className="spread-axis" aria-hidden="true"><span>You are behind</span><span>50%</span><span>You are ahead</span></p>
          <div className="matchup-sides">
            <Side title="Worst for you" rows={rows.slice(0, 6)} />
            <Side title="Best for you" rows={rows.slice(-6).reverse()} />
          </div>
          <p className="text-note">{rows.length} hands, each simulated or counted on its own.</p>
        </>
      )}
    </section>
  );
};

export default Matchups;
