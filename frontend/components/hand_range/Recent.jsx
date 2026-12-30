import React, { useEffect, useState } from 'react';
import { CardFace } from './CardPicker.jsx';
import { readStored, writeStored } from '../../util/stored.js';
import { addSpot, cleanSpots, describe, pinSpot, worthKeeping } from '../../util/memory.js';

export const SPOTS = 'pokerSpots';
const SETTLE = 4000; // a spot counts once you have stayed on it this long

// "spot" is the address-bar text now; "hands" is the grid's hands in order.
const Recent = ({ spot, hands, onLoad }) => {
  const [list, setList] = useState(() => cleanSpots(readStored(SPOTS, [])));

  useEffect(() => {
    if (!worthKeeping(spot)) return undefined;
    const timer = setTimeout(() => {
      const next = addSpot(cleanSpots(readStored(SPOTS, [])), spot);
      writeStored(SPOTS, next);
      setList(next);
    }, SETTLE);
    return () => clearTimeout(timer);
  }, [spot]);

  return (
    <section className="panel recent">
      <div className="panel-head">
        <h2>Recent spots</h2>
        <button type="button" className="link-button" disabled={!list.some((entry) => !entry.pinned)}
          onClick={() => { const kept = list.filter((entry) => entry.pinned); writeStored(SPOTS, kept); setList(kept); }}>
          Forget them
        </button>
      </div>
      {!list.length ? <p className="results-hint">Spots you stay on for a few seconds are listed here.</p> : (
        <ul>
          {list.map((entry) => {
            const { hero, board, combos } = describe(entry.spot, hands);
            return (
              <li key={entry.spot}>
                <button type="button" aria-current={entry.spot === spot ? 'true' : undefined} onClick={() => onLoad(entry.spot)}>
                  <b>{hero.length ? hero.map((card) => <CardFace key={card} card={card} />) : 'No cards'}</b>
                  <span>{board.length ? board.map((card) => <CardFace key={card} card={card} />) : 'no board'}</span>
                  <small>{combos} combos</small>
                </button>
                <button type="button" className="keep" aria-pressed={Boolean(entry.pinned)} aria-label="Keep this spot" title="Keep this spot"
                  onClick={() => { const next = pinSpot(list, entry.spot); writeStored(SPOTS, next); setList(next); }}>
                  {entry.pinned ? '★' : '☆'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default Recent;
