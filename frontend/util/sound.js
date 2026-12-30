// Small sounds made on the spot with the Web Audio API, so there are no audio files to load.
let context = null;
let noise = null;
let listening = false;
let last = 0;
let level = 1;
export const setVolume = (name) => { level = { quiet: 0.35, loud: 2.4 }[name] ?? 1; };

const audio = () => {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;
  if (!context) {
    context = new Context();
    noise = context.createBuffer(1, context.sampleRate / 4, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  if (context.state === 'suspended') context.resume();
  return context;
};

// A level that starts at "peak" and dies away over "length" seconds.
const envelope = (ctx, at, peak, length) => {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(peak * level, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(ctx.destination);
  return gain;
};

const tone = (ctx, frequency, peak, length, delay = 0) => {
  const at = ctx.currentTime + delay;
  const source = ctx.createOscillator();
  source.frequency.setValueAtTime(frequency, at);
  source.connect(envelope(ctx, at, peak, length));
  source.start(at);
  source.stop(at + length);
};

const hiss = (ctx, from, to, peak, length) => {
  const at = ctx.currentTime;
  const source = ctx.createBufferSource();
  source.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + length);
  source.connect(filter);
  filter.connect(envelope(ctx, at, peak, length));
  source.start(at);
  source.stop(at + length);
};

const SOUNDS = {
  tap: (ctx) => tone(ctx, 620, 0.06, 0.04),
  chip: (ctx) => { hiss(ctx, 3800, 3200, 0.12, 0.03); tone(ctx, 2150, 0.05, 0.05); tone(ctx, 3420, 0.03, 0.04); },
  card: (ctx) => hiss(ctx, 2600, 900, 0.14, 0.09),
  win: (ctx) => [660, 880, 1320].forEach((note, i) => tone(ctx, note, 0.07, 0.14, i * 0.08)),
  miss: (ctx) => [330, 247].forEach((note, i) => tone(ctx, note, 0.07, 0.16, i * 0.11)),
};

// Does nothing unless sounds are switched on.
export const play = (name) => {
  if (!listening) return;
  const ctx = audio();
  if (ctx) SOUNDS[name](ctx);
};

// Which sound a control makes, or null for one that should stay quiet.
export const soundFor = (element) => {
  const control = element?.closest?.('button, input[type="checkbox"]');
  if (!control || control.disabled || control.getAttribute('aria-disabled') === 'true') return null;
  if (control.classList.contains('tile')) return 'chip';
  if (control.classList.contains('card') || control.classList.contains('slot')) return 'card';
  return 'tap';
};

const press = (element) => {
  const name = soundFor(element);
  if (!name) return;
  play(name);
  // Chrome complains about a buzz before the page has had its first real tap.
  if (window.navigator.userActivation?.hasBeenActive !== false) window.navigator.vibrate?.(8);
};

const down = (e) => { if (e.button === 0) press(e.target); };
// A keyboard press arrives as a click with no pointer behind it.
const click = (e) => { if (e.detail === 0) press(e.target); else audio(); };
// Dragging across the grid ticks for each new square.
const over = (e) => {
  if (e.buttons !== 1 || soundFor(e.target) !== 'chip' || e.timeStamp - last < 40) return;
  last = e.timeStamp;
  press(e.target);
};

export const setSounds = (on) => {
  if (Boolean(on) === listening) return;
  listening = Boolean(on);
  const change = listening ? 'addEventListener' : 'removeEventListener';
  document[change]('pointerdown', down, true);
  document[change]('click', click, true);
  document[change]('pointerover', over, true);
};
