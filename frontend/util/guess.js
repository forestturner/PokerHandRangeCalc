// The guess-your-equity game: deals a spot, works out the answer and keeps score.
import { POSITIONS } from './positions.js';
import { combosOf } from './weights.js';
import { equity, share, random } from './equity.js';

export const CLOSE = 10; // a guess this many points out, or fewer, keeps the streak going

const DECK = [...'AKQJT98765432'].flatMap((rank) => [...'shdc'].map((suit) => rank + suit));
const PLAYED = POSITIONS.find((seat) => seat.name === 'BB call').hands.flatMap(combosOf);

const any = (list, random) => list[Math.floor(random() * list.length)];

// Your hand comes from hands people actually play; most spots are on the flop.
export const dealSpot = (random = Math.random) => {
  const seat = any(POSITIONS, random);
  const hero = [...any(PLAYED, random)];
  const street = random();
  const size = street < 0.2 ? 0 : street < 0.8 ? 3 : 4;
  const left = DECK.filter((card) => !hero.includes(card));
  const board = Array.from({ length: size }, () => left.splice(Math.floor(random() * left.length), 1)[0]);
  return { seat, hero, board };
};

// Your equity in percent against every hand the seat would have.
export const solve = ({ seat, hero, board }) =>
  share(equity(hero, seat.hands.flatMap(combosOf), board, [], 40000)) * 100;

export const verdict = (miss) => {
  if (miss <= 3) return 'Spot on';
  if (miss <= CLOSE) return 'Close';
  if (miss <= 20) return 'Not far';
  return 'Way off';
};

const count = (value) => (Number.isFinite(value) && value >= 0 ? value : 0);
export const cleanStats = (value) =>
  Object.fromEntries(['played', 'missed', 'streak', 'best'].map((key) => [key, count(value?.[key])]));

export const addGuess = (stats, miss) => {
  const streak = miss <= CLOSE ? stats.streak + 1 : 0;
  return { played: stats.played + 1, missed: stats.missed + miss, streak, best: Math.max(stats.best, streak) };
};

// Daily five: the same five spots for everyone on a given day.
export const DAILY = 5;

// The date as this computer sees it, as YYYY-MM-DD.
export const today = (now = new Date()) =>
  [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');

export const dailySpots = (date) => {
  const next = random(Number(date.replaceAll('-', '')));
  return Array.from({ length: DAILY }, () => dealSpot(next));
};

export const shareText = (date, misses, link = '') => {
  const marks = misses.map((miss) => (miss <= CLOSE ? '🟩' : miss <= 20 ? '🟨' : '🟥')).join('');
  return `Equity daily five ${date}: ${misses.filter((miss) => miss <= CLOSE).length}/${misses.length} ${marks}${link && `\n${link}`}`;
};

// Days played in a row, counting back from "date". "days" is keyed by YYYY-MM-DD.
export const dayStreak = (days, date) => {
  const [year, month, day] = date.split('-').map(Number);
  let streak = 0;
  while (today(new Date(year, month - 1, day - streak)) in days) streak += 1;
  return streak;
};
