import React, { useMemo } from 'react';
import { CardFace } from './CardPicker.jsx';
import { bestHands, rankAmongAll } from '../../util/board_read.js';
import { formatCount } from '../../util/weights.js';

const Nuts = ({ hero, board, dead, combos }) => {
  const best = useMemo(() => bestHands(board, dead, combos), [board, dead, combos]);
  const place = useMemo(() => rankAmongAll(hero, board, dead), [hero, board, dead]);
  return (
    <section className="panel nuts">
      <div className="panel-head"><h2>Best possible hands</h2></div>
      {!best.length ? <p className="results-hint">Needs a flop.</p> : (
        <>
          {place !== null && <p className="study-line">Right now you beat <b>{(place * 100).toFixed(0)}%</b> of every hand anyone could hold.</p>}
          <ol>
            {best.map((group) => (
              <li key={group.value}>
                <span className="nuts-cards">{group.example.map((card) => <CardFace key={card} card={card} />)}</span>
                <span>{group.label}<small>{group.hands.slice(0, 4).join(', ')}{group.hands.length > 4 ? ' …' : ''}</small></span>
                <b>{group.theirs ? `${formatCount(group.theirs)} of theirs` : '—'}</b>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
};

export default Nuts;
