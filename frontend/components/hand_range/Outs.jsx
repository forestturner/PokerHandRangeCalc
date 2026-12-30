import React, { useMemo } from 'react';
import { CardFace } from './CardPicker.jsx';
import { outs, madeNow } from '../../util/outs.js';

const percent = (share) => `${(share * 100).toFixed(1)}%`;

const Outs = ({ hero, board, dead, combos }) => {
  const made = madeNow(hero, board);
  const data = useMemo(() => outs(hero, board, dead, combos), [hero, board, dead, combos]);
  return (
    <section className="panel outs">
      <div className="panel-head"><h2>Your hand</h2>{made && <strong>{made}</strong>}</div>
      {!made && <p className="results-hint">Needs your two cards and a flop.</p>}
      {made && !data && <p className="results-hint">No more cards to come.</p>}
      {data && (
        <>
          <p className="study-line">
            <b>{data.total}</b> {data.total === 1 ? 'card improves' : 'cards improve'} you.{' '}
            {data.total > 0 && <>Next card {percent(data.next)}{data.river !== null && <>, by the river about {percent(data.river)}</>}.</>}
          </p>
          {data.total > 0 && (
            <p className="text-note">At the table: outs × 2 is about {data.total * 2}% for one card{data.river !== null && <>, × 4 about {Math.min(100, data.total * 4)}% for two</>}.</p>
          )}
          {data.groups.map((group) => (
            <p className="outs-group" key={group.label}>
              <span>{group.label} <small>({group.cards.length})</small></span>
              {group.cards.map((card) => <CardFace key={card} card={card} />)}
            </p>
          ))}
          {data.winning !== null && data.total > 0 && (
            <p className="text-note">{data.winning} of them would put you ahead of more than half their range.</p>
          )}
        </>
      )}
    </section>
  );
};

export default Outs;
