import React, { useState } from 'react';
import { readStored, writeStored } from '../../util/stored.js';
import { setNote, describe } from '../../util/memory.js';
import { CardFace } from './CardPicker.jsx';

const KEY = 'pokerNotes';

// A note belongs to its spot: the same range and cards bring it back.
const Notes = ({ spot, hands, onLoad }) => {
  const [notes, setNotes] = useState(() => readStored(KEY, {}));
  const empty = spot === '#/';
  const count = Object.keys(notes).length;
  const [copied, setCopied] = useState('');
  const faces = (cards) => cards.map((card) => <CardFace key={card} card={card} />);
  const copyAll = async () => {
    const text = Object.entries(notes).map(([at, note]) => `${note}\n${window.location.href.split('#')[0]}${at}`).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied('Copied');
    } catch {
      setCopied('This browser would not copy them.');
    }
  };
  const change = (text) => {
    const next = setNote(notes, spot, text);
    writeStored(KEY, next);
    setNotes(next);
  };

  return (
    <section className="panel notes">
      <div className="panel-head">
        <h2>Notes</h2>
        {count > 0 && <small>{count} saved</small>}
      </div>
      <textarea aria-label="Note for this spot" rows="3" maxLength={2000} disabled={empty} value={notes[spot] || ''}
        placeholder={empty ? 'Pick a range or cards first' : 'What did you learn about this spot?'}
        onChange={(e) => change(e.target.value)} />
      {count > 0 && (
        <details>
          <summary>All notes ({count})</summary>
          <ul>
            {Object.entries(notes).reverse().map(([at, note]) => {
              const { hero, board } = describe(at, hands);
              return (
                <li key={at}>
                  <button type="button" onClick={() => onLoad(at)}>
                    <b>{hero.length ? faces(hero) : 'No cards'}</b> <span>{faces(board)}</span> {note.slice(0, 80)}
                  </button>
                </li>
              );
            })}
          </ul>
          <button type="button" className="link-button" onClick={copyAll}>Copy all notes</button> <span role="status">{copied}</span>
        </details>
      )}
    </section>
  );
};

export default Notes;
