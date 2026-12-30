// A spot written out as text, for pasting into a message or notes.
const ORDER = 'AKQJT98765432';
const SYMBOL = { s: '♠', h: '♥', d: '♦', c: '♣' };

// Splits ascending positions into unbroken runs: [0, 1, 2, 5] -> [[0, 2], [5, 5]]
const runs = (positions) => positions.reduce((found, at) => {
  const last = found[found.length - 1];
  if (last && last[1] === at - 1) last[1] = at;
  else found.push([at, at]);
  return found;
}, []);

// The usual shorthand: "88+" is eights or better, "ATs+" is AT suited up to AK suited,
// "A5s-A2s" is every suited ace from five down to two.
export const notation = (hands) => {
  const has = new Set(hands);
  if (has.size === 169) return 'any two cards';
  const parts = [];
  const positions = [...ORDER].map((_, i) => i);

  const pair = (i) => ORDER[i] + ORDER[i];
  for (const [from, to] of runs(positions.filter((i) => has.has(pair(i))))) {
    if (from === to) parts.push(pair(from));
    else parts.push(from === 0 ? `${pair(to)}+` : `${pair(from)}-${pair(to)}`);
  }

  for (const suit of ['s', 'o']) {
    positions.forEach((high) => {
      const hand = (kicker) => ORDER[high] + ORDER[kicker] + suit;
      for (const [from, to] of runs(positions.filter((kicker) => kicker > high && has.has(hand(kicker))))) {
        if (from === to) parts.push(hand(from));
        else parts.push(from === high + 1 ? `${hand(to)}+` : `${hand(from)}-${hand(to)}`);
      }
    });
  }
  return parts.join(', ');
};

const cards = (list) => list.map((card) => card[0] + SYMBOL[card[1]]).join(' ');
const percent = (share) => `${(share * 100).toFixed(1)}%`;

const rows = (list, total) => list
  .filter((row) => row.count > 0)
  .map((row) => `- ${row.label}: ${percent(row.count / total)} (${Number(row.count.toFixed(2))})`);

export const summaryText = ({ hands, combos, hero, board, dead, result, breakdown, link, partial = '', dropped = [], more = [] }) => {
  const count = (n) => String(Number(n.toFixed(2)));
  const lines = [`Opponent range (${count(combos)} combos, ${percent(combos / 1326)}): ${notation(hands)}`];
  if (partial) lines.push(`Only some of the time: ${partial}`);
  if (dropped.length) lines.push(`Left out: ${dropped.map((key) => cards([key.slice(0, 2), key.slice(2)]).replace(' ', '')).join(', ')}`);
  if (hero.length) lines.push(`My hand: ${cards(hero)}`);
  if (board.length) lines.push(`Board: ${cards(board)}`);
  if (dead.length) lines.push(`Dead: ${cards(dead)}`);
  if (result) {
    lines.push(`My equity: ${percent(result.win + result.tie / 2)} (win ${percent(result.win)}, tie ${percent(result.tie)}${result.exact ? '' : ', simulated'})`);
  }
  if (breakdown.made.length && breakdown.total) {
    lines.push('', `How the range hits (${count(breakdown.total)} combos possible):`, ...rows(breakdown.made, breakdown.total));
    const draws = rows(breakdown.draws, breakdown.total);
    if (draws.length) lines.push('Draws:', ...draws);
  }
  if (more.length) lines.push('', ...more);
  lines.push('', link);
  return lines.join('\n');
};

// Reads the shorthand back. Returns the hands it names, and any parts it could not read.
export const parseRange = (text) => {
  const trimmed = text.trim();
  if (/^(any ?two( cards)?|any2|random|100%)$/i.test(trimmed)) return { hands: everyHand(), bad: [] };
  const hands = new Set();
  const bad = [];
  const parts = trimmed.replace(/10/g, 'T').replace(/\s*([-+])\s*/g, '$1').split(/[\s,;]+/).filter(Boolean);
  for (const part of parts) {
    const found = expand(part);
    if (found) found.forEach((hand) => hands.add(hand));
    else bad.push(part);
  }
  return { hands: [...hands], bad };
};

const everyHand = () => [...ORDER].flatMap((a, i) => [...ORDER].slice(i).flatMap((b) => (a === b ? [a + a] : [`${a}${b}s`, `${a}${b}o`])));

// "kqS" -> { high: 1, low: 2, suit: 's' }; suit is '' when not given (both kinds).
const readHand = (word) => {
  const match = /^([AKQJT2-9])([AKQJT2-9])([so]?)$/i.exec(word);
  if (!match) return null;
  const [first, second] = [ORDER.indexOf(match[1].toUpperCase()), ORDER.indexOf(match[2].toUpperCase())];
  const suit = match[3].toLowerCase();
  if (first === second && suit) return null;
  return { high: Math.min(first, second), low: Math.max(first, second), suit };
};

const span = (from, to) => Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => Math.min(from, to) + i);

const expand = (part) => {
  const plus = part.endsWith('+');
  const ends = (plus ? part.slice(0, -1) : part).split('-');
  if (ends.length > 2 || (plus && ends.length > 1)) return null;
  const [a, b] = ends.map(readHand);
  if (!a || (ends.length === 2 && !b)) return null;
  const pair = a.high === a.low;
  if (pair) {
    if (b && b.high !== b.low) return null;
    return span(plus ? 0 : (b || a).high, a.high).map((i) => ORDER[i] + ORDER[i]);
  }
  // Both ends of a dash must share the top card and be the same kind.
  if (b && (b.high === b.low || b.high !== a.high || b.suit !== a.suit)) return null;
  const kickers = span(plus ? a.high + 1 : (b || a).low, a.low);
  return (a.suit ? [a.suit] : ['s', 'o']).flatMap((suit) => kickers.map((k) => ORDER[a.high] + ORDER[k] + suit));
};

// Looser ways of writing hands, turned into ones parseRange already reads. "top" picks the strongest share.
const WORDS = {
  pairs: '22+', broadways: 'ATs+, ATo+, KTs+, KTo+, QTs+, QTo+, JTs, JTo',
  suitedaces: 'A2s+', connectors: 'AKs, KQs, QJs, JTs, T9s, 98s, 87s, 76s, 65s, 54s, 43s, 32s',
};

export const expandShorthand = (text) => text
  .replace(/\bsuited aces\b/gi, 'suitedaces')
  .replace(/\b(pairs|broadways|suitedaces|connectors)\b/gi, (word) => WORDS[word.toLowerCase()])
  // "Ax", "Kxs", "Qxo": every hand with that card on top
  .replace(/(^|[\s,;])([AKQJT2-9])x([so]?)(?=$|[\s,;])/gi, (all, before, rank, suit) => {
    const at = ORDER.indexOf(rank.toUpperCase());
    if (at === ORDER.length - 1) return all;
    return `${before}${ORDER[at]}${ORDER[at + 1]}${suit}-${ORDER[at]}2${suit}`;
  });

// "top 15%" or just "15%" as a share from 0 to 1, or null.
export const topShare = (text) => {
  const match = /^\s*(?:top\s*)?(\d{1,2}(?:\.\d+)?)\s*%\s*$/i.exec(text);
  return match && Number(match[1]) > 0 ? Number(match[1]) / 100 : null;
};
