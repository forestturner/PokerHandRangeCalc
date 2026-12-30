import React, { useEffect, useRef, useState } from 'react';
import { LOOKS, BUTTONS, MORE_PICKS, GROUPS, BASE, DEFAULTS, onCount } from '../../util/options.js';
import { lessMotion } from '../../util/motion.js';
import useDialog from './useDialog.js';
import Setups from './Setups.jsx';

const Pick = ({ title, name, list, options, onChange }) => (
  <fieldset>
    <legend>{title}</legend>
    <div className="quick-sets">
      {list.map(([key, label]) => (
        <button type="button" key={key} aria-pressed={options[name] === key} onClick={() => onChange({ ...options, [name]: key })}>
          {label}
        </button>
      ))}
    </div>
  </fieldset>
);

const OptionsPanel = ({ options, onChange }) => {
  const [open, setOpen] = useState(false);
  const [find, setFind] = useState('');
  const [onlyOn, setOnlyOn] = useState(false);
  const [before, setBefore] = useState(null); // what was on before many things changed at once
  const box = useRef(null);
  const button = useRef(null);
  const count = onCount(options);
  const dialog = useDialog(open);
  const words = find.trim().toLowerCase();
  const matches = (title) => ([key, name, detail]) => (!onlyOn || options[key]) && `${title} ${name} ${detail}`.toLowerCase().includes(words);
  const many = (next) => {
    setBefore(options);
    onChange(next);
  };
  const none = !GROUPS.some(([title, list]) => list.some(matches(title)));

  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!box.current.contains(e.target)) setOpen(false); };
    const escape = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current.focus();
    };
    window.addEventListener('pointerdown', away);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('pointerdown', away);
      window.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div className="options" ref={box}>
      <button type="button" ref={button} aria-expanded={open} onClick={() => setOpen(!open)}>
        Options{count > 0 && <b className="options-count">{count}</b>}
      </button>
      {open && (
        <div className="options-menu panel" role="dialog" aria-label="Options to try" ref={dialog}>
          <p>Everything is switched on to start. Turn off what you don’t want, or go back to the original page.</p>
          <Pick title="Look" name="look" list={LOOKS} options={options} onChange={onChange} />
          <Pick title="Buttons" name="buttons" list={BUTTONS} options={options} onChange={onChange} />
          <details>
            <summary>Colour, shape and layout <small>{MORE_PICKS.filter(([name]) => options[name] !== 'base').length || ''}</small></summary>
            {MORE_PICKS.map(([name, title, list]) => <Pick key={name} title={title} name={name} list={list} options={options} onChange={onChange} />)}
          </details>
          <Setups options={options} onChange={many} />
          <input type="search" className="options-find" aria-label="Find an option" placeholder="Find an option"
            value={find} onChange={(e) => setFind(e.target.value)} />
          <label className="only-on"><input type="checkbox" checked={onlyOn} onChange={(e) => setOnlyOn(e.target.checked)} /> <span>Only what’s on</span></label>
          {GROUPS.map(([title, list]) => {
            const shown = list.filter(matches(title));
            const on = list.filter(([key]) => options[key]).length;
            if (!shown.length) return null;
            return (
              <details key={title} open={words || onlyOn ? true : undefined}>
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
                {on > 0 && (
                  <button type="button" className="link-button" onClick={() => many({ ...options, ...Object.fromEntries(list.map(([key]) => [key, false])) })}>
                    Turn all of {title} off
                  </button>
                )}
              </details>
            );
          })}
          {none && <p role="status">{onlyOn && !words ? 'Nothing is switched on.' : 'No option matches that.'}</p>}
          <div className="quick-sets options-all">
            <button type="button" className="toggle" disabled={Object.keys(DEFAULTS).every((key) => options[key] === DEFAULTS[key])}
              onClick={() => many({ ...DEFAULTS })}>Turn everything on</button>
            <button type="button" className="toggle" disabled={!count} onClick={() => many({ ...BASE })}>Back to the original page</button>
          </div>
          {before && (
            <button type="button" className="toggle" onClick={() => { onChange(before); setBefore(null); }}>Undo that change</button>
          )}
        </div>
      )}
    </div>
  );
};

export default OptionsPanel;
