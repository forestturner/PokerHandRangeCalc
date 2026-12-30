import React, { useEffect, useRef, useState } from 'react';
import { CardFace } from './CardPicker.jsx';
import { DRILLS, question } from '../../util/drills.js';
import { readStored, writeStored } from '../../util/stored.js';
import { play } from '../../util/sound.js';

const KEY = 'pokerDrills';
const ROUND = 60; // seconds in a timed round
const KINDS = [...DRILLS, ['mixed', 'Mixed']];
const NONE = { streak: 0, best: 0, right: 0, asked: 0, timed: 0 };

const Cards = ({ title, cards }) => (
  <p className="guess-cards">
    <span>{title}</span>
    {cards.map((card) => <b className="slot is-filled" key={card}><CardFace card={card} /></b>)}
  </p>
);

const Drills = () => {
  const [kind, setKind] = useState('name');
  const [asked, setAsked] = useState(() => question('name'));
  const [answer, setAnswer] = useState(null);
  const [scores, setScores] = useState(() => readStored(KEY, {}));
  const [left, setLeft] = useState(null); // seconds left in a timed round, or null
  const [got, setGot] = useState(0);
  const [missed, setMissed] = useState([]);
  const panel = useRef(null);
  const stats = { ...NONE, ...scores[kind] };
  const timing = left !== null && left > 0;

  const save = (change) => {
    const next = { ...scores, [kind]: { ...stats, ...change } };
    writeStored(KEY, next);
    setScores(next);
  };
  const deal = (next) => {
    setAsked(question(next));
    setAnswer(null);
    // keeps the number keys working once the button that had focus has gone
    panel.current?.focus({ preventScroll: true });
    play('card');
  };
  const ask = (next) => {
    setKind(next);
    setLeft(null);
    deal(next);
  };
  const startRound = () => {
    setGot(0);
    setLeft(ROUND);
    deal(kind);
  };
  const pick = (choice) => {
    const good = choice === asked.right;
    const streak = good ? stats.streak + 1 : 0;
    const inRound = good && timing ? got + 1 : got;
    save({ streak, best: Math.max(stats.best, streak), right: stats.right + (good ? 1 : 0), asked: stats.asked + 1, timed: Math.max(stats.timed, inRound) });
    setAnswer(choice);
    setGot(inRound);
    if (!good) setMissed((list) => [{ ask: asked.ask, right: asked.right, gave: choice, why: asked.why }, ...list].slice(0, 5));
    play(good ? 'win' : 'miss');
  };

  useEffect(() => {
    if (!timing) return undefined;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left, timing]);
  // In a timed round a right answer moves on by itself; a wrong one waits to be read.
  useEffect(() => {
    if (!timing || answer !== asked.right) return undefined;
    const timer = setTimeout(() => deal(kind), 500);
    return () => clearTimeout(timer);
  }, [answer, timing]);

  const keys = (e) => {
    const choice = asked.options[Number(e.key) - 1];
    if (!choice || answer !== null || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    e.stopPropagation(); // so the page's own number shortcuts leave this alone
    pick(choice);
  };

  return (
    <section className="panel guess drills" ref={panel} tabIndex={-1} onKeyDown={keys}>
      <div className="panel-head">
        <h2>Drills</h2>
        <span className="guess-streak">{timing ? `${left}s · ${got} right` : `Streak ${stats.streak} · Best ${stats.best}`}</span>
      </div>
      <div className="quick-sets" role="group" aria-label="Which drill">
        {KINDS.map(([key, name]) => (
          <button type="button" key={key} aria-pressed={kind === key} onClick={() => ask(key)}>{name}</button>
        ))}
      </div>
      {asked.hole && <Cards title={asked.other ? 'First' : 'You hold'} cards={asked.hole} />}
      {asked.other && <Cards title="Second" cards={asked.other} />}
      {asked.board && <Cards title="Board" cards={asked.board} />}
      <p className="drill-ask">{asked.ask}</p>
      <div className="drill-choices" role="group" aria-label="Answers. Number keys pick one.">
        {asked.options.map((choice) => (
          <button type="button" key={choice} className={answer && choice === asked.right ? 'is-right' : answer === choice ? 'is-wrong' : undefined}
            disabled={answer !== null || left === 0} onClick={() => pick(choice)}>{choice}</button>
        ))}
      </div>
      {answer !== null && (
        <div role="status" className="drill-result">
          <b>{answer === asked.right ? 'Right' : `No, it is ${asked.right}`}</b>
          {left !== 0 && <button type="button" className="toggle" autoFocus onClick={() => deal(kind)}>Next</button>}
          <p>{asked.why}</p>
        </div>
      )}
      {left === 0 && <p role="status" className="drill-over"><b>Time.</b> {got} right in {ROUND} seconds. Best {stats.timed}.</p>}
      <button type="button" className="toggle" onClick={timing ? () => ask(kind) : startRound}>{timing ? 'Stop the clock' : '60-second round'}</button>
      {missed.length > 0 && (
        <details className="drill-missed">
          <summary>Ones you missed ({missed.length})</summary>
          <ul>
            {missed.map((one, i) => <li key={i}><b>{one.ask}</b> You said {one.gave}; it is {one.right}. {one.why}</li>)}
          </ul>
        </details>
      )}
      {stats.asked > 0 && <p className="text-note">{stats.right} right out of {stats.asked}.</p>}
    </section>
  );
};

export default Drills;
