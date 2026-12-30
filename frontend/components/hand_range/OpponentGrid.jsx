import Tile from './tile';
import React, { useRef, useState } from 'react';
import { handFacts } from '../../util/range.js';
import useArrowKeys from './useArrowKeys.js';

const OpponentGrid = ({ opponentGrid, updateOGrid, focused, live }) => {
  const paint = useRef(false); // what a mouse drag is setting hands to
  const usedPointer = useRef(false); // so the click after a mouse press doesn't undo it
  const last = useRef(null); // where the mouse was, to fill in squares a fast drag jumps over
  const [looked, setLooked] = useState(null); // the hand last pointed at

  const set = (tile, selected) => {
    if (tile.selected === selected) return;
    tile.selected = selected;
    updateOGrid(opponentGrid);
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
      const tile = tiles.find((t) => t.string === hand);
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
          // Touch keeps plain taps, so a swipe over the grid still scrolls the page.
          onPointerEnter={() => setLooked(tile.string)}
          onFocus={() => setLooked(tile.string)}
          onPointerDown={(e) => {
            setLooked(tile.string);
            usedPointer.current = e.pointerType !== 'touch' && e.button === 0;
            last.current = usedPointer.current ? { x: e.clientX, y: e.clientY } : null;
            if (!usedPointer.current) return;
            paint.current = !tile.selected;
            set(tile, paint.current);
          }}
          onClick={(e) => {
            // detail is 0 for keyboard and assistive-technology clicks, which never paint.
            if (e.detail === 0 || !usedPointer.current) set(tile, !tile.selected);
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
