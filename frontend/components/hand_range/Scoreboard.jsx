import React, { useEffect, useState } from 'react';
import { readStored } from '../../util/stored.js';
import { scoreRows, SCORE_KEYS } from '../../util/scoreboard.js';

const Scoreboard = () => {
  const [rows, setRows] = useState(() => scoreRows(readStored));
  const [sure, setSure] = useState(false);
  useEffect(() => {
    const refresh = () => setRows(scoreRows(readStored));
    window.addEventListener('pokerstored', refresh);
    return () => window.removeEventListener('pokerstored', refresh);
  }, []);
  const reset = () => {
    if (!sure) return setSure(true);
    try {
      SCORE_KEYS.forEach((key) => window.localStorage.removeItem(key));
      window.location.reload(); // so every game starts again from nothing
    } catch {
      setSure(false);
    }
  };
  return (
    <section className="panel scoreboard">
      <div className="panel-head"><h2>Your scores</h2></div>
      {!rows.length ? <p className="results-hint">Play a game and it shows up here.</p> : (
        <>
          <dl>
            {rows.map(([name, record]) => <div key={name}><dt>{name}</dt><dd>{record}</dd></div>)}
          </dl>
          <button type="button" className="toggle" onClick={reset} onBlur={() => setSure(false)}>
            {sure ? 'Yes, erase every score' : 'Reset scores'}
          </button>
        </>
      )}
    </section>
  );
};

export default Scoreboard;
