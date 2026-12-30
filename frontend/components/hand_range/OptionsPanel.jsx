import React, { useEffect, useRef, useState } from 'react';
import { LOOKS, FEATURES, BASE, onCount } from '../../util/options.js';

const OptionsPanel = ({ options, onChange }) => {
  const [open, setOpen] = useState(false);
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
          <fieldset>
            <legend>Look</legend>
            <div className="quick-sets">
              {LOOKS.map(([key, name]) => (
                <button type="button" key={key} aria-pressed={options.look === key} onClick={() => onChange({ ...options, look: key })}>
                  {name}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Features</legend>
            {FEATURES.map(([key, name, detail]) => (
              <label key={key}>
                <input type="checkbox" checked={options[key]} onChange={(e) => onChange({ ...options, [key]: e.target.checked })} />
                <span><b>{name}</b> {detail}</span>
              </label>
            ))}
          </fieldset>
          <button type="button" className="toggle" disabled={!count} onClick={() => onChange({ ...BASE })}>
            Back to the current version
          </button>
        </div>
      )}
    </div>
  );
};

export default OptionsPanel;
