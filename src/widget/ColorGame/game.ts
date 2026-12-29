export type Phase = "idle" | "correct" | "wrong";
export type Random = () => number;
export type Round = { target: string; options: string[] };
export type ColorGameState = {
  targetColor: string;
  options: string[];
  selectedColor: string | null;
  phase: Phase;
  score: number;
};
export type Action =
  | { type: "start"; round: Round }
  | { type: "next"; round: Round }
  | { type: "answer"; color: string };

const OPTION_COUNT = 4;

export function generateRandomColor(random: Random = Math.random): string {
  return "#" + Math.floor(random() * 0x1000000).toString(16).padStart(6, "0");
}

/** Fisher-Yates; returns a new array. */
export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function generateOptions(
  target: string,
  count = OPTION_COUNT,
  random: Random = Math.random,
): string[] {
  const options = new Set([target]);
  while (options.size < count) options.add(generateRandomColor(random));
  return shuffle([...options], random);
}

export function generateColors(random: Random = Math.random): Round {
  const target = generateRandomColor(random);
  return { target, options: generateOptions(target, OPTION_COUNT, random) };
}

export function startState({ target, options }: Round): ColorGameState {
  return { targetColor: target, options, selectedColor: null, phase: "idle", score: 0 };
}

/** Pure: new rounds arrive inside the action. */
export function reducer(state: ColorGameState, action: Action): ColorGameState {
  switch (action.type) {
    case "start":
      return startState(action.round);
    case "next":
      return { ...startState(action.round), score: state.score };
    case "answer": {
      if (state.phase !== "idle") return state;
      const isCorrect = action.color === state.targetColor;
      return {
        ...state,
        selectedColor: action.color,
        phase: isCorrect ? "correct" : "wrong",
        score: isCorrect ? state.score + 1 : state.score,
      };
    }
  }
}

export function statusOf({ phase, targetColor }: ColorGameState): { text: string; tone: string } {
  if (phase === "correct") return { text: "Correct!", tone: "text-emerald-400" };
  if (phase === "wrong")
    return { text: `Not quite — it was ${targetColor.toUpperCase()}`, tone: "text-rose-400" };
  return { text: "Pick the hex code for this color", tone: "text-slate-400" };
}
