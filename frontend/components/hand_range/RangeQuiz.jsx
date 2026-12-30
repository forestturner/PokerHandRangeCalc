import React, { useMemo, useState } from 'react';
import OpponentGrid from './OpponentGrid.jsx';
import { Board } from '../../util/poker_manager.js';
import { POSITIONS } from '../../util/positions.js';
import { grade } from '../../util/quiz.js';
import { readStored, writeStored } from '../../util/stored.js';
import { play } from '../../util/sound.js';

const KEY = 'pokerQuiz';
const PASS = 70; // a score that sounds like a win

const gridFor = (hands) => {
  const board = new Board(13);
  board.grid.flat().forEach((tile) => { tile.selected = hands.includes(tile.string); });
  return board;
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
  const [seat, setSeat] = useState(() => Math.floor(Math.random() * POSITIONS.length));
  const [picked, setPicked] = useState([]);
  const [result, setResult] = useState(null);
  const [best, setBest] = useState(() => readStored(KEY, {}));
  // The grid changes its tiles in place, so a fresh one is made each time the hands change.
  const board = useMemo(() => gridFor(picked), [picked]);
  const { name, meaning, percent, hands } = POSITIONS[seat];

  const start = (next) => {
    setSeat(next);
    setPicked([]);
    setResult(null);
  };
  const check = () => {
    const graded = grade(hands, picked);
    const record = { ...best, [name]: Math.max(graded.score, Number(best[name]) || 0) };
    writeStored(KEY, record);
    setBest(record);
    setResult(graded);
    play(graded.score >= PASS ? 'win' : 'miss');
  };

  return (
    <section className="panel quiz">
      <div className="panel-head">
        <h2>Range quiz</h2>
        {best[name] !== undefined && <span className="guess-streak">Best for {name}: {best[name]}%</span>}
      </div>
      <div className="quick-sets" role="group" aria-label="Seat to be quizzed on">
        {POSITIONS.map((entry, i) => (
          <button type="button" key={entry.name} aria-pressed={seat === i} onClick={() => start(i)}>{entry.name}</button>
        ))}
      </div>
      <p className="quiz-task">
        Paint the hands for <b>{name}</b>, {meaning.toLowerCase()}. It is about {percent}% of hands.
      </p>
      {result ? (
        <>
          <p className="quiz-score" role="status"><b>{result.score}%</b> match</p>
          <p className="quiz-detail">
            <span><i className="right" /> Right {result.counts.right}</span>
            <span><i className="missed" /> Missed {result.counts.missed}</span>
            <span><i className="extra" /> Not in it {result.counts.extra}</span>
            <small>combos</small>
          </p>
          <Answer result={result} />
          <div className="quick-sets quiz-actions">
            <button type="button" className="toggle" onClick={() => start(seat)}>Try again</button>
            <button type="button" className="toggle" onClick={() => start((seat + 1) % POSITIONS.length)}>Next seat</button>
          </div>
        </>
      ) : (
        <>
          <OpponentGrid opponentGrid={board}
            updateOGrid={(grid) => setPicked(grid.grid.flat().filter((tile) => tile.selected).map((tile) => tile.string))} />
          <div className="quick-sets quiz-actions">
            <button type="button" className="toggle" disabled={!picked.length} onClick={check}>Check it</button>
            <button type="button" className="toggle" disabled={!picked.length} onClick={() => setPicked([])}>Start over</button>
          </div>
        </>
      )}
      <p className="text-note">Scored against this page’s rough seat ranges, which are not solver charts.</p>
    </section>
  );
};

export default RangeQuiz;
