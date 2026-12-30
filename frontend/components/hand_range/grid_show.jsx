import React from 'react';
import OpponentGrid from './OpponentGrid.jsx';
import Side from './Side.jsx';
import SavedRanges from './SavedRanges.jsx';
import RangeText from './RangeText.jsx';
import RangeSlider from './Slider.jsx';
import Results from './Results.jsx';
import StartHere from './StartHere.jsx';
import ShareButton from './ShareButton.jsx';
import ThemeButton from './ThemeButton.jsx';
import UndoButtons from './UndoButtons.jsx';
import { TOTAL_COMBOS, QUICK_SETS, rangeCombos, toggleSet } from '../../util/range.js';
import { encodeRange, decodeRange, toHash, fromHash } from '../../util/share.js';
import { union } from '../../util/hand_breakdown.js';
import { start, record, undo, redo } from '../../util/history.js';
import { summaryText, notation } from '../../util/summary.js';
import { equity } from '../../util/equity.js';

class GridShow extends React.Component{
  constructor(props) {
    super(props);
    this.state = {
      opponentGrid: this.props.opponentGrid,
      top: null, // the slider's "top N%", or null once hands are picked another way
      focus: null, // the result row whose hands are highlighted
      pinned: null, // a range kept to compare the current one with
      chosen: null, // rows ticked to see how much continues, or null when not adding up
      history: start(),
      ready: false // set once any spot in the address has been loaded
    };
    this.holding = false; // a mouse button or finger is down, so a drag may still be going
    this.press = this.press.bind(this);
    this.release = this.release.bind(this);
    this.undo = this.undo.bind(this);
    this.redo = this.redo.bind(this);
    this.updateOGrid = this.updateOGrid.bind(this);
    this.pickByHand = this.pickByHand.bind(this);
    this.pickTop = this.pickTop.bind(this);
    this.loadFromAddress = this.loadFromAddress.bind(this);
    this.loadRange = this.loadRange.bind(this);
    this.showExample = this.showExample.bind(this);
  }

  componentDidMount() {
    this.loadFromAddress();
    window.addEventListener('hashchange', this.loadFromAddress);
    // Capture phase, so these run before the grid reacts to the same press.
    window.addEventListener('pointerdown', this.press, true);
    window.addEventListener('pointerup', this.release, true);
    window.addEventListener('pointercancel', this.release, true);
    this.setState({ ready: true });
  }
  componentWillUnmount() {
    window.removeEventListener('hashchange', this.loadFromAddress);
    window.removeEventListener('pointerdown', this.press, true);
    window.removeEventListener('pointerup', this.release, true);
    window.removeEventListener('pointercancel', this.release, true);
  }
  componentDidUpdate() {
    const hash = this.spot();
    // replaceState keeps the back button from stepping through every click.
    if (hash !== window.location.hash) window.history.replaceState(window.history.state, '', hash);
    this.remember();
  }

  // The whole spot as address-bar text.
  spot() {
    return toHash({
      range: encodeRange(this.state.opponentGrid.grid.flat()),
      hero: this.props.hero,
      board: this.props.board,
      dead: this.props.dead
    });
  }
  press() {
    this.holding = true;
  }
  release() {
    this.holding = false;
    this.remember();
  }
  // A whole drag counts as one step, so nothing is noted until it ends.
  remember() {
    if (this.holding || !this.state.ready) return;
    const spot = this.spot();
    if (spot !== this.state.history.present) this.setState(({ history }) => ({ history: record(history, spot) }));
  }
  step(move) {
    const history = move(this.state.history);
    if (history === this.state.history || history.present === this.state.history.present) return;
    this.apply(fromHash(history.present));
    this.setState({ history });
  }
  undo() {
    this.step(undo);
  }
  redo() {
    this.step(redo);
  }

  // Selects exactly the squares in an encoded range; unreadable text selects nothing.
  selectRange(range) {
    const tiles = this.state.opponentGrid.grid.flat();
    const picked = decodeRange(range, tiles.length);
    tiles.forEach((tile, i) => { tile.selected = Boolean(picked?.[i]); });
  }
  loadRange(range) {
    this.selectRange(range);
    this.pickByHand(this.state.opponentGrid);
  }

  loadFromAddress() {
    const spot = fromHash(window.location.hash);
    if (!spot.range && !spot.hero.length && !spot.board.length && !spot.dead.length) return;
    this.apply(spot);
  }
  apply({ range, hero, board, dead }) {
    this.selectRange(range);
    this.setState({ top: null });
    this.props.updateOpponentGrid(this.state.opponentGrid);
    this.props.setCards(board, dead, hero);
  }

