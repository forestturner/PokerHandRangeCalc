import React, { useCallback } from 'react';
import useDelayed from './useDelayed.js';
import { POSITIONS } from '../../util/positions.js';
import { combosOf } from '../../util/weights.js';
import { equity, share } from '../../util/equity.js';

const RANGES = [...POSITIONS.map((seat) => [`${seat.name} range`, seat.hands, seat.percent])];

// Your hand against each seat's range, so you can see how much the opponent matters.
const Versus = ({ hero, board, dead }) => {
  const work = useCallback(() => (hero.length === 2 ? RANGES.map(([name, hands, size]) => {
    const result = equity(hero, hands.flatMap(combosOf), board, dead, 20000);
    return { name, size, equity: result ? share(result) : null };
  }) : null), [hero, board, dead]);
  const rows = useDelayed(work);

  return (
    <section className="panel vs-seats" aria-live="polite">
      <div className="panel-head"><h2>Against each seat</h2></div>
      {hero.length < 2 ? <p className="results-hint">Needs your two cards.</p> : !rows ? <p className="results-hint">Working it out…</p> : (
        <ul className="seat-equity">
          {rows.map((row) => (
            <li key={row.name}>
              <span>{row.name} <small>{row.size}%</small></span>
              <span className="result-track"><span className="result-bar" style={{ width: `${(row.equity ?? 0) * 100}%` }} /></span>
              <b>{row.equity === null ? '—' : `${(row.equity * 100).toFixed(1)}%`}</b>
            </li>
          ))}
        </ul>
      )}
      <p className="text-note">Rough seat ranges, simulated.</p>
    </section>
  );
};

export default Versus;
