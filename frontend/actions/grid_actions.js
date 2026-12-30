export const GridConstants = {
  UPDATE_OPPONENT_GRID: "UPDATE_OPPONENT_GRID",
  UPDATE_NUMBER_POSSIBLE_HANDS: "UPDATE_NUMBER_POSSIBLE_HANDS",
  SET_CARDS: "SET_CARDS"
};

export const updateOpponentGrid = (grid) => ({
  type: GridConstants.UPDATE_OPPONENT_GRID,
  grid
});
export const updateNumberPossibleHands = () => ({
  type: GridConstants.UPDATE_NUMBER_POSSIBLE_HANDS
});
export const setCards = (board, dead, hero) => ({
  type: GridConstants.SET_CARDS,
  board,
  dead,
  hero
});
