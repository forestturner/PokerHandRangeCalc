import React, { useState } from 'react';
import { CardFace } from './CardPicker.jsx';
import { DAILY, today, dailySpots, shareText, solve, verdict, CLOSE } from '../../util/guess.js';
import { readStored, writeStored } from '../../util/stored.js';
import { play } from '../../util/sound.js';

const KEY = 'pokerDaily';

const Cards = ({ cards }) => cards.map((card) => <b className="slot is-filled" key={card}><CardFace card={card} /></b>);

const DailyFive = () => {
  const [date] = useState(() => today());
  const [spots] = useState(() => dailySpots(date));
  // how far out each answer so far was; kept until tomorrow
  const [misses, setMisses] = useState(() => {
    const saved = readStored(KEY, null);
    return saved?.date === date && Array.isArray(saved.misses) ? saved.misses.slice(0, DAILY) : [];
  });
  const [guess, setGuess] = useState(50);
  const [shown, setShown] = useState(null); // the answer to the spot just played
  const [copied, setCopied] = useState('');

  const at = shown ? misses.length - 1 : misses.length;
  const spot = spots[at];
  const done = !shown && misses.length >= DAILY;

  const lockIn = () => {
    const actual = solve(spot);
    const miss = Math.abs(actual - guess);
    const next = [...misses, miss];
    writeStored(KEY, { date, misses: next });
    setMisses(next);
    setShown({ actual, miss, guess });
    play(miss <= CLOSE ? 'win' : 'miss');
  };
  const goOn = () => {
    setShown(null);
    setGuess(50);
    play('card');
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareText(date, misses));
      setCopied('Copied');
    } catch {
      setCopied('Select the line above and copy it');
    }
  };

  return (
    <section className="panel guess daily">
      <div className="panel-head">
        <h2>Daily five</h2>
        <span className="guess-streak">{date}</span>
      </div>
      <p className="dots" aria-label={`${misses.length} of ${DAILY} played`}>
        {Array.from({ length: DAILY }, (_, i) => (
          <i key={i} className={misses[i] === undefined ? '' : misses[i] <= CLOSE ? 'is-hit' : 'is-miss'} />
        ))}
      </p>
      {done ? (
        <>
          <p className="guess-verdict">{misses.filter((miss) => miss <= CLOSE).length} of {DAILY} close</p>
          <p className="daily-share">{shareText(date, misses)}</p>
          <button type="button" className="toggle" onClick={copy}>Copy result</button> <span role="status">{copied}</span>
          <p className="text-note">Five new spots tomorrow.</p>
        </>
      ) : (
        <>
          <div className="guess-spot">
            <p className="guess-cards"><span>You hold</span><Cards cards={spot.hero} /></p>
            <p className="guess-cards"><span>Board</span>{spot.board.length ? <Cards cards={spot.board} /> : ' none yet'}</p>
          </div>
          <p className="guess-against">
            Against: {spot.seat.name}, {spot.seat.meaning.toLowerCase()} (about {spot.seat.percent}% of hands, a rough range)
          </p>
          {shown ? (
            <div className={shown.miss <= CLOSE ? 'guess-answer is-good' : 'guess-answer'} role="status">
              <p className="guess-verdict">{verdict(shown.miss)}</p>
              <p>You said {shown.guess}%. It is <b>{shown.actual.toFixed(1)}%</b>.</p>
              <button type="button" className="toggle" onClick={goOn} autoFocus>
                {misses.length >= DAILY ? 'See your result' : 'Next'}
              </button>
            </div>
          ) : (
            <>
              <label className="guess-slider">
                <span>Your guess <b>{guess}%</b></span>
                <input type="range" min="0" max="100" value={guess} onChange={(e) => setGuess(Number(e.target.value))} />
              </label>
              <button type="button" className="toggle" onClick={lockIn}>Lock it in</button>
            </>
          )}
        </>
      )}
    </section>
  );
};

export default DailyFive;
