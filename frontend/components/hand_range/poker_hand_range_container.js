import {connect} from 'react-redux';
import GridShow from './grid_show';
import { updateOpponentGrid, updateNumberPossibleHands, setCards } from '../../actions/grid_actions.js'
import merge from 'lodash/merge';

const mapStateToProps = (state) => ({
  opponentGrid: merge({}, state.grids.opponentGrid),
  board: state.grids.board,
  dead: state.grids.dead,
  hero: state.grids.hero,
  combos: state.grids.combos,
  breakdown: state.grids.breakdown
});

const mapdispatchToProps = dispatch => ({
  updateOpponentGrid: (grid) => dispatch(updateOpponentGrid(grid)),
  updateNumberPossibleHands: () => dispatch(updateNumberPossibleHands()),
  setCards: (board, dead, hero) => dispatch(setCards(board, dead, hero))
});

export default connect(
  mapStateToProps,
  mapdispatchToProps
)(GridShow);
