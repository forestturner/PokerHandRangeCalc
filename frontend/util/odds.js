// The price of a call. "bet" is their bet as a share of the pot, so 0.5 is a half-pot bet: you put
// in the bet to win a pot that will then hold the pot, their bet and your call.
export const needed = (bet) => (bet > 0 ? bet / (1 + 2 * bet) : 0);

export const BETS = [[0.25, '¼ pot'], [0.5, '½ pot'], [2 / 3, '⅔ pot'], [1, 'Pot'], [2, '2× pot']];

// "margin" allows for equity that was simulated rather than counted.
export const advice = (equity, bet, margin = 0.005) => {
  const price = needed(bet);
  if (Math.abs(equity - price) <= margin) return 'even';
  return equity > price ? 'call' : 'fold';
};

// "Getting 3 to 1": what you stand to win for each one you put in.
export const ratio = (bet) => (bet > 0 ? (1 + bet) / bet : 0);

// What calling is worth on average, in the same units as the pot and the bet.
export const value = (equity, bet, pot = 1) => equity * (pot + 2 * bet) - bet;

// When the price is wrong now, how much more you would have to win on later streets.
export const implied = (equity, bet, pot = 1) => (equity > 0 ? Math.max(0, bet / equity - pot - 2 * bet) : Infinity);
