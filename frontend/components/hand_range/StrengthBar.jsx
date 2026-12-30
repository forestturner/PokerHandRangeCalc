import React from 'react';
import { strengths } from '../../util/board_read.js';

// One bar for the whole range. A part, when clicked, lights its hands up on the grid.
const StrengthBar = ({ made, total, chosen, onChoose }) => {
  const parts = strengths(made, total);
  const on = (keys) => chosen?.length === keys.length && keys.every((key) => chosen.includes(key));
  return (
    <section className="panel strength">
      <div className="panel-head"><h2>How strong the range is</h2></div>
      {!made.length || !total ? <p className="results-hint">Needs a range and a flop.</p> : (
        <>
          <div className="strength-bar" aria-hidden="true">
            {parts.map((part) => <span key={part.key} className={`is-${part.key}`} style={{ flexGrow: part.count }} />)}
          </div>
          <ul>
            {parts.map((part) => (
              <li key={part.key}>
                <button type="button" aria-pressed={on(part.keys)} disabled={!part.count} onClick={() => onChoose(on(part.keys) ? null : part.keys)}>
                  <i className={`is-${part.key}`} />{part.label}<b>{(part.share * 100).toFixed(1)}%</b>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
};

export default StrengthBar;
