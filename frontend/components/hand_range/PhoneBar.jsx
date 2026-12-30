import React from 'react';
import { formatCount } from '../../util/weights.js';
import { CardFace } from './CardPicker.jsx';

// With tabs on, the results may be on a tab that isn't showing, so switch to it first.
const show = (selector) => {
  const panel = document.querySelector(selector);
  const tab = panel?.closest('.tabgroup[hidden]') && [...document.querySelectorAll('.tabbar button')].find((b) => b.textContent === 'Results');
  tab?.click();
  setTimeout(() => panel?.scrollIntoView({ block: 'start' }), 0);
};

// Narrow screens only: the two numbers that matter, wherever you have scrolled to.
const PhoneBar = ({ hero, combos, result }) => {
  const size = combos.reduce((sum, combo) => sum + (combo.weight ?? 1), 0);
  return (
    <div className="phone-bar">
      {hero.length > 0 && <b className="phone-hero">{hero.map((card) => <CardFace key={card} card={card} />)}</b>}
      <span><b>{formatCount(size)}</b> live combos</span>
      <span><b>{result ? `${((result.win + result.tie / 2) * 100).toFixed(1)}%` : '—'}</b> equity</span>
      <button type="button" className="toggle" onClick={() => show('.range-panel')}>Grid</button>
      <button type="button" className="toggle" onClick={() => show('.deck')}>Cards</button>
      <button type="button" className="toggle" onClick={() => show('.results, .start')}>Results</button>
    </div>
  );
};

export default PhoneBar;
