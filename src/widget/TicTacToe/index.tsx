import { useReducer } from "react";
import { initialState, play, type Cell, type GameState } from "./game";
import style from "./style.module.css";

type Action = { type: "play"; index: number } | { type: "reset" };

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "play":
      return play(state, action.index);
    case "reset":
      return initialState();
  }
}

function statusText({ next, result }: GameState): string {
  if (!result) return `Next: ${next}`;
  if ("winner" in result) return `Winner: ${result.winner}`;
  return "Draw";
}

const ROWS = [0, 1, 2] as const;
const COLS = [0, 1, 2] as const;

export function TicTacToe() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  return (
    <section className={style.game}>
      <h1>Tic-Tac-Toe</h1>
      <p role="status">{statusText(state)}</p>
      <div className={style.board}>
        {ROWS.map((row) => (
          <div key={row} className={style.line}>
            {COLS.map((col) => {
              const index = row * 3 + col;
              return (
                <Square
                  key={index}
                  index={index}
                  value={state.board[index]}
                  onClick={() => dispatch({ type: "play", index })}
                />
              );
            })}
          </div>
        ))}
      </div>
      <button type="button" onClick={() => dispatch({ type: "reset" })}>
        Reset
      </button>
    </section>
  );
}

function Square({
  index,
  value,
  onClick,
}: {
  index: number;
  value: Cell;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={style.square}
      aria-label={`Square ${index + 1}, ${value ?? "empty"}`}
      onClick={onClick}
    >
      {value}
    </button>
  );
}
