// Every game's record in one list. "read" returns what is stored under a key, or the fallback.
import { cleanStats } from './guess.js';
import { DRILLS } from './drills.js';

export const SCORE_KEYS = ['pokerGuess', 'pokerDrills', 'pokerQuiz', 'pokerDailyDays'];

export const scoreRows = (read) => {
  const rows = [];
  const guess = cleanStats(read('pokerGuess', null));
  if (guess.played) rows.push(['Guess the equity', `${guess.played} played, off by ${(guess.missed / guess.played).toFixed(1)} on average, best streak ${guess.best}`]);
  const drills = read('pokerDrills', {});
  for (const [key, name] of [...DRILLS, ['mixed', 'Mixed']]) {
    const one = drills[key];
    if (one?.asked) rows.push([name, `${one.right} of ${one.asked} right, best streak ${one.best}${one.timed ? `, ${one.timed} in a minute` : ''}`]);
  }
  const quiz = Object.entries(read('pokerQuiz', {}));
  if (quiz.length) rows.push(['Range quiz', quiz.map(([name, score]) => `${name.replace('saved:', '')} ${score}%`).join(', ')]);
  const days = Object.values(read('pokerDailyDays', {}));
  if (days.length) rows.push(['Daily five', `${days.length} ${days.length === 1 ? 'day' : 'days'}, ${days.reduce((a, b) => a + b, 0)} of ${days.length * 5} close`]);
  return rows;
};
