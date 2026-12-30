import React, { useMemo, useState } from 'react';
import OpponentGrid from './OpponentGrid.jsx';
import { Board } from '../../util/poker_manager.js';
import { POSITIONS } from '../../util/positions.js';
import { grade } from '../../util/quiz.js';
import { readStored, writeStored } from '../../util/stored.js';
import { readRanges } from '../../util/saved_ranges.js';
import { decodeRange } from '../../util/share.js';
import { comboCount } from '../../util/range.js';
import { play } from '../../util/sound.js';

const KEY = 'pokerQuiz';
const PASS = 70; // a score that sounds like a win

const gridFor = (hands) => {
  const board = new Board(13);
  board.grid.flat().forEach((tile) => { tile.selected = hands.includes(tile.string); });
  return board;
};

// Your saved ranges can be quizzed like the seats.
const mine = () => {
  let storage = null;
  try {
    storage = window.localStorage;
  } catch {
    return [];
  }
  const names = new Board(13).grid.flat().map((tile) => tile.string);
  return readRanges(storage).map(({ name, range }) => {
    const picked = decodeRange(range, names.length);
    const hands = names.filter((_, i) => picked?.[i]);
    const combos = hands.reduce((sum, hand) => sum + comboCount(hand), 0);
    return { name, key: `saved:${name}`, meaning: 'your saved range', hands, percent: Math.round((combos / 1326) * 100) };
  }).filter((entry) => entry.hands.length);
};

// The answer drawn over the whole grid. Each square waits a little longer the further it is from
// the top left corner, so with animations on the result sweeps across.
const Answer = ({ result }) => {
  const marks = {};
  ['right', 'missed', 'extra'].forEach((name) => result[name].forEach((hand) => { marks[hand] = name; }));
  return (
    <div className="matrix quiz-answer" role="img"
      aria-label={`Right: ${result.right.join(', ') || 'none'}. Missed: ${result.missed.join(', ') || 'none'}. Not in the range: ${result.extra.join(', ') || 'none'}.`}>
      {new Board(13).grid.flat().map((tile, i) => (
        <span key={tile.string} className={`tile ${marks[tile.string] || ''}`} style={{ '--wait': (i % 13) + Math.floor(i / 13) }}>
          {tile.string}
        </span>
      ))}
    </div>
  );
};

const RangeQuiz = () => {
  const [saved, setSaved] = useState(mine);
  const all = useMemo(() => [...POSITIONS.map((entry) => ({ ...entry, key: entry.name })), ...saved], [saved]);
  const [picking, setPicking] = useState(() => POSITIONS[Math.floor(Math.random() * POSITIONS.length)].name);
  const [picked, setPicked] = useState([]);
  const [result, setResult] = useState(null);
  const [hint, setHint] = useState(false);
  const [shown, setShown] = useState(false); // the answer was asked for, so there is no score
  const [best, setBest] = useState(() => readStored(KEY, {}));
  // The grid changes its tiles in place, so a fresh one is made each time the hands change.
  const board = useMemo(() => gridFor(picked), [picked]);
  const seat = Math.max(0, all.findIndex((entry) => entry.key === picking));
  const { name, key, meaning, percent, hands } = all[seat];
  const played = all.filter((entry) => best[entry.key] !== undefined);

  const start = (next) => {
    setSaved(mine()); // ranges saved since the last round
    setPicking(next);
    setPicked([]);
    setResult(null);
    setHint(false);
    setShown(false);
  };
  const count = (match) => hands.filter(match).length;
  const clue = `${count((h) => h.length === 2)} pairs, ${count((h) => h[2] === 's')} suited and ${count((h) => h[2] === 'o')} offsuit hands.`;
  const reveal = () => {
    setShown(true);
    setResult(grade(hands, hands));
  };
  const check = () => {
    const graded = grade(hands, picked);
    const record = { ...best, [key]: Math.max(graded.score, Number(best[key]) || 0) };
    writeStored(KEY, record);
    setBest(record);
    setResult(graded);
    play(graded.score >= PASS ? 'win' : 'miss');
  };

  return (
    <section className="panel quiz">
      <div className="panel-head">
        <h2>Range quiz</h2>
        {best[key] !== undefined && <span className="guess-streak">Best for {name}: {best[key]}%</span>}
      </div>
      <div className="quick-sets" role="group" aria-label="Seat to be quizzed on">
        {all.map((entry, i) => (
          <button type="button" key={entry.key} aria-pressed={seat === i} onClick={() => start(entry.key)}>{entry.name}</button>
        ))}
      </div>
      <p className="quiz-task">
        Paint the hands for <b>{name}</b>, {meaning.toLowerCase()}. It is about {percent}% of hands.
      </p>
      {result ? (
        <>
          <p className="quiz-score" role="status">{shown ? 'Here it is. No score for this one.' : <><b>{result.score}%</b> match</>}</p>
          {result.score === 100 && !shown && <div className="shower" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>}
          {!shown && <p className="quiz-detail">
            <span><i className="right" /> Right {result.counts.right}</span>
            <span><i className="missed" /> Missed {result.counts.missed}</span>
            <span><i className="extra" /> Not in it {result.counts.extra}</span>
            <small>combos</small>
          </p>}
          <Answer result={result} />
          <div className="quick-sets quiz-actions">
            <button type="button" className="toggle" onClick={() => start(key)}>Try again</button>
            <button type="button" className="toggle" onClick={() => start(all[(seat + 1) % all.length].key)}>Next one</button>
          </div>
        </>
      ) : (
        <>
          <OpponentGrid opponentGrid={board} facts={false}
            updateOGrid={(grid) => setPicked(grid.grid.flat().filter((tile) => tile.selected).map((tile) => tile.string))} />
          <div className="quick-sets quiz-actions">
            <button type="button" className="toggle" disabled={!picked.length} onClick={check}>Check it</button>
            <button type="button" className="toggle" disabled={!picked.length} onClick={() => setPicked([])}>Start over</button>
            <button type="button" className="toggle" aria-pressed={hint} onClick={() => setHint(!hint)}>Hint</button>
            <button type="button" className="toggle" onClick={reveal}>Show me</button>
          </div>
          {hint && <p className="text-note">{clue}</p>}
        </>
      )}
      {played.length > 1 && (
        <p className="quiz-board">Best so far: {played.map((entry) => `${entry.name} ${best[entry.key]}%`).join(' · ')}</p>
      )}
      <p className="text-note">Scored against this page’s rough seat ranges, which are not solver charts.</p>
    </section>
  );
};

export default RangeQuiz;
