import { useEffect, useState } from 'react';
import { equity } from '../../util/equity.js';

// Waits for a pause, so dragging across the range grid stays smooth.
const useEquity = (hero, combos, board, dead) => {
  const [result, setResult] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setResult(equity(hero, combos, board, dead)), 150);
    return () => clearTimeout(timer);
  }, [hero, combos, board, dead]);

  return result;
};

export default useEquity;
