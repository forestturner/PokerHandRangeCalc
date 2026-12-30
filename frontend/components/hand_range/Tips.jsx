import React, { useState } from 'react';
import { readStored, writeStored } from '../../util/stored.js';

export const TIPS = [
  'Drag across the grid to pick many hands at once.',
  'Click a row under “How the range hits” to light up its hands on the grid.',
  'The address bar always holds your spot, so a bookmark brings it back.',
  'Press Compare to keep this range and set another beside it.',
  'Type ranges such as 88+, ATs+, KQo in the box under the grid.',
  'Tap a card in My hand or Board to take it off again.',
  'Add up rows shows how much of their range continues.',
  'Cmd or Ctrl + Z steps back through anything you changed.',
  'Dead cards are ones you know are gone, such as folded cards you saw.',
  'Options has more to try, and one button to put everything back.',
];

const Tips = ({ onOff }) => {
  const [at, setAt] = useState(() => (Number(readStored('pokerTip', 0)) || 0) % TIPS.length);
  const next = () => {
    const to = (at + 1) % TIPS.length;
    writeStored('pokerTip', to);
    setAt(to);
  };
  return (
    <p className="tips" role="note">
      <span><b>Tip</b> {TIPS[at]}</span>
      <button type="button" className="link-button" onClick={next}>Next</button>
      <button type="button" className="link-button" onClick={onOff}>Turn off</button>
    </p>
  );
};

export default Tips;
