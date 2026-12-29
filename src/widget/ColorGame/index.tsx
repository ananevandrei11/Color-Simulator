import { useReducer } from "react";
import clsx from "clsx";
import { generateColors, reducer, startState, statusOf } from "./game";

export const ColorGame = () => {
  const [state, dispatch] = useReducer(reducer, undefined, () => startState(generateColors()));
  const answered = state.phase !== "idle";
  const status = statusOf(state);

  return (
    <section className="mx-auto mt-8 flex w-[calc(100%-2rem)] max-w-md flex-col gap-6 rounded-3xl bg-slate-900/80 p-4 text-left shadow-2xl ring-1 ring-white/10 sm:p-8">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-white">Color Game</h1>
        <p className="flex items-baseline gap-2 rounded-full bg-white/5 px-4 py-1.5 text-sm text-slate-400">
          <span>Score</span>
          <span data-testid="score" className="text-lg font-semibold tabular-nums text-white">
            {state.score}
          </span>
        </p>
      </header>

      <div
        role="img"
        aria-label="Target color"
        className="h-44 w-full rounded-2xl shadow-inner ring-1 ring-inset ring-white/15 transition-colors duration-500"
        style={{ backgroundColor: state.targetColor }}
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
              onClick={() => dispatch({ type: "answer", color })}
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
          onClick={() => dispatch({ type: "start", round: generateColors() })}
          className="rounded-xl px-5 py-3 font-semibold text-slate-300 ring-1 ring-white/15 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          Restart
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: "next", round: generateColors() })}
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
