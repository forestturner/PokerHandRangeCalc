import { useEffect, useMemo, useState } from 'react';
import { equity, share, nextCards } from '../../util/equity.js';

// Your equity for each possible next card, worked out a card at a time so the page stays responsive.
const useNextCards = (on, hero, combos, board, dead) => {
  const spot = useMemo(() => ({ hero, combos, board, dead }), [hero, combos, board, dead]);
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    if (!on) return undefined;
    const queue = nextCards(spot.hero, spot.combos, spot.board, spot.dead);
    const found = {};
    let timer;
    const step = () => {
      const card = queue.shift();
      if (!card) return;
      const result = equity(spot.hero, spot.combos, [...spot.board, card], spot.dead);
      if (result) found[card] = share(result);
      setProgress({ spot, values: { ...found } });
      timer = setTimeout(step, 0);
    };
    timer = setTimeout(step, 150);
    return () => clearTimeout(timer);
  }, [on, spot]);

  // Values from an earlier range or board are never shown against a new one.
  return on && progress?.spot === spot ? progress.values : null;
};

export default useNextCards;
