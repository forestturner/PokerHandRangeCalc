import React, { useCallback } from 'react';
import useDelayed from './useDelayed.js';
import { equity, share } from '../../util/equity.js';

const STREETS = [['Before the flop', 0], ['Flop', 3], ['Turn', 4], ['River', 5]];

const Streets = ({ hero, combos, board, dead }) => {
  const work = useCallback(() => {
    if (hero.length !== 2 || !combos.length) return null;
    return STREETS.filter(([, size]) => size <= board.length).map(([name, size]) => {
      const result = equity(hero, combos, board.slice(0, size), dead, 20000);
      return { name, equity: result ? share(result) : null };
    });
  }, [hero, combos, board, dead]);
  const rows = useDelayed(work);

  return (
    <section className="panel streets" aria-live="polite">
      <div className="panel-head"><h2>Street by street</h2></div>
      {hero.length < 2 || !combos.length ? <p className="results-hint">Needs your cards and a range.</p>
        : !rows ? <p className="results-hint">Working it out…</p> : (
          <ul className="seat-equity">
            {rows.map((row, i) => {
              const before = i ? rows[i - 1].equity : null;
              const move = before === null || row.equity === null ? null : Math.round((row.equity - before) * 100);
              return (
                <li key={row.name}>
                  <span>{row.name} {move !== null && <small className={move < 0 ? 'down' : 'up'}>{move > 0 ? '+' : ''}{move}</small>}</span>
                  <span className="result-track"><span className="result-bar" style={{ width: `${(row.equity ?? 0) * 100}%` }} /></span>
                  <b>{row.equity === null ? '—' : `${(row.equity * 100).toFixed(1)}%`}</b>
                </li>
              );
            })}
          </ul>
        )}
      <p className="text-note">Against the range as it is now, on the board as it was.</p>
    </section>
  );
};

export default Streets;
