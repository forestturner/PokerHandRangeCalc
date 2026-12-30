import React, { useState } from 'react';
import { parseHandText } from '../../util/history_text.js';

// Nothing pasted here leaves the page.
const HandPaste = ({ onRead }) => {
  const [text, setText] = useState('');
  const [problem, setProblem] = useState('');
  const read = (e) => {
    e.preventDefault();
    const spot = parseHandText(text);
    if (!spot) return setProblem('Couldn’t find cards in that. Paste a hand history, or type cards like As Kd Kh 8h 4c.');
    onRead(spot);
    setText('');
    setProblem('');
  };
  return (
    <section className="panel paste">
      <div className="panel-head"><h2>Paste a hand</h2></div>
      <form onSubmit={read}>
        <textarea aria-label="Hand history or cards" rows="2" value={text} spellCheck={false}
          placeholder="A hand history, or: As Kd  Kh 8h 4c" onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) read(e); }} />
        <button type="submit" className="toggle" disabled={!text.trim()}>Set the cards</button>
      </form>
      {problem && <p className="type-problem" role="alert">{problem}</p>}
    </section>
  );
};

export default HandPaste;
