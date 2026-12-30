import React, { useEffect, useState } from 'react';
import { findCommands } from '../../util/commands.js';
import useDialog from './useDialog.js';

// Search for anything the page can do. "commands" is called when the box is open, so the list
// always matches what is switched on.
const Palette = ({ commands }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const dialog = useDialog(open);

  useEffect(() => {
    const onKey = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return;
      e.preventDefault();
      setQuery('');
      setAt(0);
      setOpen((was) => !was);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const found = open ? findCommands(commands(), query).slice(0, 9) : [];
  const run = (command) => {
    if (!command) return; // nothing matched: stay open so the words can be changed
    setOpen(false);
    command[1]();
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowDown') setAt((at + 1) % Math.max(found.length, 1));
    else if (e.key === 'ArrowUp') setAt((at - 1 + found.length) % Math.max(found.length, 1));
    else if (e.key === 'Enter') run(found[at]);
    else return;
    e.preventDefault();
  };

  return (
    <>
      <button type="button" title="Search (Cmd or Ctrl + K)" onClick={() => { setQuery(''); setAt(0); setOpen(true); }}>Search</button>
      {open && (
        <div className="overlay" onPointerDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="palette panel" role="dialog" aria-modal="true" aria-label="Command search" ref={dialog}>
            <input autoFocus aria-label="What do you want to do?" placeholder="What do you want to do?" value={query}
              role="combobox" aria-expanded="true" aria-controls="palette-list"
              aria-activedescendant={found[at] ? `palette-${at}` : undefined}
              autoComplete="off" spellCheck={false} onKeyDown={onKeyDown}
              onChange={(e) => { setQuery(e.target.value); setAt(0); }} />
            <ul id="palette-list" role="listbox">
              {found.map((command, i) => (
                <li key={command[0]} role="presentation">
                  <button type="button" id={`palette-${i}`} role="option" aria-selected={i === at} tabIndex={-1} className={i === at ? 'is-at' : undefined} onPointerEnter={() => setAt(i)} onClick={() => run(command)}>
                    {command[0]}
                  </button>
                </li>
              ))}
              {!found.length && <li className="results-hint">Nothing matches.</li>}
            </ul>
          </div>
        </div>
      )}
    </>
  );
};

export default Palette;
