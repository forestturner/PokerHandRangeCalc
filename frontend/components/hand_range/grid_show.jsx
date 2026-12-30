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
import DailyFive from './DailyFive.jsx';
import RangeQuiz from './RangeQuiz.jsx';
import Study from './Study.jsx';
import Outs from './Outs.jsx';
import Recent, { SPOTS } from './Recent.jsx';
import Notes from './Notes.jsx';
import Backup from './Backup.jsx';
import Tips from './Tips.jsx';
import CopyRange from './CopyRange.jsx';
import GridTools from './GridTools.jsx';
import CardTools from './CardTools.jsx';
import ResultsExtras from './ResultsExtras.jsx';
import Versus from './Versus.jsx';
import Streets from './Streets.jsx';
import Drills from './Drills.jsx';
import Nuts from './Nuts.jsx';
import StrengthBar from './StrengthBar.jsx';
import BetMaths from './BetMaths.jsx';
import Glossary from './Glossary.jsx';
import Scoreboard from './Scoreboard.jsx';
import ScareCards from './ScareCards.jsx';
import Timeline from './Timeline.jsx';
import ToTop from './ToTop.jsx';
import { outs, madeNow } from '../../util/outs.js';
import { verdictWords } from '../../util/board_read.js';
import GridCompare from './GridCompare.jsx';
import GridLegend from './GridLegend.jsx';
import { readRanges } from '../../util/saved_ranges.js';
import { STRENGTHS } from '../../util/board_read.js';
import { andBetter } from '../../util/grid_tools.js';
import { cleanSpots } from '../../util/memory.js';
import { readStored } from '../../util/stored.js';
import Matchups from './Matchups.jsx';
import FlopExplorer from './FlopExplorer.jsx';
import HandPaste from './HandPaste.jsx';
import Palette from './Palette.jsx';
import Shortcuts from './Shortcuts.jsx';
import Toast from './Toast.jsx';
import Tabs from './Tabs.jsx';
import Folding from './Folding.jsx';
import { POSITIONS } from '../../util/positions.js';
import { randomFlop } from '../../util/cards.js';
import { chooseTheme, currentTheme, tintBrowser, systemQuery } from '../../util/theme.js';
import { GROUPS, LOOKS, BUTTONS, MORE_PICKS } from '../../util/options.js';
import { allCombos } from '../../util/study.js';
import { narrow } from '../../util/narrow.js';
import { weighCombos, handShare, rangeSize, prune, formatCount } from '../../util/weights.js';
import { readOptions, writeOptions, applyOptions } from '../../util/options.js';
import { TOTAL_COMBOS, QUICK_SETS, MORE_SETS, toggleSet } from '../../util/range.js';
import { encodeRange, decodeRange, toHash, fromHash } from '../../util/share.js';
import { union, breakdown as breakDown } from '../../util/hand_breakdown.js';
import { start, record, undo, redo } from '../../util/history.js';
import { summaryText, notation } from '../../util/summary.js';
import { equity } from '../../util/equity.js';

