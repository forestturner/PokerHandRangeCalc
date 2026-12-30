import React, { useMemo, useRef, useState } from 'react';

// Mounted only while open, so the text is worked out only when someone wants it.
const TextSummary = ({ build, spot }) => {
  // "spot" says when anything has changed and the text needs writing again.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const text = useMemo(() => build(), [spot]);
  const [copied, setCopied] = useState(null);
  const box = useRef(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied({ text, message: 'Copied' });
    } catch {
      box.current.select();
      setCopied({ text, message: 'Selected. Press Cmd or Ctrl + C.' });
    }
  };

  return (
    <div className="summary">
      <textarea ref={box} aria-label="Text summary of this spot" readOnly rows={Math.min(text.split('\n').length + 2, 14)} value={text} />
      <button type="button" className="toggle" onClick={copy}>Copy text</button>
      <span role="status">{copied?.text === text ? copied.message : ''}</span>
    </div>
  );
};

export default TextSummary;
