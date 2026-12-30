// Extra features, all on to start. With everything off (BASE) the page is the original version.
import { setSounds, setVolume } from './sound.js';

const KEY = 'pokerChoices';
const OLD_KEY = 'pokerOptions'; // only its looks are carried over

export const LOOKS = [
  ['base', 'Current'],
  ['radix', 'Radix Colors'],
  ['open', 'Open Props'],
  ['neutral', 'Neutral'],
  ['felt', 'Card table'],
  ['contrast', 'High contrast'],
  ['midnight', 'Midnight'],
  ['paper', 'Paper'],
  ['solarized', 'Solarized'],
  ['nord', 'Nord'],
  ['dracula', 'Dracula'],
  ['slate', 'Slate'],
  ['rose', 'Rose'],
];

export const BUTTONS = [
  ['base', 'Current'],
  ['raised', 'Push down'],
  ['soft', 'Soft'],
  ['chips', 'Poker chips'],
  ['outline', 'Outline'],
  ['glass', 'Glass'],
  ['square', 'Square'],
];

// Smaller choices, shown together. Each is [name, title, list].
export const MORE_PICKS = [
  ['accent', 'Main colour', [['base', 'Current'], ['blue', 'Blue'], ['purple', 'Purple'], ['teal', 'Teal'], ['orange', 'Orange'], ['pink', 'Pink']]],
  ['shape', 'Grid squares', [['base', 'Current'], ['sharp', 'Sharp'], ['round', 'Round'], ['dots', 'Circles'], ['tight', 'No gaps']]],
  ['font', 'Lettering', [['base', 'Current'], ['system', 'System'], ['serif', 'Serif'], ['mono', 'Typewriter'], ['rounded', 'Rounded']]],
  ['arrange', 'Page layout', [['base', 'Current'], ['swapped', 'Grid on the right'], ['column', 'One column'], ['wide', 'Extra wide'], ['grid', 'Grid only']]],
  ['volume', 'Sound volume', [['base', 'Current'], ['quiet', 'Quiet'], ['loud', 'Loud']]],
];

