import React, { useCallback } from 'react';
import useDelayed from './useDelayed.js';
import { CardFace } from './CardPicker.jsx';
import { scareCards } from '../../util/board_read.js';

const percent = (share) => `${(share * 100).toFixed(0)}%`;

const ScareCards = ({ combos, board, dead, hero }) => {
  const work = useCallback(() => scareCards(combos, board, [...dead, ...hero]), [combos, board, dead, hero]);
  const data = useDelayed(work);
  const row = (title, list) => (
    <p className="equity-extremes">
      <span>{title}</span>
      {!list.length && <b>no card does much</b>}
      {list.map(({ card, share }) => <b key={card}><CardFace card={card} /> {percent(share)}</b>)}
    </p>
  );
  return (
    <section className="panel scare" aria-live="polite">
      <div className="panel-head"><h2>Cards that change things</h2></div>
      {data === undefined ? <p className="results-hint">Working it out…</p> : !data ? <p className="results-hint">Needs a range and a flop or turn.</p> : (
        <>
          <p className="study-line">Now <b>{percent(data.now)}</b> of their range is top pair or better. After each card:</p>
          {row('Helps them', data.up)}
          {row('Hurts them', data.down)}
        </>
      )}
    </section>
  );
};

export default ScareCards;
