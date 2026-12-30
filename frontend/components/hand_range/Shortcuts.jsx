import React, { useEffect, useRef, useState } from 'react';
import { SHORTCUTS, commandFor } from '../../util/commands.js';
import useDialog from './useDialog.js';

const Shortcuts = ({ commands }) => {
  const [open, setOpen] = useState(false);
  const latest = useRef(commands);
  const dialog = useDialog(open);
  useEffect(() => { latest.current = commands; });

  useEffect(() => {
    const onKey = (e) => {
      // Never while typing, and never in place of the browser's own shortcuts.
      // A slider or tick box is not typing, so keys still work after using one.
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.target.matches?.('input:not([type="range"], [type="checkbox"]), textarea, select')) return;
      if (e.key === '?') setOpen((was) => !was);
      else if (e.key === 'Escape') setOpen(false);
      // nothing happens behind an open box
      else if (!document.querySelector('.overlay')) commandFor(latest.current(), e.key)?.[1]();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <button type="button" title="Keyboard shortcuts (?)" aria-label="Keyboard shortcuts" onClick={() => setOpen(true)}>?</button>
      {open && (
        <div className="overlay" onPointerDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="palette panel" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" ref={dialog}>
            <div className="panel-head">
              <h2>Shortcuts</h2>
              <button type="button" className="link-button" autoFocus onClick={() => setOpen(false)}>Close</button>
            </div>
            <dl>
              {SHORTCUTS.map(([, shown, , what]) => (
                <div key={shown}><dt><kbd>{shown}</kbd></dt><dd>{what}</dd></div>
              ))}
              <div><dt><kbd>⌘Z</kbd></dt><dd>Undo</dd></div>
              {document.querySelector('.drills') && <div><dt><kbd>1–4</kbd></dt><dd>Answer a drill, after clicking in it</dd></div>}
              <div><dt><kbd>?</kbd></dt><dd>This list</dd></div>
            </dl>
          </div>
        </div>
      )}
    </>
  );
};

export default Shortcuts;
