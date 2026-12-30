import React from 'react';
import { TOP_PAIR_OR_BETTER, ANY_DRAW } from '../../util/hand_breakdown.js';

const tidy = (n) => String(Number(n.toFixed(2)));
const percent = (count, total) => `${(total ? (count / total) * 100 : 0).toFixed(1)}%`;

// Shown while rows are being added up: what share of the range is in at least one ticked row.
const Continues = ({ chosen, onChoose, count, total, pinned, board, onKeep }) => {
  const toggle = (keys) => {
    const all = keys.every((key) => chosen.includes(key));
    onChoose(all ? chosen.filter((key) => !keys.includes(key)) : [...new Set([...chosen, ...keys])]);
  };
  const sets = [['Top pair or better', TOP_PAIR_OR_BETTER], ...(board.length < 5 ? [['Any draw', ANY_DRAW]] : [])];

  return (
    <div className="continues">
      <p className="continues-total" aria-live="polite">
        <strong>{percent(count, total)}</strong> continues · {percent(total - count, total)} folds
        <span>
          {tidy(count)} of {tidy(total)} combos, each counted once
          {pinned && <> · pinned range {percent(pinned.count, pinned.total)}</>}
        </span>
      </p>
      <div className="quick-sets">
        <span>Tick rows, or</span>
        {sets.map(([name, keys]) => (
          <button type="button" key={name} aria-pressed={keys.every((key) => chosen.includes(key))} onClick={() => toggle(keys)}>
            {name}
          </button>
        ))}
        {onKeep && (
          <button type="button" className="toggle" disabled={!count || count >= total} onClick={() => onKeep(chosen, count, total)}>
            Keep only these
          </button>
        )}
      </div>
    </div>
  );
};

export default Continues;
