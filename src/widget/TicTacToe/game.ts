export type Player = "X" | "O";
export type Cell = Player | null;
export type Board = readonly Cell[];
export type Line = readonly [number, number, number];
export type Win = { winner: Player; line: Line };
export type Result = Win | { draw: true } | null;
export type GameState = { board: Board; next: Player; result: Result };

const BOARD_SIZE = 9;

const WIN_LINES: readonly Line[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function initialState(): GameState {
  return {
    board: Array<Cell>(BOARD_SIZE).fill(null),
    next: "X",
    result: null,
  };
}

export function calculateWinner(board: Board): Win | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    const mark = board[a];
    if (mark && mark === board[b] && mark === board[c]) {
      return { winner: mark, line };
    }
  }
  return null;
}

/** Win is checked before draw, so a winning last move is never a draw. */
export function getResult(board: Board): Result {
  const win = calculateWinner(board);
  if (win) return win;
  if (board.every((cell) => cell !== null)) return { draw: true };
  return null;
}

/** Returns the same state object when the move is not allowed. */
export function play(state: GameState, index: number): GameState {
  const isValidIndex =
    Number.isInteger(index) && index >= 0 && index < BOARD_SIZE;
  if (state.result || !isValidIndex || state.board[index] !== null) {
    return state;
  }

  const board = state.board.slice();
  board[index] = state.next;

  return {
    board,
    next: state.next === "X" ? "O" : "X",
    result: getResult(board),
  };
}
