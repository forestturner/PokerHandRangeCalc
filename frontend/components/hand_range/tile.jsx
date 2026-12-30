import React from 'react';

const kind = (hand) => (hand.length === 2 ? 'pair' : hand[2] === 's' ? 'suited' : 'offsuit');

// "hit" is set while a result row is highlighted: how many of this hand's live combos are in it.
// "part" is how much of a selected hand is in the range, when that is less than all of it.
const Tile = ({ tile, hit, part = 1, heat, ...handlers }) => {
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
      className={`tile ${kind(tile.string)}${state}`}
      style={fill}
      title={hit?.count ? `${tile.string}: ${Number(hit.count.toFixed(2))} of ${Number(hit.live.toFixed(2))} combos`
        : fill && !hit ? `${tile.string}: ${Math.round(part * 100)}% of it is in the range` : undefined}
      aria-pressed={tile.selected}
      {...handlers}
    >
      {tile.string}
    </button>
  );
};

export default Tile;
