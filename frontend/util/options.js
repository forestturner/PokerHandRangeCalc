// Things to try out, all off until switched on. With everything off the page is the base version.
import { setSounds } from './sound.js';

const KEY = 'pokerOptions';

export const LOOKS = [
  ['base', 'Current'],
  ['radix', 'Radix Colors'],
  ['open', 'Open Props'],
  ['neutral', 'Neutral'],
  ['felt', 'Card table'],
  ['contrast', 'High contrast'],
  ['midnight', 'Midnight'],
  ['paper', 'Paper'],
];

export const BUTTONS = [
  ['base', 'Current'],
  ['raised', 'Push down'],
  ['soft', 'Soft'],
  ['chips', 'Poker chips'],
];

// Switches, grouped as the Options menu shows them.
export const GROUPS = [
  ['Feel', [
    ['motion', 'Animations', 'Squares pop, cards deal in, numbers count and bars slide.'],
    ['sound', 'Sounds', 'Chip and card clicks as you tap, with a short buzz on phones that allow it (not iPhone).'],
  ]],
  ['Play', [
    ['daily', 'Daily five', 'Five equity spots, the same for everyone each day, with a result to share.'],
    ['guess', 'Guess the equity', 'A quick game: a hand, a board and an opponent. Guess your chances and keep a streak.'],
    ['quiz', 'Range quiz', 'Paint a seat’s range from memory, then see what you missed.'],
  ]],
  ['Study', [
    ['odds', 'Should I call?', 'Tap the size of their bet to see the equity you need to call it.'],
    ['narrow', 'Narrow street by street', 'With Add up rows, keep only what continues, then deal the next card.'],
    ['texture', 'Board texture', 'A few words on the flop: paired, suited, connected, dry or wet.'],
    ['buckets', 'Strength of their range', 'Their range in five groups, from two pair or better down to nothing.'],
    ['ahead', 'Who is ahead now', 'Which of their hands beat yours with the cards showing.'],
    ['blockers', 'What your cards block', 'How many of their combos your two cards rule out, and which.'],
    ['heat', 'Strength heatmap', 'Colour the grid by how strong each hand is before the flop.'],
  ]],
  ['Range', [
    ['positions', 'Ready-made ranges by seat', 'One tap sets a rough starting range for a seat at the table.'],
    ['partial', 'Partial hands', 'Count a hand only some of the time, such as AQo at 50%.'],
    ['suits', 'Pick suit combos', 'Keep or drop single combos, such as only the spades.'],
    ['versus', 'Range against range', 'Give yourself a range too and see which one is ahead.'],
    ['opponents', 'More opponents', 'Add up to two more players and see your share of the pot.'],
    ['paste', 'Paste a hand', 'Set your cards and the board from a hand history.'],
  ]],
  ['Layout', [
    ['big', 'Larger everything', 'Bigger text, cards and buttons, for reading or tapping.'],
    ['twocolour', 'Two-colour deck', 'Red and black cards instead of four colours.'],
    ['tabs', 'Tabbed side panel', 'Results, study, games and ranges become tabs under your equity.'],
    ['folding', 'Folding panels', 'Tap a panel’s title to fold it away.'],
    ['phonebar', 'Phone summary bar', 'On a phone, combos and equity stay at the bottom of the screen.'],
    ['palette', 'Command search', 'Press Cmd or Ctrl + K, or the Search button, and type what you want.'],
    ['keys', 'Keyboard shortcuts', 'R for a random flop, C to clear, 1 to 6 for seats. Press ? for the list.'],
    ['toasts', 'Undo pop-ups', 'A short note after a big change, with Undo on it.'],
  ]],
];

const SWITCHES = GROUPS.flatMap(([, list]) => list.map(([key]) => key));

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
  if (options.big) dataset.big = 'on';
  else delete dataset.big;
  if (options.twocolour) dataset.deck = 'two';
  else delete dataset.deck;
  // Extra toolbar buttons need their own row.
  if (options.palette || options.keys) dataset.tools = 'more';
  else delete dataset.tools;
  setSounds(options.sound);
};
