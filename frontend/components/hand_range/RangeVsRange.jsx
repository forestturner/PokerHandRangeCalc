import React, { useCallback, useMemo, useState } from 'react';
import OpponentGrid from './OpponentGrid.jsx';
import RangeText from './RangeText.jsx';
import Positions from './Positions.jsx';
import useDelayed from './useDelayed.js';
import Tween from './Tween.jsx';
import { Board } from '../../util/poker_manager.js';
import { encodeRange, decodeRange } from '../../util/share.js';
import { readStored, writeStored } from '../../util/stored.js';
import { pinnedRange } from '../../util/compare.js';
import { rangeEquity } from '../../util/matchups.js';
import { notation } from '../../util/summary.js';
import { formatCount, rangeSize } from '../../util/weights.js';
import { union, breakdown, TOP_PAIR_OR_BETTER, ANY_DRAW } from '../../util/hand_breakdown.js';
import { strengths, overlap } from '../../util/board_read.js';

const KEY = 'pokerMyRange';
const percent = (share) => `${(share * 100).toFixed(1)}%`;

// A grid with the hands of a saved range selected.
const gridFor = (range) => {
  const board = new Board(13);
  const tiles = board.grid.flat();
  const picked = decodeRange(range, tiles.length);
  tiles.forEach((tile, i) => { tile.selected = Boolean(picked?.[i]); });
  return board;
};

const weight = (combos) => combos.reduce((sum, combo) => sum + (combo.weight ?? 1), 0);

// "theirs" is the main grid's range as link text, with its partial hands and left-out combos.
const RangeVsRange = ({ theirs, extras, board, dead, onSwap, advantage }) => {
  const [range, setRange] = useState(() => readStored(KEY, ''));
  // The grid changes its tiles in place, so a fresh one is made each time the range changes.
  const mine = useMemo(() => gridFor(range), [range]);
  const tiles = mine.grid.flat();
  const hands = tiles.filter((tile) => tile.selected).map((tile) => tile.string);
  const changed = () => {
    const next = encodeRange(tiles);
    writeStored(KEY, next);
    setRange(next);
  };
  const setHands = (next) => {
    tiles.forEach((tile) => { tile.selected = next.includes(tile.string); });
    changed();
  };

  const handsOfTheirs = () => gridFor(theirs).grid.flat().filter((tile) => tile.selected).map((tile) => tile.string);
  const swap = () => {
    const next = handsOfTheirs();
    onSwap(hands);
    setHands(next);
  };
  const details = JSON.stringify(extras);
  const table = useMemo(() => [...board, ...dead], [board, dead]);
  const myCombos = useMemo(() => pinnedRange(range, table).combos, [range, table]);
  const theirCombos = useMemo(() => pinnedRange(theirs, table, JSON.parse(details)).combos, [theirs, table, details]);
  const work = useCallback(() => rangeEquity(myCombos, theirCombos, board, dead), [myCombos, theirCombos, board, dead]);
  const result = useDelayed(work);
  const mineShare = result ? result.win + result.tie / 2 : null;

  let hint = null;
  if (!theirCombos.length) hint = 'Pick the opponent’s range in the main grid.';
  else if (!myCombos.length) hint = 'Pick your range below.';
  else if (result === undefined) hint = 'Working it out…';
  else if (result === null) hint = 'These two ranges use the same cards, so they can never both be dealt.';

  const rows = board.length >= 3 && board.length <= 5
    ? [['Top pair or better', TOP_PAIR_OR_BETTER], ...(board.length < 5 ? [['Any draw', ANY_DRAW]] : [])]
    : [];
  const part = (combos, keys) => (combos.length ? union(combos, board, keys).count / weight(combos) : 0);
  const compare = advantage && rows.length > 0 && myCombos.length > 0 && theirCombos.length > 0
    ? [myCombos, theirCombos].map((combos) => { const { made, total } = breakdown(combos, board); return strengths(made, total); })
    : null;

  return (
    <section className="panel versus" aria-live="polite">
      <div className="panel-head">
        <h2>Range against range</h2>
        {!hint && <strong className="equity-total"><Tween value={mineShare} format={percent} /></strong>}
      </div>
      {hint ? <p className="results-hint">{hint}</p> : (
        <>
          <div className="versus-bar" aria-hidden="true"><span style={{ width: percent(mineShare) }} /></div>
          <p className="versus-sides">
            <span><i className="key-now" /> Your range <b>{percent(mineShare)}</b></span>
            <span><i className="key-theirs" /> Theirs <b>{percent(1 - mineShare)}</b></span>
            <small>{result.exact ? 'exact' : 'simulated, within about 0.5%'}</small>
          </p>
          {rows.length > 0 && (
            <table className="versus-table">
              <thead><tr><th /><th>You</th><th>Them</th></tr></thead>
              <tbody>
                {rows.map(([name, keys]) => (
                  <tr key={name}><th scope="row">{name}</th><td>{percent(part(myCombos, keys))}</td><td>{percent(part(theirCombos, keys))}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
      {compare && (
        <div className="advantage">
          <table className="versus-table">
            <thead><tr><th scope="col">Strength</th><th>You</th><th>Them</th></tr></thead>
            <tbody>
              {compare[0].map((mineRow, i) => (
                <tr key={mineRow.key}>
                  <th scope="row">{mineRow.label}</th>
                  <td className={mineRow.share > compare[1][i].share ? 'more' : undefined}>{percent(mineRow.share)}</td>
                  <td className={compare[1][i].share > mineRow.share ? 'more' : undefined}>{percent(compare[1][i].share)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-note">
            {compare[0][0].share > compare[1][0].share ? 'You have more of the very strong hands.'
              : compare[1][0].share > compare[0][0].share ? 'They have more of the very strong hands.' : 'Neither has more very strong hands.'}
            {' '}{overlap(myCombos, theirCombos)} combos are in both ranges.
          </p>
        </div>
      )}
      <div className="panel-head versus-head">
        <h3>Your range</h3>
        <span className="versus-size">{formatCount(rangeSize(hands))} combos</span>
        <button type="button" className="link-button" disabled={!hands.length} onClick={() => setHands([])}>Clear</button>
      </div>
      <div className="quick-sets">
        <button type="button" disabled={!theirs} onClick={() => setHands(handsOfTheirs())}>Copy theirs</button>
        <button type="button" disabled={!theirs || !hands.length} onClick={swap}>Swap the two</button>
      </div>
      <Positions label="Start from" current={new Set(hands)} onPick={setHands} />
      <OpponentGrid opponentGrid={mine} updateOGrid={changed} />
      <RangeText id="my-range-text" label="Your range as text" value={notation(hands)} onApply={setHands} />
      <p className="text-note">Uses the board and dead cards, not the two in My hand. Links don’t carry this range.</p>
    </section>
  );
};

export default RangeVsRange;
