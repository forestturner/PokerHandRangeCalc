// Things to try out, all off until switched on. With everything off the page is the base version.
import { setSounds } from './sound.js';

const KEY = 'pokerOptions';

export const LOOKS = [
  ['base', 'Current'],
  ['radix', 'Radix Colors'],
  ['open', 'Open Props'],
  ['neutral', 'Neutral'],
  ['felt', 'Card table'],
];

export const BUTTONS = [
  ['base', 'Current'],
  ['raised', 'Push down'],
  ['soft', 'Soft'],
  ['chips', 'Poker chips'],
];

// How it looks and responds when used.
export const FEEL = [
  ['motion', 'Animations', 'Squares pop, cards deal in, numbers count and bars slide.'],
  ['sound', 'Sounds', 'Chip and card clicks as you tap, with a short buzz on phones that allow it (not iPhone).'],
];

export const FEATURES = [
  ['guess', 'Guess the equity', 'A quick game: a hand, a board and an opponent. Guess your chances and keep a streak.'],
  ['positions', 'Ready-made ranges by seat', 'One tap sets a rough starting range for a seat at the table.'],
  ['partial', 'Partial hands', 'Count a hand only some of the time, such as AQo at 50%.'],
  ['suits', 'Pick suit combos', 'Keep or drop single combos, such as only the spades.'],
  ['versus', 'Range against range', 'Give yourself a range too and see which one is ahead.'],
  ['opponents', 'More opponents', 'Add up to two more players and see your share of the pot.'],
];

const SWITCHES = [...FEEL, ...FEATURES].map(([key]) => key);

// Choices of one from a list; each starts on 'base'.
const PICKS = { look: LOOKS, buttons: BUTTONS };

export const BASE = Object.freeze({ look: 'base', buttons: 'base', ...Object.fromEntries(SWITCHES.map((key) => [key, false])) });

// Keeps only what this version understands, so an old or damaged setting never breaks the page.
export const cleanOptions = (value) => ({
  ...Object.fromEntries(Object.entries(PICKS).map(([name, list]) => [name, list.some(([key]) => key === value?.[name]) ? value[name] : 'base'])),
  ...Object.fromEntries(SWITCHES.map((key) => [key, value?.[key] === true])),
});

export const onCount = (options) =>
  SWITCHES.filter((key) => options[key]).length + Object.keys(PICKS).filter((name) => options[name] !== 'base').length;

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

// The stylesheet reads these from the page's root element.
export const applyOptions = (options) => {
  const { dataset } = document.documentElement;
  Object.keys(PICKS).forEach((name) => {
    if (options[name] === 'base') delete dataset[name];
    else dataset[name] = options[name];
  });
  if (options.motion) dataset.motion = 'on';
  else delete dataset.motion;
  setSounds(options.sound);
};