  // A common spot: top pair against a range of the best fifth of hands.
  showExample() {
    this.pickTop(20);
    this.props.setCards(['Kh', '8h', '4c'], [], ['As', 'Kd']);
  }

  summary() {
    const tiles = this.state.opponentGrid.grid.flat();
    const { hero, board, dead, combos, breakdown } = this.props;
    return summaryText({
      hands: tiles.filter((tile) => tile.selected).map((tile) => tile.string),
      combos: rangeCombos(tiles), hero, board, dead, breakdown,
      result: equity(hero, combos, board, dead),
      link: window.location.href.split('#')[0] + this.spot()
    });
  }

  updateOGrid(grid) {
    this.props.updateOpponentGrid(grid);
    this.props.updateNumberPossibleHands();
  }
  pickByHand(grid) {
    this.setState({ top: null });
    this.updateOGrid(grid);
  }
  pickTop(top) {
    this.state.opponentGrid.sliderChange(top / 100);
    this.setState({ top });
    this.updateOGrid(this.state.opponentGrid);
  }

  render() {
    const { opponentGrid, top } = this.state;
    const tiles = opponentGrid.grid.flat();
    const combos = rangeCombos(tiles);
    const share = (combos / TOTAL_COMBOS) * 100;
    const change = (apply) => () => {
      apply();
      this.pickByHand(opponentGrid);
    };
    let label = 'Slide for the top % of hands, or pick them in the grid';
    if (top !== null) label = `Top ${top}% of hands`;
    else if (combos) label = 'Custom range';

    const { made, draws, live } = this.props.breakdown;
    let focused = made.concat(draws).find((row) => row.key === this.state.focus && row.count > 0);
    const { chosen } = this.state;
    if (chosen && made.length) {
      // While adding up, the grid lights every combo that is in a ticked row.
      const ticked = union(this.props.combos, this.props.board, chosen);
      focused = ticked.count ? { label: 'ticked rows', ...ticked } : undefined;
    }
    const setFocus = (focus) => this.setState({ focus });
    const setChosen = (next) => this.setState({ chosen: next, focus: null });

    return (
      <div className="layout">
        <div className="toolbar">
          <UndoButtons canUndo={this.state.history.past.length > 0} canRedo={this.state.history.future.length > 0}
            onUndo={this.undo} onRedo={this.redo} />
          <ShareButton />
          <ThemeButton />
        </div>
        <section className="panel range-panel">
          <div className="panel-head">
            <h2>Opponent's range</h2>
            <span className="range-size">{combos} combos · {share.toFixed(1)}%</span>
            <button type="button" className="link-button" disabled={!combos}
              onClick={change(() => tiles.forEach((tile) => { tile.selected = false; }))}>
              Clear range
            </button>
          </div>
          <RangeSlider value={top ?? share} onChange={this.pickTop}
            label={focused ? (
              <>
                Highlighting <b className="hit-key">{focused.label}</b>{' '}
                <button type="button" className="link-button" onClick={() => setChosen(null)}>Stop</button>
              </>
            ) : label} />
          <div className="quick-sets">
            {QUICK_SETS.map(([name, matches]) => (
              <button type="button" key={name}
                aria-pressed={tiles.every((tile) => !matches(tile.string) || tile.selected)}
                onClick={change(() => toggleSet(tiles, matches))}>
                {name}
              </button>
            ))}
          </div>
          <OpponentGrid opponentGrid={opponentGrid} updateOGrid={this.pickByHand} focused={focused} live={live} />
          <RangeText value={notation(tiles.filter((tile) => tile.selected).map((tile) => tile.string))}
            onApply={(hands) => change(() => tiles.forEach((tile) => { tile.selected = hands.includes(tile.string); }))()} />
          <SavedRanges current={encodeRange(tiles)} onLoad={this.loadRange} />
        </section>
        <div className="side">
          <Side hero={this.props.hero} board={this.props.board} dead={this.props.dead} combos={this.props.combos}
            onChange={this.props.setCards} />
          {combos ? (
            <Results breakdown={this.props.breakdown} board={this.props.board} dead={this.props.dead}
              hero={this.props.hero} combos={this.props.combos} size={combos} pinned={this.state.pinned}
              onPin={(pin) => this.setState({ pinned: pin ? encodeRange(tiles) : null })}
              focus={this.state.focus} onFocus={setFocus} chosen={chosen} onChoose={setChosen}
              summary={() => this.summary()} spot={this.spot()} />
          ) : (
            <StartHere hero={this.props.hero} board={this.props.board} dead={this.props.dead} onExample={this.showExample} />
          )}
        </div>
      </div>
    );
  }
}

export default GridShow;
