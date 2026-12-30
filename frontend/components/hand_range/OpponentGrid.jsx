import Tile from './tile';
import React, { useRef, useState } from 'react';
import { handFacts } from '../../util/range.js';
import { HAND_EQUITY } from '../../util/hand_equity.js';
import useArrowKeys from './useArrowKeys.js';
import { small, partner, liveCount } from '../../util/grid_view.js';
import { comboCount } from '../../util/range.js';

// The last four props serve options: partial hands (brush, weightOf, onWeigh, shareOf) and
// suit picking (onInspect). Without them a click simply adds or removes a hand.
const OpponentGrid = ({ opponentGrid, updateOGrid, focused, live, heat, brush = null, weightOf, onWeigh, shareOf, onInspect, facts: showFacts = true, touchPaint, onShiftPick, view }) => {
  const paint = useRef(false); // what a mouse drag is setting hands to
  const usedPointer = useRef(false); // so the click after a mouse press doesn't undo it
  const last = useRef(null); // where the mouse was, to fill in squares a fast drag jumps over
  const [looked, setLooked] = useState(null); // the hand last pointed at

  const otherWeight = (tile) => brush !== null && weightOf(tile.string) !== brush;
  const set = (tile, selected) => {
    const reweigh = selected && otherWeight(tile);
    if (tile.selected === selected && !reweigh) return;
    tile.selected = selected;
    if (document.documentElement.dataset.haptics) navigator.vibrate?.(8);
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
    if ((e.pointerType === 'touch' && !touchPaint) || e.buttons !== 1 || !last.current) return;
    const from = last.current;
    const steps = Math.ceil(Math.hypot(e.clientX - from.x, e.clientY - from.y) / 6) || 1;
    for (let i = 1; i <= steps; i++) {
      const x = from.x + ((e.clientX - from.x) * i) / steps;
      const y = from.y + ((e.clientY - from.y) * i) / steps;
      const hand = document.elementFromPoint(x, y)?.closest('.tile')?.dataset.hand;
      const tile = e.currentTarget.contains(document.elementFromPoint(x, y)) && tiles.find((t) => t.string === hand);
      if (tile) set(tile, paint.current);
    }
    last.current = { x: e.clientX, y: e.clientY };
  };

  const facts = looked && handFacts(tiles, looked);
  // marks an option puts on a square: a saved range to compare with, combos your cards take, its partner
  const markOf = (hand, selected) => {
    let mark = '';
    if (view?.ghost?.includes(hand) && !selected) mark += ' ghost';
    if (view?.ghost && selected && !view.ghost.includes(hand)) mark += ' added';
    if (view?.blocked && view.cards.length) {
      const left = liveCount(hand, view.cards);
      if (left < comboCount(hand)) mark += left ? ' thinned' : ' gone';
    }
    if (view?.partner && hand === partner(looked)) mark += ' partnered';
    return mark;
  };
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
          note={view ? small(tile.string, view, view.cards) : null}
          mark={markOf(tile.string, tile.selected)}
          // from about 30% equity (72o) to 85% (AA)
          heat={heat ? Math.max(0, Math.round(((HAND_EQUITY[tile.string] - 30) / 55) * 85)) : undefined}
          // Touch keeps plain taps, so a swipe over the grid still scrolls the page.
          onPointerEnter={() => setLooked(tile.string)}
          onFocus={() => setLooked(tile.string)}
          onPointerDown={(e) => {
            setLooked(tile.string);
            if (onShiftPick && e.shiftKey) { usedPointer.current = true; last.current = null; return; }
            usedPointer.current = !onInspect && (e.pointerType !== 'touch' || touchPaint) && e.button === 0;
            last.current = usedPointer.current ? { x: e.clientX, y: e.clientY } : null;
            if (!usedPointer.current) return;
            paint.current = toggled(tile);
            set(tile, paint.current);
          }}
          onClick={(e) => {
            if (onShiftPick && e.shiftKey) return onShiftPick(tile.string);
            // detail is 0 for keyboard and assistive-technology clicks, which never paint.
            if (onInspect) inspect(tile);
            else if (e.detail === 0 || !usedPointer.current) set(tile, toggled(tile));
          }}
        />
      ))}
    </div>
    {showFacts && <p className="hand-facts">
      {facts ? (
        <>
          <b>{facts.hand}</b> · {facts.combos} combos · {Math.round(facts.equity)}% equity against a random hand
          {' '}· no. {facts.place} of {facts.of} in the slider's order
        </>
      ) : heat ? 'Warmer colour, stronger hand. Point at one for its numbers.' : 'Point at a hand to see how strong it is.'}
    </p>}
    </>
  );
};

export default OpponentGrid;
