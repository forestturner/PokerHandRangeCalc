import React, { useState } from 'react';
import { BUNDLES, BASE, withBundle, cleanSetups, saveSetup, onCount } from '../../util/options.js';
import { readStored, writeStored } from '../../util/stored.js';

const KEY = 'pokerSetups';

// Many switches at once: ready-made groups, and your own saved by name.
const Setups = ({ options, onChange }) => {
  const [list, setList] = useState(() => cleanSetups(readStored(KEY, [])));
  const [name, setName] = useState('');
  const keep = (next) => {
    writeStored(KEY, next);
    setList(next);
  };
  const save = (e) => {
    e.preventDefault();
    keep(saveSetup(list, name.trim(), options));
    setName('');
  };
  return (
    <details>
      <summary>Ready-made and saved setups <small>{list.length || ''}</small></summary>
      <fieldset>
        <legend>Switch on a group made for</legend>
        <div className="quick-sets">
          {BUNDLES.map(([label, keys]) => <button type="button" key={label} onClick={() => onChange(withBundle(options, keys))}>{label}</button>)}
        </div>
      </fieldset>
      {list.length > 0 && (
        <ul className="setups">
          {list.map((entry) => (
            <li key={entry.name}>
              <button type="button" className="link-button" onClick={() => onChange({ ...BASE, ...entry.options })}>{entry.name}</button>
              <small>{onCount(entry.options)} on</small>
              <button type="button" className="link-button" aria-label={`Delete ${entry.name}`} onClick={() => keep(list.filter((other) => other !== entry))}>×</button>
            </li>
          ))}
        </ul>
      )}
      <form className="setup-save" onSubmit={save}>
        <input aria-label="Name for this setup" placeholder="Name what is on now" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className="toggle" disabled={!name.trim() || !onCount(options)}>Save</button>
      </form>
    </details>
  );
};

export default Setups;
