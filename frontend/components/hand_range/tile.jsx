import React from 'react';

const kind = (hand) => (hand.length === 2 ? 'pair' : hand[2] === 's' ? 'suited' : 'offsuit');

// "hit" is set while a result row is highlighted: how many of this hand's live combos are in it.
const Tile = ({ tile, hit, ...handlers }) => {
  let state = tile.selected ? ' selected' : '';
  let fill;
  if (hit) {
    state += hit.count ? ' hit' : ' miss';
    if (hit.count) fill = { '--fill': `${(hit.count / hit.live) * 100}%` };
  }
  return (
    <button
      type="button"
      className={`tile ${kind(tile.string)}${state}`}
      style={fill}
      title={hit?.count ? `${tile.string}: ${hit.count} of ${hit.live} combos` : undefined}
      aria-pressed={tile.selected}
      {...handlers}
    >
      {tile.string}
    </button>
  );
};

export default Tile;
