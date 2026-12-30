// Keeps a spot in the address bar as #/?r=<range>&h=<your hand>&b=<board>&d=<dead>.
// The range is one bit per grid square (169 bits), written as URL-safe base64.
const CARD = /^[AKQJT2-9][shdc]$/;

export const encodeRange = (tiles) => {
  if (!tiles.some((tile) => tile.selected)) return '';
  const bytes = new Array(Math.ceil(tiles.length / 8)).fill(0);
  tiles.forEach((tile, i) => { if (tile.selected) bytes[i >> 3] |= 1 << (i % 8); });
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

// Returns a true/false per square, or null if the text isn't a range.
export const decodeRange = (text, size) => {
  if (!/^[A-Za-z0-9_-]+$/.test(text || '') || text.length !== Math.ceil((Math.ceil(size / 8) * 4) / 3)) return null;
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return Array.from({ length: size }, (_, i) => Boolean(binary.charCodeAt(i >> 3) & (1 << (i % 8))));
};

export const toHash = ({ range, hero = [], board, dead }) => {
  const parts = [['r', range], ['h', hero.join('')], ['b', board.join('')], ['d', dead.join('')]]
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${value}`);
  return parts.length ? `#/?${parts.join('&')}` : '#/';
};

// Anything unreadable or repeated is dropped, so a damaged link still opens the page.
export const fromHash = (hash) => {
  const params = new URLSearchParams(hash.split('?')[1] || '');
  const used = new Set();
  const cards = (key, limit) => (params.get(key) || '').match(/../g)?.filter((card) => {
    if (!CARD.test(card) || used.has(card)) return false;
    used.add(card);
    return true;
  }).slice(0, limit) || [];
  return { range: params.get('r') || '', hero: cards('h', 2), board: cards('b', 5), dead: cards('d', 52) };
};
