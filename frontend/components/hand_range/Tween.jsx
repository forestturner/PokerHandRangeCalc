import React, { useLayoutEffect, useRef } from 'react';
import { motionOn } from '../../util/motion.js';

const TIME = 350; // milliseconds

// A number that counts to its new value when animations are on. It writes the text itself, so a
// frame does not redraw the page. "format" must be the same function from one render to the next.
const Tween = ({ value, format }) => {
  const el = useRef(null);
  const shown = useRef(0);

  useLayoutEffect(() => {
    const from = shown.current;
    const write = (number) => {
      shown.current = number;
      el.current.textContent = format(number);
    };
    if (from === value || !motionOn()) {
      write(value);
      return undefined;
    }
    write(from);
    const started = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, (now - started) / TIME));
      write(t === 1 ? value : from + (value - from) * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, format]);

  return <span ref={el} />;
};

export default Tween;
