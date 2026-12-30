import React, { useMemo, useState } from 'react';
import { cumulative, headlines, toCsv } from '../../util/results_more.js';
import { notation } from '../../util/summary.js';

const percent = (share) => `${(share * 100).toFixed(1)}%`;

const ResultsExtras = ({ combos, board, breakdown, focused, headline, print }) => {
  const { made, draws, total } = breakdown;
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const summary = useMemo(() => headlines(combos, board, total), [combos, board, total]);
  const printer = print && <button type="button" className="toggle" onClick={() => window.print()}>Print</button>;
  if (!headline || !summary || !made.length) return printer ? <div className="results-extras button-row">{printer}</div> : null;
  const csv = () => toCsv(made, draws, total);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(csv());
      setMessage('Copied');
    } catch {
      setMessage('Use Download instead');
    }
  };

  return (
    <div className="results-extras">
      <p className="headlines">
        <span><b>{percent(summary.strong)}</b> top pair or better</span>
        {summary.draw !== null && <span><b>{percent(summary.draw)}</b> any draw</span>}
      </p>
      <div className="button-row">
        <button type="button" className="toggle" aria-pressed={open} onClick={() => setOpen(!open)}>This or better</button>
        <button type="button" className="toggle" onClick={copy}>Copy as CSV</button>
        {printer}
        <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv())}`} download="range.csv">Download CSV</a>
        <span role="status">{message}</span>
      </div>
      {focused && (
        <p className="row-hands">
          <b>{focused.label}:</b> {notation(Object.keys(focused.hands))}{' '}
          <button type="button" className="link-button" onClick={() => navigator.clipboard?.writeText(notation(Object.keys(focused.hands))).then(() => setMessage('Copied'), () => setMessage('Select the text to copy it'))}>Copy</button>
        </p>
      )}
      {open && (
        <ul className="or-better">
          {cumulative(made, total).filter((row) => row.count > 0).map((row) => (
            <li key={row.key}>{row.label} or better<b>{percent(row.orBetter)}</b></li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ResultsExtras;
