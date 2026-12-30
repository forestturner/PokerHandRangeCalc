// Rough starting ranges for a six-handed cash game, written for this page. They are a place to
// begin and adjust, not solver output and not anyone's published chart.
import { parseRange } from './summary.js';
import { comboCount, TOTAL_COMBOS } from './range.js';

const SEATS = [
  ['UTG', 'First to act, opening', '55+, A9s+, A5s-A4s, KTs+, QTs+, JTs, T9s, 98s, AJo+, KQo'],
  ['HJ', 'Hijack, opening', '44+, A7s+, A5s-A2s, K9s+, Q9s+, J9s+, T9s, 98s, 87s, ATo+, KJo+, QJo'],
  ['CO', 'Cutoff, opening', '22+, A2s+, K8s+, Q9s+, J9s+, T8s+, 97s+, 87s, 76s, 65s, A9o+, KTo+, QTo+, JTo'],
  ['BTN', 'Button, opening', '22+, A2s+, K4s+, Q6s+, J7s+, T7s+, 96s+, 86s+, 75s+, 64s+, 54s, A4o+, K8o+, Q9o+, J9o+, T8o+, 98o'],
  ['SB', 'Small blind, raising when folded to', '22+, A2s+, K5s+, Q7s+, J8s+, T8s+, 97s+, 86s+, 75s+, 65s, 54s, A7o+, K9o+, QTo+, JTo'],
  ['BB call', 'Big blind, calling a button raise', '99-22, A9s-A2s, K2s+, Q4s+, J6s+, T6s+, 95s+, 85s+, 74s+, 63s+, 53s+, 43s, ATo-A2o, K7o+, Q8o+, J8o+, T8o+, 97o+, 87o'],
];

export const POSITIONS = SEATS.map(([name, meaning, text]) => {
  const { hands, bad } = parseRange(text);
  const combos = hands.reduce((sum, hand) => sum + comboCount(hand), 0);
  return { name, meaning, text, hands, bad, percent: Math.round((combos / TOTAL_COMBOS) * 100) };
});
