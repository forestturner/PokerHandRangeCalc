// Things to try out, all off until switched on. With everything off the page is the base version.
const KEY = 'pokerOptions';

export const LOOKS = [
  ['base', 'Current'],
  ['radix', 'Radix Colors'],
  ['open', 'Open Props'],
  ['neutral', 'Neutral'],
  ['felt', 'Card table'],
];

export const FEATURES = [
  ['positions', 'Ready-made ranges by seat', 'One tap sets a rough starting range for a seat at the table.'],
  ['partial', 'Partial hands', 'Count a hand only some of the time, such as AQo at 50%.'],
  ['suits', 'Pick suit combos', 'Keep or drop single combos, such as only the spades.'],
  ['versus', 'Range against range', 'Give yourself a range too and see which one is ahead.'],
  ['opponents', 'More opponents', 'Add up to two more players and see your share of the pot.'],
];

export const BASE = Object.freeze({ look: 'base', ...Object.fromEntries(FEATURES.map(([key]) => [key, false])) });

// Keeps only what this version understands, so an old or damaged setting never breaks the page.
export const cleanOptions = (value) => ({
  look: LOOKS.some(([key]) => key === value?.look) ? value.look : 'base',
  ...Object.fromEntries(FEATURES.map(([key]) => [key, value?.[key] === true])),
});

export const onCount = (options) =>
  FEATURES.filter(([key]) => options[key]).length + (options.look === 'base' ? 0 : 1);

export const readOptions = () => {
  try {
    return cleanOptions(JSON.parse(window.localStorage.getItem(KEY)));
  } catch {
    return { ...BASE };
  }
};

export const writeOptions = (options) => {
  try {
    if (onCount(options)) window.localStorage.setItem(KEY, JSON.stringify(options));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Storage is switched off: the choice lasts until the page is closed.
  }
};

export const applyLook = (look) => {
  if (look === 'base') delete document.documentElement.dataset.look;
  else document.documentElement.dataset.look = look;
};
