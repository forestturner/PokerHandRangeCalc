import React, { useEffect, useState } from 'react';
import { CardFace } from './CardPicker.jsx';
import { DAILY, today, dailySpots, shareText, solve, verdict, dayStreak, CLOSE } from '../../util/guess.js';
import { readStored, writeStored } from '../../util/stored.js';
import { play } from '../../util/sound.js';

const KEY = 'pokerDaily';

const Cards = ({ cards }) => cards.map((card) => <b className="slot is-filled" key={card}><CardFace card={card} /></b>);

const Day = ({ date }) => {
  const [spots] = useState(() => dailySpots(date));
  // how far out each answer so far was; kept until tomorrow
  const [misses, setMisses] = useState(() => {
    const saved = readStored(KEY, null);
    return saved?.date === date && Array.isArray(saved.misses) ? saved.misses.slice(0, DAILY) : [];
  });
  const [answers, setAnswers] = useState(() => {
    const saved = readStored(KEY, null);
    return saved?.date === date && Array.isArray(saved.answers) ? saved.answers : [];
  });
  const [days, setDays] = useState(() => readStored('pokerDailyDays', {}));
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
    const record = [...answers, { guess, actual }];
    writeStored(KEY, { date, misses: next, answers: record });
    setMisses(next);
    setAnswers(record);
    if (next.length >= DAILY) {
      const played = { ...days, [date]: next.filter((one) => one <= CLOSE).length };
      writeStored('pokerDailyDays', played);
      setDays(played);
    }
    setShown({ actual, miss, guess });
    play(miss <= CLOSE ? 'win' : 'miss');
  };
  const goOn = () => {
    setShown(null);
    setGuess(50);
    play('card');
  };
  const result = shareText(date, misses, window.location.href.split('#')[0]);
  const streak = dayStreak(days, date);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result);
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
      <p className="dots" role="img" aria-label={`${misses.length} of ${DAILY} played`}>
        {Array.from({ length: DAILY }, (_, i) => (
          <i key={i} className={misses[i] === undefined ? '' : misses[i] <= CLOSE ? 'is-hit' : 'is-miss'} />
        ))}
      </p>
      {done ? (
        <>
          <p className="guess-verdict">{misses.filter((miss) => miss <= CLOSE).length} of {DAILY} close</p>
          <p className="daily-share">{result}</p>
          <button type="button" className="toggle" onClick={copy}>Copy result</button> <span role="status">{copied}</span>
          {answers.length === DAILY && (
            <ol className="daily-review">
              {spots.map((played, i) => (
                <li key={i} className={misses[i] <= CLOSE ? 'is-hit' : 'is-miss'}>
                  <Cards cards={played.hero} />
                  <span className="daily-board">{played.board.length ? <Cards cards={played.board} /> : 'preflop'}</span>
                  <span>vs {played.seat.name}</span>
                  <b>{answers[i].guess}% → {Math.round(answers[i].actual)}%</b>
                </li>
              ))}
            </ol>
          )}
          <p className="text-note">{streak > 1 ? `${streak} days in a row. ` : ''}Five new spots tomorrow.</p>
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
                <input type="range" min="0" max="100" value={guess} onKeyDown={(e) => { if (e.key === 'Enter') lockIn(); }} onChange={(e) => setGuess(Number(e.target.value))} />
              </label>
              <button type="button" className="toggle" onClick={lockIn}>Lock it in</button>
            </>
          )}
        </>
      )}
    </section>
  );
};

// A tab left open overnight moves to the new day when you come back to it.
const DailyFive = () => {
  const [date, setDate] = useState(() => today());
  useEffect(() => {
    const look = () => setDate(today());
    document.addEventListener('visibilitychange', look);
    window.addEventListener('focus', look);
    return () => {
      document.removeEventListener('visibilitychange', look);
      window.removeEventListener('focus', look);
    };
  }, []);
  return <Day key={date} date={date} />;
};

export default DailyFive;
