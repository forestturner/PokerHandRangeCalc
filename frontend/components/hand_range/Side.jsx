import React, { useState } from 'react';
import CardPicker from './CardPicker.jsx';
import Equity from './Equity.jsx';
import useNextCards from './useNextCards.js';
import useEquity from './useEquity.js';
import { nextCards } from '../../util/equity.js';
import PhoneBar from './PhoneBar.jsx';

// The card picker and the equity panel share the current equity and the next-card view.
const Side = ({ hero, board, dead, combos, onChange, odds, bar, tools, verdict }) => {
  const result = useEquity(hero, combos, board, dead);
  const [showNext, setShowNext] = useState(false);

  const canShowNext = nextCards(hero, combos, board, dead).length > 0;
  const on = showNext && canShowNext;
  const next = useNextCards(on, hero, combos, board, dead);

  return (
    <>
      <CardPicker hero={hero} board={board} dead={dead} onChange={onChange}
        next={on ? next || {} : null} now={result ? result.win + result.tie / 2 : null} tools={tools} />
      <Equity hero={hero} combos={combos} result={result} odds={odds} verdict={verdict}
        next={next} showNext={on} onShowNext={canShowNext ? setShowNext : null} street={board.length === 3 ? 'turn' : 'river'} />
      {bar && <PhoneBar hero={hero} combos={combos} result={result} />}
    </>
  );
};

export default Side;
