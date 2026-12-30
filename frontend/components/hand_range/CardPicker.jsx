import React, { useState } from 'react';
import { LIMIT, parseCards, addCards, randomFlop, cardName } from '../../util/cards.js';
import useArrowKeys from './useArrowKeys.js';
import CardTools from './CardTools.jsx';

const RANKS = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
const SUITS = [['s', '♠', 'spades'], ['h', '♥', 'hearts'], ['d', '♦', 'diamonds'], ['c', '♣', 'clubs']];
const SYMBOL = Object.fromEntries(SUITS.map(([suit, symbol]) => [suit, symbol]));
const STREETS = ['Flop', 'Flop', 'Flop', 'Turn', 'River'];
const MODES = [['hero', 'My hand'], ['board', 'Board'], ['dead', 'Dead cards']];
const PLACE = { hero: ', in your hand', board: ', on the board', dead: ', dead' };

export const CardFace = ({ card }) => (
  <span className={`suit-${card[1]}`}>{card[0]}{SYMBOL[card[1]]}</span>
);

const Slots = ({ title, labels, cards, onRemove }) => (
  <div className="slot-group">
    <h3>{title}</h3>
    <div className="slots">
      {labels.map((label, i) => (
        <button
          type="button"
          key={i}
          className={cards[i] ? 'slot is-filled' : 'slot'}
          disabled={!cards[i]}
          aria-label={cards[i] ? `Remove ${cardName(cards[i])} from ${title.toLowerCase()}` : `${title} ${label}: empty`}
          onClick={() => onRemove(cards[i])}
        >
          {cards[i] ? <CardFace card={cards[i]} /> : <small>{label}</small>}
        </button>
      ))}
    </div>
  </div>
);

// Colour for a next card: how far its equity is from the equity now. The strongest tint is the
// biggest change in this spot, but never less than 10 points, so tiny swings stay pale.
const heat = (value, now, widest) => {
  const change = value - now;
  const strength = Math.round((Math.abs(change) / Math.max(widest, 0.1)) * 100);
  return { '--pole': change > 0 ? 'var(--up)' : 'var(--down)', '--strength': `${strength}%` };
};

const CardPicker = ({ hero, board, dead, onChange, next, now, tools }) => {
  const [mode, setMode] = useState('board');
  const [typed, setTyped] = useState('');
  const [problem, setProblem] = useState('');
  const keys = useArrowKeys(13);
  const groups = { hero, board, dead };
  const widest = next && now !== null ? Math.max(0, ...Object.values(next).map((value) => Math.abs(value - now))) : 0;
  const full = groups[mode].length >= LIMIT[mode];
  const placeOf = (card) => Object.keys(groups).find((name) => groups[name].includes(card));
  const update = (next) => onChange(next.board, next.dead, next.hero);

  const toggle = (card) => {
    const place = placeOf(card);
    if (place) return update({ ...groups, [place]: groups[place].filter((c) => c !== card) });
    if (full) return;
    update({ ...groups, [mode]: [...groups[mode], card] });
    if (mode === 'hero' && hero.length === 1) setMode('board'); // hand complete, carry on to the board
  };

  const addTyped = (e) => {
    e.preventDefault();
    const { cards, bad } = parseCards(typed);
    const { groups: added, skipped } = addCards(groups, mode, cards);
    update(added);
    if (mode === 'hero' && added.hero.length === 2) setMode('board');
    // Whatever could not be read stays in the box to be corrected.
    setTyped(bad.join(' '));
    setProblem([
      bad.length ? `Not a card: ${bad.join(', ')}. Write rank then suit, like Ah or Td.` : '',
      skipped.length ? `No room or already used: ${skipped.join(', ')}.` : '',
    ].join(' ').trim());
  };

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Cards</h2>
        <button type="button" className="link-button push-right"
          onClick={() => update({ ...groups, board: randomFlop([...hero, ...dead]) })}>
          Random flop
        </button>
        <button type="button" className="link-button" disabled={!hero.length && !board.length && !dead.length}
          onClick={() => onChange([], [], [])}>
          Clear cards
        </button>
      </div>

      <div className="slot-groups">
        <Slots title="My hand" labels={['Card', 'Card']} cards={hero} onRemove={toggle} />
        <Slots title="Board" labels={STREETS} cards={board} onRemove={toggle} />
      </div>

      <div className="mode" role="group" aria-label="Clicking a card adds it to">
        <span>Add cards to</span>
        {MODES.map(([value, label]) => (
          <button type="button" key={value} aria-pressed={mode === value} onClick={() => setMode(value)}>
            {label}
          </button>
        ))}
        <form className="type-cards" onSubmit={addTyped}>
          <input aria-label="Type cards to add" placeholder="or type: Ah 7d" value={typed}
            autoCapitalize="off" autoComplete="off" spellCheck={false}
            onChange={(e) => { setTyped(e.target.value); setProblem(''); }} />
        </form>
      </div>
      {problem && <p className="type-problem" role="alert">{problem}</p>}
      {tools && <CardTools hero={hero} board={board} dead={dead} onChange={onChange} />}

      <div className={next ? 'deck is-heat' : 'deck'} role="group" aria-label="Deck. Arrow keys move, Space picks." {...keys.container}>
        {SUITS.map(([suit, symbol, name], row) => RANKS.map((rank, column) => {
          const card = rank + suit;
          const where = placeOf(card);
          const value = !where && next && now !== null ? next[card] : undefined;
          return (
            <button
              type="button"
              key={card}
              className={`card suit-${suit}${where ? ` on-${where}` : ''}${value === undefined ? '' : ' has-heat'}`}
              style={value === undefined ? undefined : heat(value, now, widest)}
              aria-label={`${rank} of ${name}${PLACE[where] || ''}${value === undefined ? '' : `, ${Math.round(value * 100)}% if it comes next`}`}
              aria-pressed={Boolean(where)}
              aria-disabled={!where && full}
              {...keys.item(row * RANKS.length + column)}
              onClick={() => toggle(card)}
            >
              {rank}<i>{symbol}</i>
              {value !== undefined && <em>{Math.round(value * 100)}</em>}
            </button>
          );
        }))}
      </div>

      {dead.length > 0 && (
        <p className="dead-list">Dead: {dead.map((card) => <CardFace card={card} key={card} />)}</p>
      )}
    </section>
  );
};

export default CardPicker;
