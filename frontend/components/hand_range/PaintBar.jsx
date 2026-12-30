import React from 'react';
import { WEIGHTS } from '../../util/weights.js';

// How a click on the grid behaves, for the options that change it.
const PaintBar = ({ brush, onBrush, suitMode, onSuitMode }) => (
  <>
    {onBrush && (
      <div className="quick-sets paint-bar" role="group" aria-label="How often painted hands count">
        <span>Paint hands at</span>
        {WEIGHTS.map((weight) => (
          <button type="button" key={weight} aria-pressed={brush === weight} onClick={() => onBrush(weight)}>{weight}%</button>
        ))}
      </div>
    )}
    {onSuitMode && (
      <div className="quick-sets paint-bar" role="group" aria-label="What clicking a hand does">
        <span>Clicking a hand</span>
        <button type="button" aria-pressed={!suitMode} onClick={() => onSuitMode(false)}>adds or removes it</button>
        <button type="button" aria-pressed={suitMode} onClick={() => onSuitMode(true)}>picks its suits</button>
      </div>
    )}
  </>
);

export default PaintBar;
