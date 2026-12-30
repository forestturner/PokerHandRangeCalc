import React from 'react';
import { formatCount } from '../../util/weights.js';

const show = (selector) => document.querySelector(selector)?.scrollIntoView({ block: 'start' });

// Narrow screens only: the two numbers that matter, wherever you have scrolled to.
const PhoneBar = ({ combos, result }) => {
  const size = combos.reduce((sum, combo) => sum + (combo.weight ?? 1), 0);
  return (
    <div className="phone-bar">
      <span><b>{formatCount(size)}</b> live combos</span>
      <span><b>{result ? `${((result.win + result.tie / 2) * 100).toFixed(1)}%` : '—'}</b> equity</span>
      <button type="button" className="toggle" onClick={() => show('.range-panel')}>Grid</button>
      <button type="button" className="toggle" onClick={() => show('.results, .start')}>Results</button>
    </div>
  );
};

export default PhoneBar;
