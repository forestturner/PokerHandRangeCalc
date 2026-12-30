import { describe, it, expect } from 'vitest';
import { findCommands, commandFor } from '../frontend/util/commands.js';
import { GROUPS } from '../frontend/util/options.js';

const commands = ['Random flop', 'Clear range', 'Clear cards', 'Dark theme', 'Range for UTG (13%)', 'Range for HJ (18%)', 'Turn on Range quiz']
  .map((name) => [name, () => {}]);
const names = (list) => list.map(([name]) => name);

describe('command search', () => {
  it('matches every word and puts names that start with the text first', () => {
    expect(names(findCommands(commands, 'range'))).toEqual(['Range for UTG (13%)', 'Range for HJ (18%)', 'Clear range', 'Turn on Range quiz']);
    expect(names(findCommands(commands, 'quiz on'))).toEqual(['Turn on Range quiz']);
    expect(findCommands(commands, '')).toHaveLength(commands.length);
  });

  it('runs the matching command for a shortcut key', () => {
    expect(commandFor(commands, 'R')[0]).toBe('Random flop');
    expect(commandFor(commands, 't')[0]).toBe('Dark theme');
    expect(commandFor(commands, '2')[0]).toBe('Range for HJ (18%)');
    expect(commandFor(commands, 'q')).toBe(null);
  });
});

describe('option groups', () => {
  it('lists every switch once', () => {
    const keys = GROUPS.flatMap(([, list]) => list.map(([key]) => key));
    expect(new Set(keys).size).toBe(keys.length);
  });
});

it('also searches the extra words a command carries', () => {
  const commands = [['Range for BTN (40%)', () => {}, 'Button open position'], ['Random flop', () => {}]];
  expect(findCommands(commands, 'button')).toEqual([commands[0]]);
});
