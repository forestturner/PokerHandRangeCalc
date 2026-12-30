import React, { useCallback, useMemo, useState } from 'react';
import useDelayed from './useDelayed.js';
import Tween from './Tween.jsx';
import { POSITIONS } from '../../util/positions.js';
import { parseRange } from '../../util/summary.js';
import { combosOf } from '../../util/weights.js';
import { potShare } from '../../util/matchups.js';
import { readStored, writeStored } from '../../util/stored.js';

const KEY = 'pokerOpponents';
const ANY = 'any two cards';
const MOST = 2; // extra players, besides the one in the grid
const percent = (share) => `${(share * 100).toFixed(1)}%`;
const load = () => {
  const list = readStored(KEY, [ANY]);
  return Array.isArray(list) && list.every((text) => typeof text === 'string') ? list.slice(0, MOST) : [ANY];
};

// "combos" is the range in the grid: the first opponent.
const Opponents = ({ hero, combos, board, dead }) => {
  const [extra, setExtra] = useState(load);
  const keep = (next) => {
    setExtra(next);
    writeStored(KEY, next);
  };
  const set = (i, text) => keep(extra.map((other, j) => (j === i ? text : other)));

  const read = extra.map((text) => parseRange(text));
  const texts = JSON.stringify(extra);
  const work = useCallback(() => {
    const ranges = JSON.parse(texts).map((text) => parseRange(text).hands.flatMap(combosOf));
    return potShare(hero, [combos, ...ranges], board, dead);
  }, [texts, hero, combos, board, dead]);
  const result = useDelayed(work);
  const players = useMemo(() => extra.length + 2, [extra]);

  let hint = null;
  if (hero.length < 2) hint = 'Pick your two cards in the card picker to see your share.';
  else if (!combos.length) hint = 'Pick the first opponent’s range in the grid.';
  else if (read.some((range) => range.bad.length || !range.hands.length)) hint = 'One of the ranges below can’t be read yet.';
  else if (result === undefined) hint = 'Working it out…';
  else if (result === null) hint = 'These ranges can’t all be dealt at once. Widen one of them.';

  return (
    <section className="panel opponents" aria-live="polite">
      <div className="panel-head">
        <h2>More opponents</h2>
        {!hint && <strong className="equity-total"><Tween value={result.equity} format={percent} /></strong>}
      </div>
      {hint ? <p className="results-hint">{hint}</p> : (
        <p className="opponents-detail">
          Your share of the pot, {players} players. An even share would be {percent(1 / players)}.
          <span>Win alone {percent(result.win)} · Split {percent(result.tie)} · simulated, within about 0.5%</span>
        </p>
      )}
      <ol>
        <li><b>Opponent 1</b> the range in the grid</li>
        {extra.map((text, i) => (
          <li key={i}>
            <label htmlFor={`opponent-${i}`}>Opponent {i + 2}</label>
            <select aria-label={`Ready-made range for opponent ${i + 2}`} value="" onChange={(e) => set(i, e.target.value)}>
              <option value="" disabled>Choose…</option>
              <option value={ANY}>Any two cards</option>
              {POSITIONS.map((seat) => <option key={seat.name} value={seat.text}>{seat.name} ({seat.percent}%)</option>)}
            </select>
            <input id={`opponent-${i}`} value={text} spellCheck={false} autoComplete="off" autoCapitalize="off"
              placeholder="e.g. 88+, AQs+" onChange={(e) => set(i, e.target.value)} />
            <button type="button" className="link-button" onClick={() => keep(extra.filter((_, j) => j !== i))}>Remove</button>
            {read[i].bad.length > 0 && <p role="alert">Not understood: {read[i].bad.join(', ')}</p>}
          </li>
        ))}
      </ol>
      {extra.length < MOST && (
        <button type="button" className="toggle" onClick={() => keep([...extra, ANY])}>Add an opponent</button>
      )}
    </section>
  );
};

export default Opponents;
