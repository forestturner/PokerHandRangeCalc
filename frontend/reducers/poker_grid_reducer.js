import {GridConstants} from '../actions/grid_actions.js'
import * as PokerManger from '../util/poker_manager.js';
import { breakdown } from '../util/hand_breakdown.js';
import merge from 'lodash/merge';

const defaultState = {
  opponentGrid: new PokerManger.Board(13),
  board: [],
  dead: [],
  hero: [], // your own two cards
  combos: [],
  breakdown: breakdown([], [])
};

const recalculate = (state) => {
  state.opponentGrid.selectedHands();
  state.opponentGrid.createPossibleHandsFromSelectedHands(state.dead.concat(state.board, state.hero));
  const combos = state.opponentGrid.listOfHands;
  return {...state, combos, breakdown: breakdown(combos, state.board)};
};

const PokerGridReducer = (state = defaultState, action) => {
  switch(action.type) {
    case GridConstants.UPDATE_OPPONENT_GRID:
      return merge({}, state, {opponentGrid: action.grid});
    case GridConstants.UPDATE_NUMBER_POSSIBLE_HANDS:
      return recalculate(state);
    case GridConstants.SET_CARDS:
      return recalculate({...state, board: action.board, dead: action.dead, hero: action.hero});
    default:
      return state;
  }
};
export default PokerGridReducer;
