import React, { useState } from 'react';
import { CardFace } from './CardPicker.jsx';
import Tween from './Tween.jsx';
import { dealSpot, solve, verdict, cleanStats, addGuess, CLOSE } from '../../util/guess.js';
import { readStored, writeStored } from '../../util/stored.js';
import { play } from '../../util/sound.js';

const KEY = 'pokerGuess';
const percent = (value) => `${value.toFixed(1)}%`;

const Cards = ({ title, cards }) => (
  <p className="guess-cards">
    <span>{title}</span>
    {cards.map((card) => <b className="slot is-filled" key={card}><CardFace card={card} /></b>)}
  </p>
);

const GuessGame = () => {
  const [spot, setSpot] = useState(() => dealSpot());
  const [guess, setGuess] = useState(50);
  const [answer, setAnswer] = useState(null);
  const [stats, setStats] = useState(() => cleanStats(readStored(KEY, null)));

  const lockIn = () => {
    const actual = solve(spot);
    const miss = Math.abs(actual - guess);
    const next = addGuess(stats, miss);
    writeStored(KEY, next);
    setStats(next);
    setAnswer({ actual, miss });
    play(miss <= CLOSE ? 'win' : 'miss');
  };
  const dealNext = () => {
    setSpot(dealSpot());
    setGuess(50);
    setAnswer(null);
    play('card');
  };

  const good = answer && answer.miss <= CLOSE;

  return (
    <section className="panel guess">
      <div className="panel-head">
        <h2>Guess the equity</h2>
        <span className="guess-streak">Streak {stats.streak} · Best {stats.best}</span>
      </div>
      <div className="guess-spot" key={spot.hero.concat(spot.board).join()}>
        <Cards title="You hold" cards={spot.hero} />
        {spot.board.length ? <Cards title="Board" cards={spot.board} /> : <p className="guess-cards"><span>Board</span> none yet, before the flop</p>}
      </div>
      <p className="guess-against">
        Against: {spot.seat.name}, {spot.seat.meaning.toLowerCase()} (about {spot.seat.percent}% of hands, a rough range)
      </p>
      {answer ? (
        <div className={good ? 'guess-answer is-good' : 'guess-answer'} role="status">
          <p className="guess-verdict">{verdict(answer.miss)}</p>
          <p>You said {guess}%. It is <b><Tween value={answer.actual} format={percent} /></b>, {Math.round(answer.miss)} points out.</p>
          {good && (
            <span className="burst" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--turn': `${i * 30}deg` }} />)}
            </span>
          )}
          <button type="button" className="toggle" onClick={dealNext} autoFocus>Next hand</button>
        </div>
      ) : (
        <>
          <label className="guess-slider">
            <span>Your guess <b>{guess}%</b></span>
            <input type="range" min="0" max="100" value={guess} onKeyDown={(e) => { if (e.key === 'Enter') lockIn(); }} onChange={(e) => setGuess(Number(e.target.value))} />
          </label>
          <button type="button" className="toggle" onClick={lockIn}>Lock it in</button>
        </>
      )}
      {stats.played > 0 && (
        <p className="text-note">
          {stats.played} {stats.played === 1 ? 'guess' : 'guesses'}, {(stats.missed / stats.played).toFixed(1)} points out on average.
          Within {CLOSE} keeps the streak.
        </p>
      )}
    </section>
  );
};

export default GuessGame;
