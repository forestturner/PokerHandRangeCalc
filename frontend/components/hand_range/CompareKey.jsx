import React from 'react';
import useEquity from './useEquity.js';
import { formatCount } from '../../util/weights.js';

const share = (size) => `${((size / 1326) * 100).toFixed(1)}%`;
const win = (result) => (result ? `${((result.win + result.tie / 2) * 100).toFixed(1)}%` : '…');

// Says which column is which, and how your hand does against each.
const CompareKey = ({ hero, board, dead, combos, size, pinned }) => {
  const now = useEquity(hero, combos, board, dead);
  const then = useEquity(hero, pinned.combos, board, dead);
  const same = size === pinned.size && combos.length === pinned.combos.length
    && combos.every((hand, i) => hand.join('') === pinned.combos[i].join('') && hand.weight === pinned.combos[i].weight);

  return (
    <div className="compare-key" aria-live="polite">
      <p><i className="key-now" /> <b>Now</b> {formatCount(size)} combos · {share(size)}{hero.length === 2 && <> · my equity {win(now)}</>}</p>
      <p><i className="key-pinned" /> <b>Pinned</b> {formatCount(pinned.size)} combos · {share(pinned.size)}{hero.length === 2 && <> · my equity {win(then)}</>}</p>
      {same && <p className="compare-tip">Now change the range in the grid to see the difference.</p>}
    </div>
  );
};

export default CompareKey;
