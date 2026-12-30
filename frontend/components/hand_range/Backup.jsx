import React, { useState } from 'react';
import { backup, readBackup } from '../../util/memory.js';

// Saved ranges, notes, scores and options live in this browser only; this moves them elsewhere.
const Backup = () => {
  const [made, setMade] = useState('');
  const [pasted, setPasted] = useState('');
  const [sure, setSure] = useState(false);
  const [message, setMessage] = useState('');
  const entries = readBackup(pasted);

  const make = () => {
    try {
      setMade(backup(window.localStorage));
      setMessage('');
    } catch {
      setMessage('This browser is not letting the page read what it saved.');
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(made);
      setMessage('Copied');
    } catch {
      setMessage('Select the text and copy it');
    }
  };
  const restore = () => {
    if (!sure) return setSure(true);
    try {
      entries.forEach(([key, value]) => window.localStorage.setItem(key, value));
      window.location.reload();
    } catch {
      setMessage('This browser is not letting the page save.');
    }
  };

  return (
    <section className="panel backup">
      <div className="panel-head"><h2>Backup</h2></div>
      <p className="study-line">Saved ranges, notes, scores and options, as text you can keep or move to your phone.</p>
      <button type="button" className="toggle" onClick={make}>Make a backup</button>
      {made && (
        <>
          <textarea aria-label="Your backup" rows="3" readOnly value={made} onFocus={(e) => e.target.select()} />
          <button type="button" className="toggle" onClick={copy}>Copy it</button>{' '}
          <a href={`data:application/json;charset=utf-8,${encodeURIComponent(made)}`} download="poker-backup.json">Download</a>
        </>
      )}
      <textarea aria-label="Paste a backup to restore" rows="2" placeholder="Paste a backup here to restore it" value={pasted}
        onChange={(e) => { setPasted(e.target.value); setSure(false); }} />
      {pasted && !entries && <p className="type-problem">That is not a backup from this page.</p>}
      {entries && (
        <button type="button" className="toggle" onClick={restore}>
          {sure ? 'Yes, replace what is here now' : `Restore ${entries.length} saved ${entries.length === 1 ? 'item' : 'items'}`}
        </button>
      )}
      <p role="status" className="text-note">{message}</p>
    </section>
  );
};

export default Backup;
