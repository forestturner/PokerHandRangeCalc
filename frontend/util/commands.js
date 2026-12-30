// Finds commands by the words typed: every word must be in the name, or in the extra words a
// command may carry third. Names that start with what was typed come first.
export const findCommands = (commands, query) => {
  const text = query.trim().toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const found = commands.filter(([name, , also = '']) => words.every((word) => `${name} ${also}`.toLowerCase().includes(word)));
  const first = found.filter(([name]) => name.toLowerCase().startsWith(text));
  return [...first, ...found.filter((command) => !first.includes(command))];
};

// Keys that act at once. The names match commands on the list.
export const SHORTCUTS = [
  ['r', 'R', 'Random flop', 'Random flop'],
  ['c', 'C', 'Clear range', 'Clear the range'],
  ['x', 'X', 'Clear cards', 'Clear the cards'],
  ['e', 'E', 'Try an example', 'Load the example'],
  ['t', 'T', ' theme', 'Switch light and dark'],
  ['o', 'O', 'Open options', 'Open the options'],
  ...[1, 2, 3, 4, 5, 6].map((n) => [String(n), String(n), `seat ${n}`, ['UTG', 'HJ', 'CO', 'BTN', 'SB', 'BB call'][n - 1] + ' range']),
];

export const commandFor = (commands, key) => {
  const shortcut = SHORTCUTS.find(([press]) => press === key.toLowerCase());
  if (!shortcut) return null;
  const [, , name] = shortcut;
  if (name.startsWith('seat ')) return commands.filter(([label]) => label.startsWith('Range for '))[Number(name.slice(5)) - 1];
  return commands.find(([label]) => label === name || (name === ' theme' && label.endsWith(' theme')));
};
