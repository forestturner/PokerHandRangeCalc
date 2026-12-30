import React, { useRef, useState } from 'react';
import { readStored, writeStored } from '../../util/stored.js';

// The side column. "top" always shows. The groups are stacked, or with tabs on, one at a time.
// Hidden groups stay in the page, so a game in progress is not lost by looking elsewhere.
const Tabs = ({ on, top, groups, swipe }) => {
  const from = useRef(null); // where a finger went down
  const [picked, setPicked] = useState(() => readStored('pokerTab', 'results'));
  const pick = (key) => {
    writeStored('pokerTab', key);
    setPicked(key);
  };
  const present = groups.filter(([, , content]) => content);
  if (!on) {
    // the games lead, then cards and equity, then the rest
    return present.flatMap(([key, , content], i) => [
      i === (present[0][0] === 'play' ? 1 : 0) && <React.Fragment key="top">{top}</React.Fragment>,
      <React.Fragment key={key}>{content}</React.Fragment>,
    ]);
  }
  const current = present.some(([key]) => key === picked) ? picked : 'results';
  const move = (e) => {
    const at = present.findIndex(([key]) => key === current);
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: present.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = (to + present.length) % present.length;
    pick(present[next][0]);
    e.currentTarget.children[next].focus();
  };
  const swiped = (e) => {
    const start = from.current;
    from.current = null;
    if (!start) return;
    const x = e.changedTouches[0].clientX - start.x;
    const y = e.changedTouches[0].clientY - start.y;
    if (Math.abs(x) < 70 || Math.abs(x) < 2 * Math.abs(y)) return;
    const at = present.findIndex(([key]) => key === current) + (x < 0 ? 1 : -1);
    if (at >= 0 && at < present.length) pick(present[at][0]);
  };
  const touches = swipe ? {
    // not over things that are dragged or scrolled sideways themselves
    onTouchStart: (e) => { from.current = e.touches.length === 1 && !e.target.closest('.matrix, input, textarea, select') ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; },
    onTouchEnd: swiped,
  } : {};
  return (
    <>
      {top}
      <div className="tabbar" role="tablist" aria-label="More panels" onKeyDown={move}>
        {present.map(([key, name]) => (
          <button type="button" role="tab" key={key} id={`tab-${key}`} aria-controls={`panel-${key}`} tabIndex={current === key ? 0 : -1}
            aria-selected={current === key} onClick={() => pick(key)}>{name}</button>
        ))}
      </div>
      {present.map(([key, name, content]) => (
        <div key={key} className="tabgroup" role="tabpanel" id={`panel-${key}`} aria-labelledby={`tab-${key}`} aria-label={name} hidden={current !== key} {...touches}>{content}</div>
      ))}
    </>
  );
};

export default Tabs;
