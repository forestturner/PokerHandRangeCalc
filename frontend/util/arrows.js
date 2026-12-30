// Where an arrow, Home or End key leads in a grid of buttons read row by row.
// Returns null for any other key. Buttons that can't be used are stepped over.
export const nextIndex = (at, key, columns, count, usable = () => true) => {
  const row = Math.floor(at / columns);
  const rowStart = row * columns;
  const rowEnd = Math.min(rowStart + columns, count) - 1;
  const walk = (from, step, min, max) => {
    for (let i = from; i >= min && i <= max; i += step) if (usable(i)) return i;
    return at;
  };
  switch (key) {
    case 'ArrowLeft': return walk(at - 1, -1, rowStart, rowEnd);
    case 'ArrowRight': return walk(at + 1, 1, rowStart, rowEnd);
    case 'ArrowUp': return walk(at - columns, -columns, 0, count - 1);
    case 'ArrowDown': return walk(at + columns, columns, 0, count - 1);
    case 'Home': return walk(rowStart, 1, rowStart, rowEnd);
    case 'End': return walk(rowEnd, -1, rowStart, rowEnd);
    default: return null;
  }
};
