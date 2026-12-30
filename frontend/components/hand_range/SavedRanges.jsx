import React, { useState } from 'react';
import { readRanges, writeRanges, addRange } from '../../util/saved_ranges.js';

// Even reaching for localStorage can throw when a browser blocks it.
const storage = () => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

// "extras" holds partial hands and left-out combos, when there are any.
const same = (entry, current, extras) => entry.range === current
  && JSON.stringify([entry.weights ?? {}, entry.dropped ?? []]) === JSON.stringify([extras.weights ?? {}, extras.dropped ?? []]);

const SavedRanges = ({ current, extras = {}, onLoad }) => {
  const [list, setList] = useState(() => readRanges(storage()));
  const [name, setName] = useState(null); // text of the name box, or null while it is closed
  const [removed, setRemoved] = useState(null); // the list before the last delete, for undo
  const [failed, setFailed] = useState(false);

  const keep = (next) => {
    setList(next);
    setFailed(!writeRanges(storage(), next));
  };
  const save = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    keep(addRange(list, name, current, extras));
    setName(null);
    setRemoved(null);
  };
  const remove = (entry) => {
    setRemoved({ name: entry.name, list });
    keep(list.filter((other) => other !== entry));
  };

  return (
    <div className="saved">
      <h3>Saved</h3>
      {list.map((entry) => (
        <span key={entry.name} className={same(entry, current, extras) ? 'saved-chip is-current' : 'saved-chip'}>
          <button type="button" aria-pressed={same(entry, current, extras)} onClick={() => onLoad(entry)}>{entry.name}</button>
          <button type="button" aria-label={`Delete ${entry.name}`} onClick={() => remove(entry)}>×</button>
        </span>
      ))}
      {name === null ? (
        <button type="button" className="link-button" disabled={!current} onClick={() => setName('')}>
          Save this range
        </button>
      ) : (
        <form onSubmit={save} onKeyDown={(e) => { if (e.key === 'Escape') setName(null); }}>
          <input autoFocus aria-label="Name for this range" placeholder="e.g. Button open" maxLength={30}
            value={name} onChange={(e) => setName(e.target.value)} />
          <button type="submit" disabled={!name.trim() || !current}>{list.some((entry) => entry.name === name.trim()) ? 'Replace' : 'Save'}</button>
          <button type="button" className="link-button" onClick={() => setName(null)}>Cancel</button>
        </form>
      )}
      {removed && (
        <span className="saved-note" role="status">
          Deleted {removed.name}.{' '}
          <button type="button" className="link-button" onClick={() => { keep(removed.list); setRemoved(null); }}>Undo</button>
        </span>
      )}
      {failed && <span className="saved-note" role="status">This browser is not letting the page save.</span>}
    </div>
  );
};

export default SavedRanges;
