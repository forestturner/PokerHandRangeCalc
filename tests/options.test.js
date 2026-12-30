import { describe, it, expect } from 'vitest';
import { BASE, cleanOptions, onCount } from '../frontend/util/options.js';
import { soundFor } from '../frontend/util/sound.js';

describe('options', () => {
  it('starts with everything off', () => {
    expect(onCount(BASE)).toBe(0);
    expect(cleanOptions(null)).toEqual(BASE);
  });

  it('keeps only choices this version knows', () => {
    const options = cleanOptions({ buttons: 'raised', look: 'nope', sound: true, other: true });
    expect(options).toEqual({ ...BASE, buttons: 'raised', sound: true });
    expect(onCount(options)).toBe(2);
  });
});

describe('sounds', () => {
  const button = (attributes) => ({
    closest: () => ({
      disabled: Boolean(attributes.disabled),
      getAttribute: () => null,
      classList: { contains: (name) => name === attributes.name },
    }),
  });

  it('picks a sound by the kind of control', () => {
    expect(soundFor(button({ name: 'tile' }))).toBe('chip');
    expect(soundFor(button({ name: 'card' }))).toBe('card');
    expect(soundFor(button({}))).toBe('tap');
  });

  it('stays quiet for disabled controls and plain page', () => {
    expect(soundFor(button({ disabled: true }))).toBe(null);
    expect(soundFor({ closest: () => null })).toBe(null);
  });
});
