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
import OptionsPanel from './OptionsPanel.jsx';
import Positions from './Positions.jsx';
import PaintBar from './PaintBar.jsx';
import SuitPicker from './SuitPicker.jsx';
import RangeVsRange from './RangeVsRange.jsx';
import Opponents from './Opponents.jsx';
import GuessGame from './GuessGame.jsx';
import { weighCombos, handShare, rangeSize, prune, formatCount } from '../../util/weights.js';
import { readOptions, writeOptions, applyOptions } from '../../util/options.js';
import { TOTAL_COMBOS, QUICK_SETS, toggleSet } from '../../util/range.js';
import { encodeRange, decodeRange, toHash, fromHash } from '../../util/share.js';
import { union, breakdown as breakDown } from '../../util/hand_breakdown.js';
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
      ready: false, // set once any spot in the address has been loaded
      options: readOptions(), // the things switched on to try them out
      weights: {}, // hands that only count some of the time, as percentages
      dropped: [], // single combos left out of the range
      brush: 100, // the weight painted onto hands
      suitMode: false, // whether a click on the grid opens a hand's suits
      inspected: null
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
    this.chooseOptions = this.chooseOptions.bind(this);
    this.weigh = this.weigh.bind(this);
    this.toggleCombo = this.toggleCombo.bind(this);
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

  chooseOptions(options) {
    writeOptions(options);
    applyOptions(options);
    this.setState({ options });
  }

  // Partial hands and left-out combos, only while their options are on.
  extras() {
    const { options, weights, dropped } = this.state;
    return { weights: options.partial ? weights : {}, dropped: options.suits ? dropped : [] };
  }
  // Only what there is, so saved ranges without either look as they always have.
  savedExtras({ weights, dropped }) {
    return { ...(Object.keys(weights).length && { weights }), ...(dropped.length && { dropped }) };
  }
  // The range's combos with those applied. Kept between renders, as equity is worked out again
  // whenever the list changes.
  combos() {
    const { weights, dropped } = this.extras();
    const key = [this.props.combos, this.props.board, JSON.stringify([weights, dropped])];
    if (!this.cache || key.some((part, i) => part !== this.cache.key[i])) {
      const combos = weighCombos(this.props.combos, weights, dropped);
      const breakdown = combos === this.props.combos ? this.props.breakdown : breakDown(combos, this.props.board);
      this.cache = { key, combos, breakdown };
    }
    return this.cache;
  }
  weigh(hand, weight) {
    this.setState(({ weights }) => ({ weights: { ...weights, [hand]: weight } }));
  }
  toggleCombo(hand, key) {
    const dropped = this.state.dropped.includes(key)
      ? this.state.dropped.filter((other) => other !== key)
      : [...this.state.dropped, key];
    this.setState({ dropped });
    // With every combo gone the hand is no longer in the range.
    const tile = this.state.opponentGrid.grid.flat().find((t) => t.string === hand);
    const selected = handShare(hand, {}, dropped) > 0;
    if (tile.selected !== selected) {
      tile.selected = selected;
      this.pickByHand(this.state.opponentGrid);
    }
  }

  // The whole spot as address-bar text.
  spot() {
    return toHash({
      range: encodeRange(this.state.opponentGrid.grid.flat()),
      hero: this.props.hero,
      board: this.props.board,
      dead: this.props.dead,
      ...this.extras()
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
  loadRange({ range, weights = {}, dropped = [] }) {
    this.selectRange(range);
    this.restore(weights, dropped);
    this.pickByHand(this.state.opponentGrid);
  }
  // A link or saved range that has partial hands or left-out combos switches that option on,
  // for this visit only, so its numbers come out as they were made.
  restore(weights, dropped) {
    this.setState(({ options, ...state }) => {
      const next = {
        ...options,
        partial: options.partial || Object.keys(weights).length > 0,
        suits: options.suits || dropped.length > 0
      };
      return { options: next, weights: next.partial ? weights : state.weights, dropped: next.suits ? dropped : state.dropped };
    });
  }

  loadFromAddress() {
    const spot = fromHash(window.location.hash);
    if (!spot.range && !spot.hero.length && !spot.board.length && !spot.dead.length) return;
    this.apply(spot);
  }
  apply({ range, hero, board, dead, weights = {}, dropped = [] }) {
    this.selectRange(range);
    this.restore(weights, dropped);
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
    const { hero, board, dead } = this.props;
    const { combos, breakdown } = this.combos();
    const { weights, dropped } = this.extras();
    const hands = tiles.filter((tile) => tile.selected).map((tile) => tile.string);
    return summaryText({
      hands, combos: rangeSize(hands, weights, dropped), hero, board, dead, breakdown, dropped,
      partial: Object.entries(weights).map(([hand, weight]) => `${hand} ${weight}%`).join(', '),
      result: equity(hero, combos, board, dead),
      link: window.location.href.split('#')[0] + this.spot()
    });
  }

  updateOGrid(grid) {
    this.props.updateOpponentGrid(grid);
    this.props.updateNumberPossibleHands();
  }
  pickByHand(grid) {
    const selected = new Set(grid.grid.flat().filter((tile) => tile.selected).map((tile) => tile.string));
    this.setState(({ weights, dropped }) => ({ top: null, ...prune(weights, dropped, selected) }));
    this.updateOGrid(grid);
  }
  pickTop(top) {
    this.state.opponentGrid.sliderChange(top / 100);
    // The slider means whole hands.
    this.setState({ top, weights: {}, dropped: [] });
    this.updateOGrid(this.state.opponentGrid);
  }

  render() {
    const { opponentGrid, top } = this.state;
    const tiles = opponentGrid.grid.flat();
    const selected = new Set(tiles.filter((tile) => tile.selected).map((tile) => tile.string));
    const extras = this.extras();
    const combos = rangeSize([...selected], extras.weights, extras.dropped);
    const share = (combos / TOTAL_COMBOS) * 100;
    const change = (apply) => () => {
      apply();
      this.pickByHand(opponentGrid);
    };
    let label = 'Slide for the top % of hands, or pick them in the grid';
    if (top !== null) label = `Top ${top}% of hands`;
    else if (combos) label = 'Custom range';

    const { combos: list, breakdown } = this.combos();
    const { made, draws, live } = breakdown;
    let focused = made.concat(draws).find((row) => row.key === this.state.focus && row.count > 0);
    const { chosen } = this.state;
    if (chosen && made.length) {
      // While adding up, the grid lights every combo that is in a ticked row.
      const ticked = union(list, this.props.board, chosen);
      focused = ticked.count ? { label: 'ticked rows', ...ticked } : undefined;
    }
    const setFocus = (focus) => this.setState({ focus });
    const { options } = this.state;
    const setHands = (hands) => change(() => tiles.forEach((tile) => { tile.selected = hands.includes(tile.string); }))();
    const setChosen = (next) => this.setState({ chosen: next, focus: null });

    // What an option adds around the grid makes the grid that much smaller, so it still fits.
    const rows = [options.positions, options.partial, options.suits].filter(Boolean).length * 27;
    const weighted = Object.keys(extras.weights).length > 0 || extras.dropped.length > 0;
    const extra = rows + (options.suits && this.state.suitMode ? 32 : 0) + (weighted ? 18 : 0);
    return (
      <div className="layout" style={{ '--extra': `${extra}px` }}>
        <div className="toolbar">
          <UndoButtons canUndo={this.state.history.past.length > 0} canRedo={this.state.history.future.length > 0}
            onUndo={this.undo} onRedo={this.redo} />
          <ShareButton />
          <ThemeButton />
          <OptionsPanel options={this.state.options} onChange={this.chooseOptions} />
        </div>
        <section className="panel range-panel">
          <div className="panel-head">
            <h2>Opponent's range</h2>
            <span className="range-size">{formatCount(combos)} combos · {share.toFixed(1)}%</span>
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
          {options.positions && <Positions current={selected} onPick={setHands} />}
          <PaintBar brush={this.state.brush} onBrush={options.partial ? (brush) => this.setState({ brush }) : null}
            suitMode={this.state.suitMode} onSuitMode={options.suits ? (suitMode) => this.setState({ suitMode }) : null} />
          <OpponentGrid opponentGrid={opponentGrid} updateOGrid={this.pickByHand} focused={focused} live={live}
            brush={options.partial ? this.state.brush : null} weightOf={(hand) => this.state.weights[hand] ?? 100} onWeigh={this.weigh}
            shareOf={options.partial || options.suits ? (hand) => handShare(hand, extras.weights, extras.dropped) : undefined}
            onInspect={options.suits && this.state.suitMode ? (inspected) => this.setState({ inspected }) : undefined} />
          {options.suits && this.state.suitMode && (
            <SuitPicker hand={this.state.inspected} dropped={this.state.dropped} onToggle={this.toggleCombo}
              taken={[...this.props.hero, ...this.props.board, ...this.props.dead]} />
          )}
          <RangeText value={notation([...selected])} onApply={setHands} />
          {weighted && (
            <p className="text-note">The text lists hands only, not how often they count or which suits.</p>
          )}
          <SavedRanges current={encodeRange(tiles)} extras={this.savedExtras(extras)} onLoad={this.loadRange} />
        </section>
        <div className="side">
          {options.guess && <GuessGame />}
          <Side hero={this.props.hero} board={this.props.board} dead={this.props.dead} combos={list}
            onChange={this.props.setCards} />
          {options.opponents && (
            <Opponents hero={this.props.hero} combos={list} board={this.props.board} dead={this.props.dead} />
          )}
          {combos ? (
            <Results breakdown={breakdown} board={this.props.board} dead={this.props.dead}
              hero={this.props.hero} combos={list} size={combos} pinned={this.state.pinned}
              onPin={(pin) => this.setState({ pinned: pin ? { range: encodeRange(tiles), ...extras } : null })}
              focus={this.state.focus} onFocus={setFocus} chosen={chosen} onChoose={setChosen}
              summary={() => this.summary()} spot={this.spot()} />
          ) : (
            <StartHere hero={this.props.hero} board={this.props.board} dead={this.props.dead} onExample={this.showExample} />
          )}
          {options.versus && (
            <RangeVsRange theirs={encodeRange(tiles)} extras={extras} board={this.props.board} dead={this.props.dead} />
          )}
        </div>
      </div>
    );
  }
}

export default GridShow;
