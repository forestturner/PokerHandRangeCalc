import React from 'react';
import { handWords } from '../../util/cards.js';

const kind = (hand) => (hand.length === 2 ? 'pair' : hand[2] === 's' ? 'suited' : 'offsuit');

// "hit" is set while a result row is highlighted: how many of this hand's live combos are in it.
// "part" is how much of a selected hand is in the range, when that is less than all of it.
// "note" is a small figure under the name, and "mark" extra classes; both come from options.
const Tile = ({ tile, hit, part = 1, heat, note, mark = '', ...handlers }) => {
  let state = tile.selected ? ' selected' : '';
  let fill;
  if (tile.selected && part < 1 && !hit) {
    state += ' part';
    fill = { '--part': `${part * 100}%` };
  }
  if (hit) {
    state += hit.count ? ' hit' : ' miss';
    if (hit.count) fill = { '--fill': `${(hit.count / hit.live) * 100}%` };
  }
  if (heat !== undefined && !hit) {
    state += ' heat';
    fill = { ...fill, '--heat': `${heat}%` };
  }
  return (
    <button
      type="button"
      className={`tile ${kind(tile.string)}${state}${mark}`}
      data-hand={tile.string}
      style={fill}
      title={hit?.count ? `${tile.string}: ${Number(hit.count.toFixed(2))} of ${Number(hit.live.toFixed(2))} combos`
        : fill && !hit ? `${tile.string}: ${Math.round(part * 100)}% of it is in the range` : undefined}
      aria-label={`${handWords(tile.string)}${fill && !hit && part < 1 ? `, ${Math.round(part * 100)}% of it` : ''}`}
      aria-pressed={tile.selected}
      {...handlers}
    >
      {tile.string}
      {note !== null && note !== undefined && <small aria-hidden="true">{note}</small>}
    </button>
  );
};

export default Tile;