// After a whole range is chosen at once, the grid lights up from its corner. A class on the grid,
// taken off again, so nothing else is redrawn.
const wave = () => {
  const grid = document.querySelector('.range-panel .matrix');
  if (!grid) return;
  [...grid.children].forEach((square, i) => square.style.setProperty('--wait', (i % 13) + Math.floor(i / 13)));
  grid.classList.add('wave');
  setTimeout(() => grid.classList.remove('wave'), 800);
};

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
      narrowed: null, // what the last "keep only these" left, to say so under the results
      toast: null, // the latest big change, offered for undo
      suitMode: false, // whether a click on the grid opens a hand's suits
      compareWith: '', // a saved range outlined on the grid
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
    this.keepOnly = this.keepOnly.bind(this);
    this.setCards = this.setCards.bind(this);
    this.say = this.say.bind(this);
    this.hush = () => this.setState({ toast: null });
  }

  // "from" is the spot before the change being announced, so Undo is only offered for that change.
  say(message, { sweep = false } = {}) {
    if (sweep && this.state.options.motion) wave();
    this.setState(({ history }) => ({ toast: { message, id: Date.now(), from: history.present } }));
  }
  canUndo(toast) {
    const { past, present } = this.state.history;
    return Boolean(toast) && past[past.length - 1] === toast.from && present !== toast.from;
  }
  setCards(board, dead, hero) {
    const had = this.props.hero.length + this.props.board.length + this.props.dead.length;
    if (had && !(board.length + dead.length + hero.length)) this.say('Cards cleared');
    this.props.setCards(board, dead, hero);
  }

  // Saved ranges as lists of hands, read only while the option that needs them is on.
  savedHands(tiles) {
    let storage = null;
    try {
      storage = window.localStorage;
    } catch {
      return [];
    }
    return readRanges(storage).map(({ name, range }) => {
      const picked = decodeRange(range, tiles.length);
      return { name, hands: tiles.filter((_, i) => picked?.[i]).map((tile) => tile.string) };
    });
  }

  sets() {
    return this.state.options.presets ? [...QUICK_SETS, ...MORE_SETS] : QUICK_SETS;
  }

  // Everything the command search and the shortcuts can do.
  commands(change, setHands, tiles) {
    const { options } = this.state;
    const { hero, dead } = this.props;
    const theme = currentTheme() === 'dark' ? 'light' : 'dark';
    return [
      ['Random flop', () => this.setCards(randomFlop([...hero, ...dead]), dead, hero)],
      ['Clear range', () => { change(() => tiles.forEach((tile) => { tile.selected = false; }))(); this.say('Range cleared'); }],
      ['Clear cards', () => this.setCards([], [], [])],
      ['Try an example', this.showExample],
      ['Open options', () => document.querySelector('.options > button')?.click()],
      ['Undo', this.undo],
      ['Redo', this.redo],
      ['Copy link', () => navigator.clipboard?.writeText(window.location.href).then(() => this.say('Link copied'), () => this.say('Copy the address bar instead'))],
      [`${theme === 'dark' ? 'Dark' : 'Light'} theme`, () => { chooseTheme(theme); window.dispatchEvent(new Event('themechosen')); }],
      ...this.sets().map(([name, matches]) => [`Add or remove ${name.toLowerCase()}`, () => { change(() => toggleSet(tiles, matches))(); this.say(`${name} changed`, { sweep: true }); }]),
      ...POSITIONS.map((seat) => [`Range for ${seat.name} (${seat.percent}%)`, () => { setHands(seat.hands); this.say(`${seat.name} range set`, { sweep: true }); }, `${seat.meaning} position`]),
      ...[5, 10, 20, 30, 50].map((top) => [`Top ${top}% of hands`, () => { this.pickTop(top); this.say(`Top ${top}% set`, { sweep: true }); }]),
      ...GROUPS.flatMap(([, list]) => list.map(([key, name]) => [`${options[key] ? 'Turn off' : 'Turn on'} ${name}`, () => this.chooseOptions({ ...this.state.options, [key]: !this.state.options[key] })])),
      ...LOOKS.map(([key, name]) => [`Look: ${name}`, () => this.chooseOptions({ ...this.state.options, look: key })]),
      ...BUTTONS.map(([key, name]) => [`Buttons: ${name}`, () => this.chooseOptions({ ...this.state.options, buttons: key })]),
      ...MORE_PICKS.flatMap(([pick, title, list]) => list.map(([key, name]) => [`${title}: ${name}`, () => this.chooseOptions({ ...this.state.options, [pick]: key })])),
    ];
  }

  componentDidMount() {
    this.loadFromAddress();
    // With nothing in the address, go back to the last spot, if asked to remember.
    if (this.state.options.memory && window.location.hash.replace(/^#\/?/, '') === '') {
      const [last] = cleanSpots(readStored(SPOTS, []));
      if (last) this.apply(fromHash(last.spot));
    }
    window.addEventListener('hashchange', this.loadFromAddress);
    tintBrowser();
    systemQuery()?.addEventListener?.('change', tintBrowser);
    // Capture phase, so these run before the grid reacts to the same press.
    window.addEventListener('pointerdown', this.press, true);
    window.addEventListener('pointerup', this.release, true);
    window.addEventListener('pointercancel', this.release, true);
    this.setState({ ready: true });
  }
  componentWillUnmount() {
    window.removeEventListener('hashchange', this.loadFromAddress);
    systemQuery()?.removeEventListener?.('change', tintBrowser);
    window.removeEventListener('pointerdown', this.press, true);
    window.removeEventListener('pointerup', this.release, true);
    window.removeEventListener('pointercancel', this.release, true);
  }
  componentDidUpdate() {
    const hash = this.spot();
    // replaceState keeps the back button from stepping through every click.
    if (hash !== window.location.hash) window.history.replaceState(window.history.state, '', hash);
    this.remember();
    this.nameTab();
  }

  // Names the browser tab after the spot while that is switched on.
  nameTab() {
    const title = 'Poker Hand Range Calculator';
    const { hero, board } = this.props;
    const cards = (list) => list.map((card) => card[0] + { s: '♠', h: '♥', d: '♦', c: '♣' }[card[1]]).join('');
    const spot = this.state.options.tabtitle && [cards(hero), cards(board)].filter(Boolean).join(' on ');
    const next = spot ? `${spot} · ${title}` : title;
    if (document.title !== next) document.title = next;
  }

  chooseOptions(options) {
    writeOptions(options);
    applyOptions(options);
    tintBrowser();
    this.setState({ options });
  }

  // Partial hands and left-out combos, only while their options are on.
  extras() {
    const { options, weights, dropped } = this.state;
    return { weights: options.partial ? weights : {}, dropped: options.suits || options.narrow ? dropped : [] };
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

  // Cuts the range down to the combos in the ticked rows, ready for the next card.
  keepOnly(rows, count, total) {
    const tiles = this.state.opponentGrid.grid.flat();
    const { weights, dropped } = this.extras();
    const hands = tiles.filter((tile) => tile.selected).map((tile) => tile.string);
    const left = narrow(hands, this.props.board, rows, dropped);
    tiles.forEach((tile) => { tile.selected = left.hands.includes(tile.string); });
    this.setState({
      top: null, chosen: null, focus: null, dropped: left.dropped,
      weights: prune(weights, [], new Set(left.hands)).weights,
      narrowed: { range: encodeRange(tiles), dropped: left.dropped, count, total }
    });
    this.say('Range narrowed', { sweep: true });
    this.updateOGrid(this.state.opponentGrid);
  }

  // As combos(), but keeping those your own cards rule out. Kept between renders in the same way.
  everyCombo(hands) {
    const { weights, dropped } = this.extras();
    const { board, dead } = this.props;
    const key = [hands.join(), board, dead, JSON.stringify([weights, dropped])];
    if (!this.everyCache || key.some((part, i) => part !== this.everyCache.key[i])) {
      this.everyCache = { key, combos: allCombos(hands, [...board, ...dead], weights, dropped) };
    }
    return this.everyCache.combos;
  }

  // The whole range, not narrowed by the board or your cards, for looking across flops.
  wholeRange(hands) {
    const { weights, dropped } = this.extras();
    const key = [hands.join(), JSON.stringify([weights, dropped])];
    if (!this.wholeCache || key.some((part, i) => part !== this.wholeCache.key[i])) {
      this.wholeCache = { key, combos: allCombos(hands, [], weights, dropped) };
    }
    return this.wholeCache.combos;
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
    this.say('Saved range loaded', { sweep: true });
  }
  // A link or saved range that has partial hands or left-out combos switches that option on,
  // for this visit only, so its numbers come out as they were made.
  restore(weights, dropped) {
    this.setState(({ options, ...state }) => {
      const next = {
        ...options,
        partial: options.partial || Object.keys(weights).length > 0,
        suits: options.suits || (!options.narrow && dropped.length > 0)
      };
      return {
        options: next, weights: next.partial ? weights : state.weights,
        dropped: next.suits || next.narrow ? dropped : state.dropped
      };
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
    this.say('Example loaded', { sweep: true });
    this.pickTop(20);
    this.props.setCards(['Kh', '8h', '4c'], [], ['As', 'Kd']);
  }

  summary() {
    const tiles = this.state.opponentGrid.grid.flat();
    const { hero, board, dead } = this.props;
    const { combos, breakdown } = this.combos();
    const { weights, dropped } = this.extras();
    const hands = tiles.filter((tile) => tile.selected).map((tile) => tile.string);
    const result = equity(hero, combos, board, dead);
    const { options } = this.state;
    const more = [];
    const made = options.outs && madeNow(hero, board);
    const counted = made && outs(hero, board, dead, combos);
    if (made) more.push(`My hand now: ${made}${counted ? `, ${counted.total} outs` : ''}`);
    if (options.verdict && result) more.push(verdictWords(result.win + result.tie / 2));
    return summaryText({
      more, hands, combos: rangeSize(hands, weights, dropped), hero, board, dead, breakdown, dropped,
      partial: Object.entries(weights).map(([hand, weight]) => `${hand} ${weight}%`).join(', '),
      result,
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
      const strength = STRENGTHS.find(([, , keys]) => keys.length === chosen.length && keys.every((key) => chosen.includes(key)));
      focused = ticked.count ? { label: this.state.options.strength && strength ? `${strength[1].toLowerCase()} hands` : 'ticked rows', ...ticked } : undefined;
    }
    const setFocus = (focus) => this.setState({ focus });
    // Said for as long as the range is as narrowing left it.
    const { narrowed } = this.state;
    const note = narrowed && this.state.options.narrow && narrowed.dropped === this.state.dropped && narrowed.range === encodeRange(tiles)
      ? `Kept ${formatCount(narrowed.count)} of ${formatCount(narrowed.total)} combos. Add the next card to see how they hit it, or press Undo.`
      : null;
    const { options } = this.state;
    const setHands = (hands) => change(() => tiles.forEach((tile) => { tile.selected = hands.includes(tile.string); }))();
    const setChosen = (next) => this.setState({ chosen: next, focus: null });

    // What an option adds around the grid makes the grid that much smaller, so it still fits.
    const saved = options.overlay ? this.savedHands(tiles) : [];
    const view = (options.gridcounts || options.gridnums || options.blocked || options.partner || options.overlay) ? {
      counts: options.gridcounts, numbers: options.gridnums, blocked: options.blocked, partner: options.partner,
      ghost: saved.find((entry) => entry.name === this.state.compareWith)?.hands,
      cards: [...this.props.hero, ...this.props.board, ...this.props.dead]
    } : undefined;
    const rows = [options.positions, options.partial, options.suits, options.gridtools, options.overlay, options.legend].filter(Boolean).length * 27
      + (options.gridtools ? 18 : 0) + (options.presets ? 27 : 0);
    const weighted = Object.keys(extras.weights).length > 0 || extras.dropped.length > 0;
    const extra = rows + (options.suits && this.state.suitMode ? 32 : 0) + (weighted ? 18 : 0);
    return (
      <div className="layout" role="main" style={{ '--extra': `${extra}px` }}>
        <div className="toolbar">
          <UndoButtons canUndo={this.state.history.past.length > 0} canRedo={this.state.history.future.length > 0}
            onUndo={this.undo} onRedo={this.redo} />
          <ShareButton sheet={options.share} />
          <ThemeButton />
          {(options.palette || options.keys) && (
            <>
              {options.palette && <Palette commands={() => this.commands(change, setHands, tiles)} />}
              {options.keys && <Shortcuts commands={() => this.commands(change, setHands, tiles)} />}
            </>
          )}
          <OptionsPanel options={this.state.options} onChange={this.chooseOptions} />
        </div>
        <section className="panel range-panel">
          <div className="panel-head">
            <h2>Opponent's range</h2>
            <span className="range-size">{formatCount(combos)} combos · {share.toFixed(1)}%</span>
            <button type="button" className="link-button" disabled={!combos}
              onClick={() => { change(() => tiles.forEach((tile) => { tile.selected = false; }))(); this.say('Range cleared'); }}>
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
          <div className="quick-sets" role="group" aria-label="Add or remove a set of hands">
            {this.sets().map(([name, matches]) => (
              <button type="button" key={name}
                aria-pressed={tiles.every((tile) => !matches(tile.string) || tile.selected)}
                onClick={() => { change(() => toggleSet(tiles, matches))(); this.say(`${name} changed`, { sweep: true }); }}>
                {name}
              </button>
            ))}
          </div>
          {options.positions && <Positions current={selected} onPick={(hands) => { setHands(hands); this.say('Seat range set', { sweep: true }); }} />}
          <PaintBar brush={this.state.brush} onBrush={options.partial ? (brush) => this.setState({ brush }) : null}
            suitMode={this.state.suitMode} onSuitMode={options.suits ? (suitMode) => this.setState({ suitMode }) : null} />
          <OpponentGrid opponentGrid={opponentGrid} updateOGrid={this.pickByHand} focused={focused} live={live} heat={options.heat} touchPaint={options.touchpaint} view={view}
            onShiftPick={options.gridtools ? (hand) => { setHands([...selected, ...andBetter(hand)]); this.say(`${hand} and better added`, { sweep: true }); } : undefined}
            brush={options.partial ? this.state.brush : null} weightOf={(hand) => this.state.weights[hand] ?? 100} onWeigh={this.weigh}
            shareOf={options.partial || options.suits || options.narrow ? (hand) => handShare(hand, extras.weights, extras.dropped) : undefined}
            onInspect={options.suits && this.state.suitMode ? (inspected) => this.setState({ inspected }) : undefined} />
          {options.suits && this.state.suitMode && (
            <SuitPicker hand={this.state.inspected} dropped={this.state.dropped} onToggle={this.toggleCombo}
              taken={[...this.props.hero, ...this.props.board, ...this.props.dead]} />
          )}
          {options.gridtools && <GridTools tiles={tiles} hands={[...selected]} change={change} say={this.say} />}
          {options.legend && <GridLegend />}
          {options.overlay && (
            <GridCompare saved={saved} picked={this.state.compareWith} hands={[...selected]} onPick={(compareWith) => this.setState({ compareWith })} />
          )}
          <RangeText value={notation([...selected])} onApply={setHands} loose={options.shorthand}
            onTop={(percent) => { this.pickTop(percent); this.say(`Top ${percent}% set`, { sweep: true }); }} />
          {options.share && <CopyRange text={notation([...selected])} />}
          {weighted && (
            <p className="text-note">The text lists hands only, not how often they count or which suits.</p>
          )}
          <SavedRanges current={encodeRange(tiles)} extras={this.savedExtras(extras)} onLoad={this.loadRange} />
        </section>
        <div className="side">
          {options.tips && <Tips onOff={() => this.chooseOptions({ ...this.state.options, tips: false })} />}
          <Tabs on={options.tabs} swipe={options.swipe} top={(
            <Side hero={this.props.hero} board={this.props.board} dead={this.props.dead} combos={list}
              onChange={this.setCards} odds={options.odds} bar={options.phonebar} tools={options.cardtools} verdict={options.verdict} />
          )} groups={[
            ['play', 'Games', (options.daily || options.guess || options.quiz || options.drills || options.scores) && (
              <>
                {options.daily && <DailyFive />}
                {options.drills && <Drills />}
                {options.guess && <GuessGame />}
                {options.quiz && <RangeQuiz />}
                {options.scores && <Scoreboard />}
              </>
            )],
            ['study', 'Study', (options.paste || options.texture || options.ahead || options.blockers || options.outs || options.matchups || options.flops || options.seats || options.streets
              || options.nuts || options.strength || options.maths || options.glossary || options.scare) && (
              <>
                {options.paste && (
                  <HandPaste onRead={({ hero, board }) => {
                    const mine = hero.length ? hero : this.props.hero.filter((card) => !board.includes(card));
                    this.setCards(board, this.props.dead.filter((card) => ![...mine, ...board].includes(card)), mine);
                    this.say(hero.length ? 'Cards set from your text' : 'Board set from your text');
                  }} />
                )}
                {(options.texture || options.ahead || options.blockers) && (
                  <Study options={options} hero={this.props.hero} board={this.props.board} combos={list}
                    every={options.blockers ? this.everyCombo([...selected]) : list} />
                )}
                {options.outs && <Outs hero={this.props.hero} board={this.props.board} dead={this.props.dead} combos={list} />}
                {options.strength && <StrengthBar made={made} total={breakdown.total} chosen={chosen} onChoose={setChosen} />}
                {options.nuts && <Nuts hero={this.props.hero} board={this.props.board} dead={this.props.dead} combos={list} />}
                {options.scare && <ScareCards combos={list} board={this.props.board} dead={this.props.dead} hero={this.props.hero} />}
                {options.matchups && <Matchups hero={this.props.hero} combos={list} board={this.props.board} dead={this.props.dead} />}
                {options.seats && <Versus hero={this.props.hero} board={this.props.board} dead={this.props.dead} />}
                {options.streets && <Streets hero={this.props.hero} combos={this.wholeRange([...selected])} board={this.props.board} dead={this.props.dead} />}
                {options.flops && <FlopExplorer hero={this.props.hero} every={this.wholeRange([...selected])} dead={this.props.dead} />}
                {options.maths && <BetMaths />}
                {options.glossary && <Glossary />}
              </>
            )],
            ['results', 'Results', (
              <>
                {options.opponents && (
                  <Opponents hero={this.props.hero} combos={list} board={this.props.board} dead={this.props.dead} />
                )}
                {combos ? (
                  <Results breakdown={breakdown} board={this.props.board} dead={this.props.dead}
                    hero={this.props.hero} combos={list} size={combos} pinned={this.state.pinned}
                    onPin={(pin) => this.setState({ pinned: pin ? { range: encodeRange(tiles), ...extras } : null })}
                    focus={this.state.focus} onFocus={setFocus} chosen={chosen} onChoose={setChosen}
                    summary={() => this.summary()} spot={this.spot()} onKeep={options.narrow ? this.keepOnly : null} note={note}
                    extra={(options.extras || options.print) && (
                      <ResultsExtras combos={list} board={this.props.board} breakdown={breakdown} focused={focused}
                        headline={options.extras} print={options.print} />
                    )} />
                ) : (
                  <StartHere hero={this.props.hero} board={this.props.board} dead={this.props.dead} onExample={this.showExample} />
                )}
              </>
            )],
            ['versus', 'Range vs range', options.versus && (
              <RangeVsRange theirs={encodeRange(tiles)} extras={extras} board={this.props.board} dead={this.props.dead} advantage={options.advantage}
                onSwap={(hands) => { setHands(hands); this.say('Ranges swapped', { sweep: true }); }} />
            )],
            ['mine', 'My stuff', (options.memory || options.notes || options.backup || options.timeline) && (
              <>
                {options.memory && (
                  <Recent spot={this.spot()} hands={tiles.map((tile) => tile.string)} onLoad={(spot) => this.apply(fromHash(spot))} />
                )}
                {options.timeline && (
                  <Timeline history={this.state.history} hands={tiles.map((tile) => tile.string)} onLoad={(spot) => this.apply(fromHash(spot))} />
                )}
                {options.notes && <Notes spot={this.spot()} hands={tiles.map((tile) => tile.string)} onLoad={(spot) => this.apply(fromHash(spot))} />}
                {options.backup && <Backup />}
              </>
            )],
          ]} />
        </div>
        {options.toasts && (
          <Toast toast={this.state.toast} onDone={this.hush}
            onUndo={this.canUndo(this.state.toast) ? () => { this.undo(); this.hush(); } : null} />
        )}
        {options.folding && <Folding />}
        {options.totop && <ToTop />}
      </div>
    );
  }
}

export default GridShow;
