import React, { useState } from 'react';

// The side column. "top" always shows. The groups are stacked, or with tabs on, one at a time.
// Hidden groups stay in the page, so a game in progress is not lost by looking elsewhere.
const Tabs = ({ on, top, groups }) => {
  const [picked, setPicked] = useState('results');
  const present = groups.filter(([, , content]) => content);
  if (!on) {
    // the games lead, then cards and equity, then the rest
    return present.flatMap(([key, , content], i) => [
      i === (present[0][0] === 'play' ? 1 : 0) && <React.Fragment key="top">{top}</React.Fragment>,
      <React.Fragment key={key}>{content}</React.Fragment>,
    ]);
  }
  const current = present.some(([key]) => key === picked) ? picked : 'results';
  return (
    <>
      {top}
      <div className="tabbar" role="tablist" aria-label="More panels">
        {present.map(([key, name]) => (
          <button type="button" role="tab" key={key} aria-selected={current === key} onClick={() => setPicked(key)}>{name}</button>
        ))}
      </div>
      {present.map(([key, name, content]) => (
        <div key={key} className="tabgroup" role="tabpanel" aria-label={name} hidden={current !== key}>{content}</div>
      ))}
    </>
  );
};

export default Tabs;
