import React, { useMemo, useState } from 'react';
import TextSummary from './TextSummary.jsx';
import CompareKey from './CompareKey.jsx';
import Continues from './Continues.jsx';
import { breakdown as breakDown, union } from '../../util/hand_breakdown.js';
import { pinnedRange } from '../../util/compare.js';
import { formatCount } from '../../util/weights.js';
import { CardFace } from './CardPicker.jsx';

const percentOf = (count, total) => (total ? (count / total) * 100 : 0);
const Bar = ({ percent, kind = '' }) => (
  <span className="result-track"><span className={`result-bar${kind}`} style={{ width: `${percent}%` }} /></span>
);

// "others" are the pinned range's rows, in the same order, when two ranges are being compared.
const Rows = ({ rows, total, others, otherTotal, focus, onFocus, chosen, onChoose }) => {
  const list = rows.map((row, i) => ({ ...row, other: others?.[i] }));
  const used = (row) => row.count > 0 || row.other?.count > 0;
  return (
    <div className="result-rows">
      {list.filter(used).map((row) => {
        const percent = percentOf(row.count, total);
        const open = !chosen && row.key === focus && row.count > 0;
        // While adding up, a row is a tick box instead of a way to see its hands.
        const ticked = chosen?.includes(row.key);
        const press = () => {
          if (chosen) onChoose(ticked ? chosen.filter((key) => key !== row.key) : [...chosen, row.key]);
          else onFocus(open ? null : row.key);
        };
        return (
          <React.Fragment key={row.key}>
            <button type="button" className={others ? 'result-row is-compare' : 'result-row'} onClick={press}
              aria-label={`${row.label}: ${percent.toFixed(1)}%, ${formatCount(row.count)} combos${others ? `. Pinned: ${percentOf(row.other.count, otherTotal).toFixed(1)}%` : ''}`}
              aria-expanded={chosen ? undefined : open} aria-pressed={chosen ? ticked : undefined}>
              <span className="result-label">{chosen && <i className="tick" aria-hidden="true" />}{row.label}</span>
              {others ? (
                <>
                  <span className="result-pair">
                    <Bar percent={percent} />
                    <Bar percent={percentOf(row.other.count, otherTotal)} kind=" is-pinned" />
                  </span>
                  <span className="result-percent">{percent.toFixed(1)}%</span>
                  <span className="result-percent is-pinned">{percentOf(row.other.count, otherTotal).toFixed(1)}%</span>
                </>
              ) : (
                <>
                  <Bar percent={percent} />
                  <span className="result-count">{formatCount(row.count)}</span>
                  <span className="result-percent">{percent.toFixed(1)}%</span>
                </>
              )}
            </button>
            {open && (
              <ul className="result-hands" aria-label={`Hands that make ${row.label}`}>
                {Object.entries(row.hands).sort((a, b) => b[1] - a[1]).map(([hand, count]) => (
                  <li key={hand}>{hand} <span>{formatCount(count)}</span></li>
                ))}
              </ul>
            )}
          </React.Fragment>
        );
      })}
      {list.some((row) => !used(row)) && (
        <p className="result-none">None: {list.filter((row) => !used(row)).map((row) => row.label.toLowerCase()).join(', ')}</p>
      )}
    </div>
  );
};

const hint = (total, board) => {
  if (total === 0) return 'Every hand in the range uses a card that is already taken. Add more hands.';
  if (board.length > 5) return 'A board has at most 5 cards. Remove some to see the results.';
  return `${formatCount(total)} combos selected. Pick 3 to 5 board cards to see how they hit.`;
};

const Results = ({ breakdown, board, dead, hero, combos, size, pinned, onPin, chosen, onChoose, focus, onFocus, summary, spot, onKeep, note, extra }) => {
  const { total, made, draws } = breakdown;
  const [writing, setWriting] = useState(false);
  const other = useMemo(() => {
    if (!pinned) return null;
    const range = pinnedRange(pinned.range, [...dead, ...board, ...hero], pinned);
    return { ...range, ...breakDown(range.combos, board) };
  }, [pinned, board, dead, hero]);
  const adding = chosen && made.length > 0;
  const picked = adding ? union(combos, board, chosen) : null;
  const pickedPinned = adding && other ? { count: union(other.combos, board, chosen).count, total: other.total } : null;
  const hasRows = total > 0 && made.length > 0;
  return (
    <section className="panel results">
      <div className="panel-head">
        <h2>How the range hits</h2>
        {hasRows && (
          <span className="results-spot" aria-live="polite">
            {formatCount(total)} combos on {board.map((card) => <CardFace key={card} card={card} />)}
          </span>
        )}
      </div>
      {/* every way of looking at the results, side by side and switched the same way */}
      <div className="modes" role="group" aria-label="Ways to look at the results">
        {made.length > 0 && (
          <button type="button" className="toggle" aria-pressed={Boolean(chosen)} title="See how much of the range would continue"
            onClick={() => onChoose(chosen ? null : [])}>
            Add up rows
          </button>
        )}
        <button type="button" className="toggle" aria-pressed={Boolean(pinned)} title="Keep this range and compare another with it"
          onClick={() => onPin(!pinned)}>
          Compare
        </button>
        <button type="button" className="toggle" aria-pressed={writing} title="This spot written out, to paste elsewhere"
          onClick={() => setWriting(!writing)}>
          Text summary
        </button>
      </div>
      {writing && <TextSummary build={summary} spot={spot} />}
      {extra}
      {note && <p className="narrow-note" role="status">{note}</p>}
      {other && <CompareKey hero={hero} board={board} dead={dead} combos={combos} size={size} pinned={other} />}
      {!hasRows ? (
        <p className="results-hint" aria-live="polite">{hint(total, board)}</p>
      ) : (
        <>
          {adding && (
            <Continues chosen={chosen} onChoose={onChoose} count={picked.count} total={total} pinned={pickedPinned} board={board} onKeep={onKeep} />
          )}
          <div className="rows-head">
            <h4>Made hands <span>add up to 100%{adding ? '' : ' · click one for its hands'}</span></h4>
            {other && <p className="compare-head"><span>Now</span><span>Pinned</span></p>}
          </div>
          <Rows rows={made} total={total} others={other?.made} otherTotal={other?.total} focus={focus} onFocus={onFocus} chosen={adding ? chosen : null} onChoose={onChoose} />
          {draws.length > 0 && (
            <>
              <h4>Draws <span>can overlap with the above</span></h4>
              <Rows rows={draws} total={total} others={other?.draws} otherTotal={other?.total} focus={focus} onFocus={onFocus} chosen={adding ? chosen : null} onChoose={onChoose} />
            </>
          )}
        </>
      )}
    </section>
  );
};

export default Results;
