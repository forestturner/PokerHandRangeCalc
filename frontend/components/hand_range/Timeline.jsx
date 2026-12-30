import React from 'react';
import { CardFace } from './CardPicker.jsx';
import { describe, worthKeeping } from '../../util/memory.js';

const SHOWN = 8;

// The same steps Undo goes through, listed, newest first.
const Timeline = ({ history, hands, onLoad }) => {
  const steps = [...history.past, history.present]
    .filter((spot) => typeof spot === 'string' && worthKeeping(spot))
    .reverse()
    .slice(0, SHOWN);
  return (
    <section className="panel recent">
      <div className="panel-head"><h2>Earlier steps</h2></div>
      {!steps.length ? <p className="results-hint">What you change shows up here.</p> : (
        <ul>
          {steps.map((spot, i) => {
            const { hero, board, combos } = describe(spot, hands);
            return (
              <li key={`${i}-${spot}`}>
                <button type="button" aria-current={i === 0 && spot === history.present ? 'step' : undefined} onClick={() => onLoad(spot)}>
                  <b>{hero.length ? hero.map((card) => <CardFace key={card} card={card} />) : 'No cards'}</b>
                  <span>{board.length ? board.map((card) => <CardFace key={card} card={card} />) : 'no board'}</span>
                  <small>{combos} combos</small>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default Timeline;
