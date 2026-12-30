// Loads index.html and the script it points to, as a visitor would, and fails if the
// card grids don't appear. Usage: node scripts/check-page.mjs [other-bundle.js]
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';

// 169 starting hands in the range grid, plus the 52-card picker. Options add more grids, so only these count.
const EXPECTED_TILES = 169 + 52;
const TIMEOUT_MS = 5000;

const root = fileURLToPath(new URL('../', import.meta.url));
const errors = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on('jsdomError', (error) => errors.push(error.cause?.message ?? error.message));
virtualConsole.on('error', (...args) => errors.push(args.join(' ')));

const { window } = new JSDOM(readFileSync(resolve(root, 'index.html'), 'utf8'), {
  url: 'http://localhost/',
  runScripts: 'outside-only',
  pretendToBeVisual: true,
  virtualConsole,
});

const src = window.document.querySelector('script[src]').getAttribute('src');
const bundle = process.argv[2] ?? resolve(root, src);

try {
  window.eval(readFileSync(bundle, 'utf8'));
} catch (error) {
  errors.push(error.message);
}

const countTiles = () => window.document.querySelectorAll('#main .range-panel .tile, #main .deck .card').length;
const deadline = Date.now() + TIMEOUT_MS;
while (countTiles() < EXPECTED_TILES && errors.length === 0 && Date.now() < deadline) {
  await new Promise((done) => setTimeout(done, 50));
}

const tiles = countTiles();
window.close();

if (tiles !== EXPECTED_TILES || errors.length > 0) {
  console.error(`Page check FAILED for ${bundle}: ${tiles} of ${EXPECTED_TILES} card tiles rendered.`);
  for (const message of errors) console.error(`  ${message}`);
  process.exit(1);
}
console.log(`Page check passed: ${tiles} card tiles rendered from ${bundle}.`);
