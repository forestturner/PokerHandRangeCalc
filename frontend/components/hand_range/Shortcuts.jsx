import React, { useEffect, useRef, useState } from 'react';
import { SHORTCUTS, commandFor } from '../../util/commands.js';

const Shortcuts = ({ commands }) => {
  const [open, setOpen] = useState(false);
  const latest = useRef(commands);
  useEffect(() => { latest.current = commands; });

  useEffect(() => {
    const onKey = (e) => {
      // Never while typing, and never in place of the browser's own shortcuts.
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.target.matches?.('input, textarea, select')) return;
      if (e.key === '?') setOpen((was) => !was);
      else if (e.key === 'Escape') setOpen(false);
      else commandFor(latest.current(), e.key)?.[1]();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <button type="button" title="Keyboard shortcuts (?)" aria-label="Keyboard shortcuts" onClick={() => setOpen(true)}>?</button>
      {open && (
        <div className="overlay" onPointerDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="palette panel" role="dialog" aria-label="Keyboard shortcuts">
            <div className="panel-head">
              <h2>Shortcuts</h2>
              <button type="button" className="link-button" autoFocus onClick={() => setOpen(false)}>Close</button>
            </div>
            <dl>
              {SHORTCUTS.map(([, shown, , what]) => (
                <div key={shown}><dt><kbd>{shown}</kbd></dt><dd>{what}</dd></div>
              ))}
              <div><dt><kbd>⌘Z</kbd></dt><dd>Undo</dd></div>
              <div><dt><kbd>?</kbd></dt><dd>This list</dd></div>
            </dl>
          </div>
        </div>
      )}
    </>
  );
};

export default Shortcuts;
