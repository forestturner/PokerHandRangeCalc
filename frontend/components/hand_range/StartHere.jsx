import React from 'react';

const Step = ({ done, title, detail }) => (
  <li className={done ? 'is-done' : undefined}>
    <b>{title}</b> <span>{detail}</span>
    {done && <span className="visually-hidden"> (done)</span>}
  </li>
);

// Shown in place of the results until there is an opponent range.
// The example is only offered on an untouched page, so it never overwrites anyone's cards.
const StartHere = ({ hero, board, dead, onExample }) => (
  <section className="panel start">
    <div className="panel-head"><h2>Start here</h2></div>
    <ol>
      <Step title="Pick your opponent's range." detail="Drag across the grid or use the slider." />
      <Step done={hero.length === 2} title="Add your hand" detail="to see your equity. Optional." />
      <Step done={board.length >= 3} title="Add a flop" detail="to see how the range hits it." />
    </ol>
    {!hero.length && !board.length && !dead.length && (
      <button type="button" className="primary" onClick={onExample}>Try an example</button>
    )}
  </section>
);

export default StartHere;
