import Tile from './tile';
import React, { useRef, useState } from 'react';
import { handFacts } from '../../util/range.js';
import { HAND_EQUITY } from '../../util/hand_equity.js';
import useArrowKeys from './useArrowKeys.js';

// The last four props serve options: partial hands (brush, weightOf, onWeigh, shareOf) and
// suit picking (onInspect). Without them a click simply adds or removes a hand.
const OpponentGrid = ({ opponentGrid, updateOGrid, focused, live, heat, brush = null, weightOf, onWeigh, shareOf, onInspect }) => {
  const paint = useRef(false); // what a mouse drag is setting hands to
  const usedPointer = useRef(false); // so the click after a mouse press doesn't undo it
  const last = useRef(null); // where the mouse was, to fill in squares a fast drag jumps over
  const [looked, setLooked] = useState(null); // the hand last pointed at

  const otherWeight = (tile) => brush !== null && weightOf(tile.string) !== brush;
  const set = (tile, selected) => {
    const reweigh = selected && otherWeight(tile);
    if (tile.selected === selected && !reweigh) return;
    tile.selected = selected;
    if (reweigh) onWeigh(tile.string, brush);
    updateOGrid(opponentGrid);
  };
  // What a click does: a hand painted at another weight is repainted rather than removed.
  const toggled = (tile) => !tile.selected || otherWeight(tile);
  const inspect = (tile) => {
    if (!tile.selected) set(tile, true);
    onInspect(tile.string);
  };

  const tiles = opponentGrid.grid.flat();
  const paintAlong = (e) => {
    if (e.pointerType === 'touch' || e.buttons !== 1 || !last.current) return;
    const from = last.current;
    const steps = Math.ceil(Math.hypot(e.clientX - from.x, e.clientY - from.y) / 6) || 1;
    for (let i = 1; i <= steps; i++) {
      const x = from.x + ((e.clientX - from.x) * i) / steps;
      const y = from.y + ((e.clientY - from.y) * i) / steps;
      const hand = document.elementFromPoint(x, y)?.closest('.tile')?.textContent;
      const tile = e.currentTarget.contains(document.elementFromPoint(x, y)) && tiles.find((t) => t.string === hand);
      if (tile) set(tile, paint.current);
    }
    last.current = { x: e.clientX, y: e.clientY };
  };

  const facts = looked && handFacts(tiles, looked);
  // Shift with an arrow carries the hand you leave onto the one you reach, like dragging.
  const keys = useArrowKeys(13, (from, to, e) => { if (e.shiftKey) set(tiles[to], tiles[from].selected); });
  return (
    <>
    <div className="matrix" role="group" aria-label="Hands. Arrow keys move, Space selects, Shift with an arrow paints."
      onPointerMove={paintAlong} {...keys.container}>
      {tiles.map((tile, i) => (
        <Tile
          key={tile.string}
          {...keys.item(i)}
          tile={tile}
          hit={focused && { count: focused.hands[tile.string] || 0, live: live[tile.string] }}
          part={shareOf?.(tile.string)}
          // from about 30% equity (72o) to 85% (AA)
          heat={heat ? Math.max(0, Math.round(((HAND_EQUITY[tile.string] - 30) / 55) * 85)) : undefined}
          // Touch keeps plain taps, so a swipe over the grid still scrolls the page.
          onPointerEnter={() => setLooked(tile.string)}
          onFocus={() => setLooked(tile.string)}
          onPointerDown={(e) => {
            setLooked(tile.string);
            usedPointer.current = !onInspect && e.pointerType !== 'touch' && e.button === 0;
            last.current = usedPointer.current ? { x: e.clientX, y: e.clientY } : null;
            if (!usedPointer.current) return;
            paint.current = toggled(tile);
            set(tile, paint.current);
          }}
          onClick={(e) => {
            // detail is 0 for keyboard and assistive-technology clicks, which never paint.
            if (onInspect) inspect(tile);
            else if (e.detail === 0 || !usedPointer.current) set(tile, toggled(tile));
          }}
        />
      ))}
    </div>
    <p className="hand-facts">
      {facts ? (
        <>
          <b>{facts.hand}</b> · {facts.combos} combos · {Math.round(facts.equity)}% equity against a random hand
          {' '}· no. {facts.place} of {facts.of} in the slider's order
        </>
      ) : 'Point at a hand to see how strong it is.'}
    </p>
    </>
  );
};

export default OpponentGrid;
