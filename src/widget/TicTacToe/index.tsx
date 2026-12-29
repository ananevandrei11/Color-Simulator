import { useReducer } from "react";
import clsx from "clsx";
import {
  initialState,
  play,
  type Cell,
  type GameState,
  type Line,
  type Player,
} from "./game";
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

const SIZE = 3;
const CELLS = Array.from({ length: SIZE * SIZE }, (_, i) => i);

const PLAYER_COLOR: Record<Player, string> = {
  X: "text-sky-400",
  O: "text-rose-400",
};

export function TicTacToe() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const { board, next, result } = state;
  const winLine = result && "winner" in result ? result.line : null;
  const isOver = result !== null;

  return (
    <section className="mx-auto mt-8 flex w-[calc(100%-2rem)] max-w-md flex-col items-center gap-6 rounded-3xl bg-slate-900/80 p-4 shadow-2xl ring-1 ring-white/10 sm:p-8">
      <h1 className="text-3xl font-bold tracking-tight text-white">
        Tic-Tac-Toe
      </h1>

      <Status state={state} />

      <div className="relative w-full max-w-90">
        <div className="grid aspect-square grid-cols-3 gap-1.5 overflow-hidden rounded-2xl bg-slate-600/60">
          {CELLS.map((index) => (
            <Square
              key={index}
              index={index}
              value={board[index]}
              preview={isOver ? null : next}
              dimmed={isOver && !winLine?.includes(index)}
              onClick={() => dispatch({ type: "play", index })}
            />
          ))}
        </div>
        {winLine && <WinStrike line={winLine} />}
      </div>

      <button
        type="button"
        onClick={() => dispatch({ type: "reset" })}
        className={clsx(
          "rounded-xl px-6 py-2.5 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900",
          isOver
            ? "bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20 hover:bg-sky-400"
            : "text-slate-300 ring-1 ring-white/15 hover:bg-white/5 hover:text-white",
        )}
      >
        {isOver ? "Play again" : "Reset"}
      </button>
    </section>
  );
}

function Status({ state: { next, result } }: { state: GameState }) {
  let player: Player | null = next;
  let text = `Next: ${next}`;
  if (result && "winner" in result) {
    player = result.winner;
    text = `Winner: ${result.winner}`;
  } else if (result) {
    player = null;
    text = "Draw";
  }

  return (
    <p
      role="status"
      className={clsx(
        "flex h-10 items-center gap-2 rounded-full bg-white/5 px-4 text-lg font-semibold",
        player ? PLAYER_COLOR[player] : "text-slate-300",
      )}
    >
      {player && <Mark player={player} className="size-5" />}
      {text}
    </p>
  );
}

function Square({
  index,
  value,
  preview,
  dimmed,
  onClick,
}: {
  index: number;
  value: Cell;
  preview: Player | null;
  dimmed: boolean;
  onClick: () => void;
}) {
  const empty = value === null;
  return (
    <button
      type="button"
      aria-label={`Square ${index + 1}, ${value ?? "empty"}`}
      onClick={onClick}
      className={clsx(
        "group flex items-center justify-center bg-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sky-400/70",
        empty && preview ? "cursor-pointer hover:bg-slate-800" : "cursor-default",
      )}
    >
      {value ? (
        <Mark
          player={value}
          animate
          className={clsx("size-3/5 transition-opacity duration-300", dimmed && "opacity-30")}
        />
      ) : (
        preview && (
          <Mark
            player={preview}
            className="size-3/5 opacity-0 transition-opacity group-hover:opacity-25 group-focus-visible:opacity-25"
          />
        )
      )}
    </button>
  );
}

function Mark({
  player,
  animate = false,
  className,
}: {
  player: Player;
  animate?: boolean;
  className?: string;
}) {
  const strokeClass = animate ? style.draw : undefined;
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={clsx(PLAYER_COLOR[player], className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={13}
      strokeLinecap="round"
    >
      {player === "X" ? (
        <path d="M22 22 L78 78 M78 22 L22 78" pathLength={1} className={strokeClass} />
      ) : (
        <circle cx={50} cy={50} r={30} pathLength={1} className={strokeClass} />
      )}
    </svg>
  );
}

/** Line through the three winning cells, in a 3×3 coordinate space. */
function WinStrike({ line }: { line: Line }) {
  const center = (i: number) => ({ x: (i % SIZE) + 0.5, y: Math.floor(i / SIZE) + 0.5 });
  const a = center(line[0]);
  const c = center(line[2]);
  const ext = 0.32;
  const len = Math.hypot(c.x - a.x, c.y - a.y);
  const dx = ((c.x - a.x) / len) * ext;
  const dy = ((c.y - a.y) / len) * ext;

  return (
    <svg
      viewBox="0 0 3 3"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]"
    >
      <line
        x1={a.x - dx}
        y1={a.y - dy}
        x2={c.x + dx}
        y2={c.y + dy}
        pathLength={1}
        stroke="currentColor"
        strokeWidth={0.07}
        strokeLinecap="round"
        className={style.drawSlow}
      />
    </svg>
  );
}
