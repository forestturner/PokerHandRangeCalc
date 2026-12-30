import { useState } from 'react';
import { nextIndex } from '../../util/arrows.js';

// Makes a grid of buttons a single Tab stop, moved around with the arrow keys.
const useArrowKeys = (columns, onMove) => {
  const [current, setCurrent] = useState(0);

  const onKeyDown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const buttons = [...e.currentTarget.querySelectorAll('button')];
    const at = buttons.indexOf(e.target);
    if (at < 0) return;
    const next = nextIndex(at, e.key, columns, buttons.length);
    if (next === null) return;
    e.preventDefault(); // arrows would otherwise scroll the page
    if (next === at) return;
    buttons[next].focus();
    onMove?.(at, next, e);
  };
  const item = (i) => ({ tabIndex: i === current ? 0 : -1 });
  const note = (e) => {
    const at = [...e.currentTarget.querySelectorAll('button')].indexOf(e.target);
    if (at >= 0) setCurrent(at);
  };

  return { container: { onKeyDown, onFocus: note }, item };
};

export default useArrowKeys;