// Switches, grouped as the Options menu shows them.
export const GROUPS = [
  ['Feel', [
    ['motion', 'Animations', 'Squares pop, cards deal in, numbers count and bars slide.'],
    ['sound', 'Sounds', 'Chip and card clicks as you tap, with a short buzz on phones that allow it (not iPhone).'],
  ]],
  ['Play', [
    ['scores', 'Scoreboard', 'Every game’s record in one place, with a reset.'],
    ['drills', 'Quick drills', 'Name the hand, pick the winner, count outs and price a call.'],
    ['daily', 'Daily five', 'Five equity spots, the same for everyone each day, with a result to share.'],
    ['guess', 'Guess the equity', 'A quick game: a hand, a board and an opponent. Guess your chances and keep a streak.'],
    ['quiz', 'Range quiz', 'Paint a seat’s range from memory, then see what you missed.'],
  ]],
  ['Study', [
    ['scare', 'Cards that change things', 'Which next cards make their range much stronger or weaker.'],
    ['nuts', 'Best possible hands', 'The strongest holdings on this board and where yours ranks.'],
    ['strength', 'Strength bar', 'Their range as very strong, good, marginal and no pair. Click a part to see it.'],
    ['maths', 'Betting maths', 'How often a bluff must work, how much to defend, and stack to pot.'],
    ['verdict', 'Equity in words', 'Far ahead or slightly behind, and the odds, under your equity.'],
    ['advantage', 'Range advantage', 'In Range vs range, who holds more strong hands.'],
    ['glossary', 'Words used here', 'Plain meanings of poker terms, with a search.'],
    ['extras', 'More from the results', 'Headline totals, a this-or-better list and a CSV copy.'],
    ['seats', 'Against each seat', 'Your equity against every seat’s range side by side.'],
    ['streets', 'Street by street', 'How your equity moved from preflop to the river.'],
    ['outs', 'Your hand and outs', 'What you hold now, and which cards would improve it.'],
    ['matchups', 'Against each hand', 'Your equity against every hand in their range, best and worst first.'],
    ['flops', 'Flop explorer', 'How often their range hits across hundreds of flops.'],
    ['odds', 'Should I call?', 'Tap the size of their bet to see the equity you need to call it.'],
    ['narrow', 'Narrow street by street', 'With Add up rows, keep only what continues, then deal the next card.'],
    ['texture', 'Board texture', 'A few words on the flop: paired, suited, connected, dry or wet.'],
    ['ahead', 'Who is ahead now', 'Which of their hands beat yours with the cards showing.'],
    ['blockers', 'What your cards block', 'How many of their combos your two cards rule out, and which.'],
    ['heat', 'Strength heatmap', 'Colour the grid by how strong each hand is before the flop.'],
  ]],
  ['Range', [
    ['gridtools', 'Grid tools', 'Add or remove 5%, invert, drop suited or pairs, and Shift-click for a hand and better.'],
    ['cardtools', 'Card tools', 'Deal the next card, take one back, or deal a random hand or spot.'],
    ['positions', 'Ready-made ranges by seat', 'One tap sets a rough starting range for a seat at the table.'],
    ['partial', 'Partial hands', 'Count a hand only some of the time, such as AQo at 50%.'],
    ['suits', 'Pick suit combos', 'Keep or drop single combos, such as only the spades.'],
    ['versus', 'Range against range', 'Give yourself a range too and see which one is ahead.'],
    ['opponents', 'More opponents', 'Add up to two more players and see your share of the pot.'],
    ['paste', 'Paste a hand', 'Set your cards and the board from a hand history.'],
  ]],
  ['Everyday', [
    ['tabtitle', 'Spot in the tab title', 'Names the browser tab after your cards and board.'],
    ['totop', 'Back to top', 'A button to jump up after scrolling down a long page.'],
    ['swipe', 'Swipe between tabs', 'On a phone, with tabs on, swipe the panels sideways.'],
    ['haptics', 'Buzz as you paint', 'A short tick for each square, on phones that can.'],
    ['timeline', 'Earlier steps', 'A list of where you have been this visit, to jump back to.'],
    ['print', 'Print button', 'A clean printout of the range and results.'],
    ['memory', 'Remember my spots', 'Opens where you left off, and lists your recent spots.'],
    ['notes', 'Notes on a spot', 'Write what you learned; it comes back with the same range and cards.'],
    ['backup', 'Backup and restore', 'Move saved ranges, notes and scores to another device as text.'],
    ['share', 'Share and copy', 'The share sheet on phones, and a button to copy their range as text.'],
    ['presets', 'More ready-made sets', 'Premium, small pairs, any ace, suited kings and more.'],
    ['tips', 'Tips', 'One short tip at a time about what the page can do.'],
  ]],
  ['Grid', [
    ['gridcounts', 'Combo counts on squares', 'How many combos of each hand can still be held.'],
    ['gridnums', 'Equity on squares', 'Each hand’s equity against a random hand.'],
    ['blocked', 'Mark blocked hands', 'Shows which hands your cards and the board cut into.'],
    ['partner', 'Show the partner', 'Point at AKs and AKo is outlined, and the other way round.'],
    ['diagonal', 'Outline the pairs', 'A clear line down the pocket pairs.'],
    ['legend', 'Grid key', 'What the parts of the grid are.'],
    ['overlay', 'Compare on the grid', 'Outline a saved range over the one you have.'],
    ['shorthand', 'More shorthand', 'Type Ax, Kxs, pairs, broadways or top 15% in the text box.'],
  ]],
  ['Layout', [
    ['comfort', 'Phone comfort', 'On a phone: bigger tap targets, no zoom when typing, Options slides up from the bottom.'],
    ['touchpaint', 'Paint with your finger', 'Drag across the grid to pick hands. Swipe outside the grid to scroll.'],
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
const PICKS = { look: LOOKS, buttons: BUTTONS, ...Object.fromEntries(MORE_PICKS.map(([name, , list]) => [name, list])) };

export const BASE = Object.freeze({
  ...Object.fromEntries(Object.keys(PICKS).map((name) => [name, 'base'])),
  ...Object.fromEntries(SWITCHES.map((key) => [key, false])),
});

// What a first visit gets: every switch on, with the usual colours, buttons and layout.
export const DEFAULTS = Object.freeze({ ...BASE, ...Object.fromEntries(SWITCHES.map((key) => [key, true])) });

// Keeps only what this version understands, so an old or damaged setting never breaks the page.
export const cleanOptions = (value) => ({
  ...Object.fromEntries(Object.entries(PICKS).map(([name, list]) => [name, list.some(([key]) => key === value?.[name]) ? value[name] : 'base'])),
  ...Object.fromEntries(SWITCHES.map((key) => [key, value?.[key] === true])),
});

export const onCount = (options) =>
  SWITCHES.filter((key) => options[key]).length + Object.keys(PICKS).filter((name) => options[name] !== 'base').length;

const stored = (key) => {
  try {
    return JSON.parse(window.localStorage.getItem(key));
  } catch {
    return null;
  }
};

export const readOptions = () => {
  const chosen = stored(KEY);
  // a switch added after the choices were saved starts on, like the rest did
  if (chosen) return cleanOptions({ ...DEFAULTS, ...chosen });
  const old = cleanOptions(stored(OLD_KEY));
  return { ...DEFAULTS, ...Object.fromEntries(Object.keys(PICKS).map((name) => [name, old[name]])) };
};

export const writeOptions = (options) => {
  try {
    // Nothing is kept for the default, so later additions reach that browser too.
    if (Object.keys(DEFAULTS).every((key) => options[key] === DEFAULTS[key])) {
      window.localStorage.removeItem(KEY);
      window.localStorage.removeItem(OLD_KEY);
    } else window.localStorage.setItem(KEY, JSON.stringify(options));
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
  for (const name of ['comfort', 'touchpaint', 'haptics', 'diagonal']) {
    if (options[name]) dataset[name] = 'on';
    else delete dataset[name];
  }
  // Extra spacing for the extra buttons and panels; the original page has none of it.
  if (SWITCHES.some((key) => options[key])) dataset.roomy = 'on';
  else delete dataset.roomy;
  // Extra toolbar buttons need their own row.
  if (options.palette || options.keys) dataset.tools = 'more';
  else delete dataset.tools;
  setSounds(options.sound);
  setVolume(options.volume);
};

// Switches that go together, added to whatever is already on.
export const BUNDLES = [
  ['Studying', ['extras', 'strength', 'nuts', 'outs', 'matchups', 'verdict', 'odds', 'blockers', 'texture', 'ahead', 'maths', 'glossary', 'tabs']],
  ['Playing', ['drills', 'daily', 'guess', 'quiz', 'scores', 'sound', 'motion', 'tabs']],
  ['On a phone', ['comfort', 'touchpaint', 'phonebar', 'tabs', 'folding', 'haptics', 'swipe']],
  ['Everything', GROUPS.flatMap(([, list]) => list.map(([key]) => key))],
];
export const withBundle = (options, keys) => ({ ...options, ...Object.fromEntries(keys.map((key) => [key, true])) });

export const SETUPS = 8;
export const cleanSetups = (value) => (Array.isArray(value) ? value : [])
  .filter((entry) => typeof entry?.name === 'string' && entry.name)
  .map((entry) => ({ name: entry.name, options: cleanOptions(entry.options) }))
  .slice(0, SETUPS);
export const saveSetup = (list, name, options) =>
  [{ name, options }, ...list.filter((entry) => entry.name !== name)].slice(0, SETUPS);
