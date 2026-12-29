import { useReducer } from "react";
import { generateColors } from "../../utils";
import type { GameState } from "../../types";
import clsx from "clsx";

type State = {
  targetColor: string | null;
  selectedColor: string | null;
  options: string[];
  gameState: GameState;
  score?: number;
};

type Action =
  | { type: "start" }
  | { type: "next" }
  | { type: "reset" }
  | { type: "answer"; payload: { selectedColor: string } };

const initState: State = {
  targetColor: null,
  selectedColor: null,
  options: [],
  gameState: "idle",
  score: 0,
};

function createStartState() {
  const { target, options } = generateColors();
  return {
    selectedColor: null,
    targetColor: target,
    options,
    gameState: "idle",
    score: 0,
  } as State;
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "start": {
      const initState = createStartState();
      return {
        ...state,
        ...initState,
      };
    }
    case "next": {
      const { target, options } = generateColors();
      return {
        ...state,
        targetColor: target,
        selectedColor: null,
        options,
        gameState: "idle",
      };
    }
    case "answer": {
      const selectedColor = action.payload.selectedColor;
      const isCorrect = selectedColor === state.targetColor;
      const newGameState: GameState = isCorrect ? "correct" : "wrong";

      return {
        ...state,
        selectedColor,
        gameState: newGameState,
        score:
          newGameState === "correct" ? (state.score || 0) + 1 : state.score,
      };
    }

    default:
      throw Error("Unknown action.");
  }
}

function statusOf(state: State): { text: string; tone: string } {
  if (state.gameState === "correct") return { text: "Correct!", tone: "text-emerald-400" };
  if (state.gameState === "wrong")
    return {
      text: `Not quite — it was ${state.targetColor?.toUpperCase()}`,
      tone: "text-rose-400",
    };
  return { text: "Pick the hex code for this color", tone: "text-slate-400" };
}

export const ColorGame = () => {
  const [state, dispatch] = useReducer(reducer, initState, createStartState);
  const answered = state.gameState !== "idle";
  const status = statusOf(state);

  const handleOptionClick = (selectedColor: string) => {
    if (!state.targetColor) return;
    dispatch({ type: "answer", payload: { selectedColor } });
  };

  return (
    <section className="mx-auto mt-8 flex w-[calc(100%-2rem)] max-w-md flex-col gap-6 rounded-3xl bg-slate-900/80 p-4 text-left shadow-2xl ring-1 ring-white/10 sm:p-8">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-white">Color Game</h1>
        <p className="flex items-baseline gap-2 rounded-full bg-white/5 px-4 py-1.5 text-sm text-slate-400">
          <span>Score</span>
          <span data-testid="score" className="text-lg font-semibold tabular-nums text-white">
            {state.score ?? 0}
          </span>
        </p>
      </header>

      <div
        role="img"
        aria-label="Target color"
        className="h-44 w-full rounded-2xl shadow-inner ring-1 ring-inset ring-white/15 transition-colors duration-500"
        style={{ backgroundColor: state.targetColor ?? "transparent" }}
      />

      <p role="status" className={clsx("min-h-7 text-center text-lg font-semibold", status.tone)}>
        {status.text}
      </p>

      <div role="group" aria-label="Options" className="grid grid-cols-2 gap-3">
        {state.options.map((color) => {
          const isTarget = color === state.targetColor;
          const isPicked = color === state.selectedColor;
          return (
            <button
              key={color}
              type="button"
              disabled={answered}
              onClick={() => handleOptionClick(color)}
              className={clsx(
                "flex items-center justify-center gap-2 rounded-xl px-3 py-4 font-mono text-lg font-medium tracking-wider text-slate-100 transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                !answered && "bg-slate-800 ring-1 ring-white/10 hover:bg-slate-700 hover:ring-white/25",
                answered && isTarget && "bg-emerald-400/10 ring-2 ring-emerald-400",
                answered && isPicked && !isTarget && "bg-rose-400/10 ring-2 ring-rose-400",
                answered && !isTarget && !isPicked && "bg-slate-800 opacity-50 ring-1 ring-white/10",
              )}
            >
              {answered && (
                <span
                  aria-hidden="true"
                  className="size-5 shrink-0 rounded-md ring-1 ring-white/20"
                  style={{ backgroundColor: color }}
                />
              )}
              {color.toUpperCase()}
              {answered && isTarget && <span className="sr-only"> — correct answer</span>}
              {answered && isPicked && !isTarget && <span className="sr-only"> — your pick</span>}
            </button>
          );
        })}
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => dispatch({ type: "start" })}
          className="rounded-xl px-5 py-3 font-semibold text-slate-300 ring-1 ring-white/15 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          Restart
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: "next" })}
          className={clsx(
            "flex-1 rounded-xl px-5 py-3 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900",
            answered
              ? "bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20 hover:bg-sky-400"
              : "text-slate-300 ring-1 ring-white/15 hover:bg-white/5 hover:text-white",
          )}
        >
          {answered ? "Next color" : "Skip"}
        </button>
      </div>
    </section>
  );
};
