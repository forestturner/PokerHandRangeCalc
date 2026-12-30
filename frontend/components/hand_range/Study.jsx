import React, { useMemo } from 'react';
import { CardFace } from './CardPicker.jsx';
import { BUCKETS, buckets, texture, standing, blockers } from '../../util/study.js';
import { formatCount } from '../../util/weights.js';

const percent = (part, whole) => `${(whole ? (part / whole) * 100 : 0).toFixed(1)}%`;

const Texture = ({ board }) => (
  <div className="study-part">
    <h3>Board texture</h3>
    {board.length < 3 ? <p className="results-hint">Add a flop to see what kind of board it is.</p> : (
      <p className="tags">{texture(board).map((tag) => <span key={tag}>{tag}</span>)}</p>
    )}
  </div>
);

const Buckets = ({ combos, board }) => {
  const data = useMemo(() => (board.length >= 3 && board.length <= 5 ? buckets(combos, board) : null), [combos, board]);
  return (
    <div className="study-part">
      <h3>Strength of their range</h3>
      {!data || !data.total ? <p className="results-hint">Needs a range and a flop.</p> : (
        <>
          <div className="bucket-bar" aria-hidden="true">
            {BUCKETS.filter(([key]) => data.counts[key]).map(([key]) => (
              <i key={key} className={`bucket-${key}`} style={{ flexGrow: data.counts[key] }} />
            ))}
          </div>
          <ul className="bucket-list">
            {BUCKETS.map(([key, name]) => (
              <li key={key}><i className={`bucket-${key}`} />{name}<b>{percent(data.counts[key], data.total)}</b></li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

const Standing = ({ hero, combos, board }) => {
  const data = useMemo(() => standing(hero, combos, board), [hero, combos, board]);
  return (
    <div className="study-part">
      <h3>Who is ahead right now</h3>
      {!data ? <p className="results-hint">Needs your two cards, a range and a flop.</p> : (
        <>
          <p className="study-line">
            You beat <b>{percent(data.ahead, data.total)}</b>, tie {percent(data.tied, data.total)} and
            lose to <b>{percent(data.behind, data.total)}</b> of their combos.
          </p>
          {data.hands.length > 0 && (
            <p className="tags">
              {data.hands.slice(0, 12).map(([hand, count]) => <span key={hand}>{hand} <small>×{formatCount(count)}</small></span>)}
              {data.hands.length > 12 && <span>+{data.hands.length - 12} more</span>}
            </p>
          )}
        </>
      )}
    </div>
  );
};

const Blockers = ({ hero, combos, board }) => {
  const data = useMemo(() => blockers(hero, combos, board), [hero, combos, board]);
  return (
    <div className="study-part">
      <h3>What your cards block</h3>
      {!data ? <p className="results-hint">Needs your cards and a range.</p> : (
        <>
          <p className="study-line">
            Holding {hero.map((card) => <CardFace key={card} card={card} />)} takes <b>{formatCount(data.removed)}</b> of{' '}
            {formatCount(data.total)} combos out of their range.
          </p>
          {data.rows.length > 0 && (
            <ul className="blocked-list">
              {data.rows.map((row) => (
                <li key={row.key}>{row.label}<b>{formatCount(row.before)} → {formatCount(row.after)}</b></li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
};

// "combos" leaves out those your cards make impossible; "every" keeps them, to count blockers.
const Study = ({ options, hero, combos, every, board }) => (
  <section className="panel study">
    <div className="panel-head"><h2>Study</h2></div>
    {options.texture && <Texture board={board} />}
    {options.buckets && <Buckets combos={combos} board={board} />}
    {options.ahead && <Standing hero={hero} combos={combos} board={board} />}
    {options.blockers && <Blockers hero={hero} combos={every} board={board} />}
  </section>
);

export default Study;
