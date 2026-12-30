import React from 'react';
import { differences } from '../../util/grid_view.js';
import { formatCount } from '../../util/weights.js';

// "saved" is [{name, hands}]. Picking one outlines on the grid what it has that you don't.
const GridCompare = ({ saved, picked, onPick, hands }) => {
  const other = saved.find((entry) => entry.name === picked);
  const gap = other && differences(hands, other.hands);
  return (
    <p className="grid-compare">
      <label>
        Compare with{' '}
        <select value={other ? picked : ''} onChange={(e) => onPick(e.target.value)}>
          <option value="">nothing</option>
          {saved.map((entry) => <option key={entry.name} value={entry.name}>{entry.name}</option>)}
        </select>
      </label>
      {!saved.length && <span>Save a range first.</span>}
      {gap && <span>Dashed: only in {other.name} ({formatCount(gap.missing)}). Dotted: only here ({formatCount(gap.added)}).</span>}
    </p>
  );
};

export default GridCompare;
