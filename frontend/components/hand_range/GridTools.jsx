import React from 'react';
import { invert, keep, nudge, isPair, isSuited, isOffsuit, makeUp } from '../../util/grid_tools.js';

const STEP = 66; // about 5% of all combos

// "change" applies an edit to the tiles and passes it on.
const GridTools = ({ tiles, hands, change, say }) => {
  const made = makeUp(hands);
  const run = (edit, message) => () => {
    change(() => edit(tiles))();
    say(message, { sweep: true });
  };
  return (
    <>
      <div className="quick-sets grid-tools" role="group" aria-label="Change the whole selection">
        <button type="button" disabled={hands.length === 169} onClick={run((all) => nudge(all, STEP), 'Added about 5%')}>+5%</button>
        <button type="button" disabled={!hands.length} onClick={run((all) => nudge(all, -STEP), 'Removed about 5%')}>−5%</button>
        <button type="button" onClick={run(invert, 'Selection flipped')}>Invert</button>
        <button type="button" disabled={!made.suited} onClick={run((all) => keep(all, (hand) => !isSuited(hand)), 'Suited hands removed')}>No suited</button>
        <button type="button" disabled={!made.offsuit} onClick={run((all) => keep(all, (hand) => !isOffsuit(hand)), 'Offsuit hands removed')}>No offsuit</button>
        <button type="button" disabled={!made.pairs} onClick={run((all) => keep(all, (hand) => !isPair(hand)), 'Pairs removed')}>No pairs</button>
      </div>
      {hands.length > 0 && (
        <p className="make-up">Pairs {made.pairs} · suited {made.suited} · offsuit {made.offsuit} combos. Shift-click a hand to add it and better.</p>
      )}
    </>
  );
};

export default GridTools;
