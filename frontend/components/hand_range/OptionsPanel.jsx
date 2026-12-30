import React, { useEffect, useRef, useState } from 'react';
import { LOOKS, BUTTONS, GROUPS, BASE, onCount } from '../../util/options.js';
import { lessMotion } from '../../util/motion.js';

const OptionsPanel = ({ options, onChange }) => {
  const [open, setOpen] = useState(false);
  const [find, setFind] = useState('');
  const box = useRef(null);
  const count = onCount(options);

  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!box.current.contains(e.target)) setOpen(false); };
    const escape = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('pointerdown', away);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('pointerdown', away);
      window.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div className="options" ref={box}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Options{count > 0 && <b className="options-count">{count}</b>}
      </button>
      {open && (
        <div className="options-menu panel" role="dialog" aria-label="Options to try">
          <p>Everything here is off until you switch it on. With all of it off you have the current version.</p>
          {[['Look', 'look', LOOKS], ['Buttons', 'buttons', BUTTONS]].map(([title, name, list]) => (
            <fieldset key={name}>
              <legend>{title}</legend>
              <div className="quick-sets">
                {list.map(([key, label]) => (
                  <button type="button" key={key} aria-pressed={options[name] === key} onClick={() => onChange({ ...options, [name]: key })}>
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
          <input type="search" className="options-find" aria-label="Find an option" placeholder="Find an option"
            value={find} onChange={(e) => setFind(e.target.value)} />
          {GROUPS.map(([title, list]) => {
            const words = find.trim().toLowerCase();
            const shown = list.filter(([, name, detail]) => `${title} ${name} ${detail}`.toLowerCase().includes(words));
            const on = list.filter(([key]) => options[key]).length;
            if (!shown.length) return null;
            return (
              <details key={title} open={words ? true : undefined}>
                <summary>{title} <small>{on ? `${on} on` : `${list.length} to try`}</small></summary>
                {shown.map(([key, name, detail]) => (
                  <label key={key}>
                    <input type="checkbox" checked={options[key]} onChange={(e) => onChange({ ...options, [key]: e.target.checked })} />
                    <span>
                      <b>{name}</b> {detail}
                      {key === 'motion' && lessMotion() && ' Your device asks for less motion, so they stay off.'}
                    </span>
                  </label>
                ))}
              </details>
            );
          })}
          <button type="button" className="toggle" disabled={!count} onClick={() => onChange({ ...BASE })}>
            Back to the current version
          </button>
        </div>
      )}
    </div>
  );
};

export default OptionsPanel;
