import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { parseRange, expandShorthand, topShare } from '../../util/summary.js';

// Makes the box as tall as what is in it; the stylesheet stops it at three lines.
const fit = (box) => {
  if (!box) return;
  box.style.height = 'auto';
  if (box.scrollHeight) box.style.height = `${box.scrollHeight + 2}px`; // 2 for the border
};

// The range written out. Edit or paste, then press Enter or move on to apply it.
const RangeText = ({ value, onApply, onTop, loose, id = 'range-text', label = 'Range as text' }) => {
  const [draft, setDraft] = useState(null); // what is being typed, or null when showing the range
  const [problem, setProblem] = useState('');
  const box = useRef(null);
  useLayoutEffect(() => fit(box.current));
  useEffect(() => {
    const refit = () => fit(box.current);
    window.addEventListener('resize', refit);
    return () => window.removeEventListener('resize', refit);
  }, []);

  const apply = () => {
    if (draft === null || draft === value) return setDraft(null);
    if (loose && onTop && topShare(draft) !== null) {
      setDraft(null);
      setProblem('');
      return onTop(Math.round(topShare(draft) * 100));
    }
    const { hands, bad } = parseRange(loose ? expandShorthand(draft) : draft);
    // Nothing changes until all of it can be read, so a typo never loses part of a range.
    if (bad.length) return setProblem(`Not understood: ${bad.join(', ')}. Write hands like 88+, ATs+, A5s-A2s, KQo.`);
    setDraft(null);
    setProblem('');
    onApply(hands);
  };
  const cancel = () => {
    setDraft(null);
    setProblem('');
  };

  return (
    <div className="range-text">
      <label htmlFor={id}>As text</label>
      <textarea id={id} ref={box} aria-label={label} rows={1} spellCheck={false} autoCapitalize="off" autoComplete="off"
        placeholder={loose ? 'Try 88+, Ax, pairs, broadways or top 15%' : 'Type or paste, like 88+, ATs+, KQo'} value={draft ?? value}
        onFocus={() => setDraft((text) => text ?? value)}
        onChange={(e) => { setDraft(e.target.value); setProblem(''); }}
        onBlur={apply}
        onKeyDown={(e) => {
          if (e.key === 'Escape') cancel();
          if (e.key !== 'Enter') return;
          e.preventDefault();
          apply();
        }} />
      {problem && <p role="alert">{problem} <button type="button" className="link-button" onClick={cancel}>Undo typing</button></p>}
    </div>
  );
};

export default RangeText;
