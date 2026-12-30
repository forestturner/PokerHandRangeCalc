export const TERMS = [
  ['Blockers', 'Cards you hold that make some of their hands less likely.'],
  ['Board', 'The shared cards: the flop, turn and river.'],
  ['Broadway', 'Any card from ten to ace.'],
  ['Combo', 'One exact pair of cards. AK comes in 16 combos, a pair in 6.'],
  ['Connectors', 'Two cards next to each other in rank, such as 87.'],
  ['Dead cards', 'Cards known to be gone, so nobody can hold them.'],
  ['Draw', 'A hand that needs another card to become strong.'],
  ['Equity', 'Your share of the pot on average if all the cards were dealt now.'],
  ['Flop', 'The first three shared cards.'],
  ['Gutshot', 'A straight draw that only one rank completes.'],
  ['Implied odds', 'What you expect to win on later streets if your card comes.'],
  ['Nuts', 'The best possible hand on this board.'],
  ['Offsuit', 'Two cards of different suits, written with an o.'],
  ['Open-ended', 'A straight draw that two ranks complete.'],
  ['Outs', 'Cards that would improve your hand.'],
  ['Overpair', 'A pocket pair higher than every board card.'],
  ['Pot odds', 'The price of a call compared with what is in the pot.'],
  ['Range', 'All the hands a player could have here.'],
  ['River', 'The fifth and last shared card.'],
  ['Set', 'Three of a kind made with a pocket pair.'],
  ['SPR', 'Stack to pot ratio: how much is behind compared with the pot.'],
  ['Suited', 'Two cards of the same suit, written with an s.'],
  ['Turn', 'The fourth shared card.'],
];

export const findTerms = (text) => {
  const wanted = text.trim().toLowerCase();
  return TERMS.filter(([term, meaning]) => !wanted || `${term} ${meaning}`.toLowerCase().includes(wanted));
};
