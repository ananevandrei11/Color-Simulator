import { describe, expect, it } from "vitest";
import {
  generateColors,
  generateOptions,
  generateRandomColor,
  reducer,
  shuffle,
  startState,
  statusOf,
  type Round,
} from "./game";

const ROUND: Round = { target: "#a1b2c3", options: ["#111111", "#a1b2c3", "#222222", "#333333"] };
const NEXT: Round = { target: "#ff8800", options: ["#ff8800", "#444444", "#555555", "#666666"] };

const sequence = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};
/** Random value that makes generateRandomColor return the colour number n. */
const pick = (n: number) => n / 0x1000000;

const answer = (state: ReturnType<typeof startState>, color: string) =>
  reducer(state, { type: "answer", color });

describe("generateRandomColor", () => {
  it("covers the whole range from #000000 to #ffffff", () => {
    expect(generateRandomColor(() => 0)).toBe("#000000");
    expect(generateRandomColor(() => 0.9999999999)).toBe("#ffffff");
  });
});

describe("generateOptions", () => {
  it("returns 4 different codes with the target once, even when random repeats", () => {
    // Draws the target first, then the same colour twice.
    const random = sequence(pick(1), pick(2), pick(2), pick(3), pick(4), 0, 0, 0);
    const options = generateOptions("#000001", 4, random);
    // Shuffle draws are all 0, so the target ends up last.
    expect(options).toEqual(["#000002", "#000003", "#000004", "#000001"]);
  });
});

describe("shuffle", () => {
  it("is a Fisher-Yates shuffle that leaves the input alone", () => {
    const input = ["a", "b", "c", "d"];
    expect(shuffle(input, () => 0)).toEqual(["b", "c", "d", "a"]);
    expect(input).toEqual(["a", "b", "c", "d"]);
  });
});

describe("generateColors", () => {
  it("returns a target that is among the options", () => {
    const { target, options } = generateColors();
    expect(options).toHaveLength(4);
    expect(new Set(options).size).toBe(4);
    expect(options).toContain(target);
  });
});

describe("reducer", () => {
  it("scores a correct answer", () => {
    expect(answer({ ...startState(ROUND), score: 3 }, "#a1b2c3")).toMatchObject({
      phase: "correct",
      score: 4,
      selectedColor: "#a1b2c3",
    });
  });

  it("keeps the score on a wrong answer", () => {
    expect(answer({ ...startState(ROUND), score: 3 }, "#111111")).toMatchObject({
      phase: "wrong",
      score: 3,
    });
  });

  it("ignores a second answer", () => {
    const answered = answer(startState(ROUND), "#111111");
    expect(answer(answered, "#a1b2c3")).toBe(answered);
  });

  it("next takes the new round and keeps the score", () => {
    const answered = answer(startState(ROUND), "#a1b2c3");
    expect(reducer(answered, { type: "next", round: NEXT })).toEqual({
      targetColor: "#ff8800",
      options: NEXT.options,
      selectedColor: null,
      phase: "idle",
      score: 1,
    });
  });

  it("start resets the score", () => {
    const answered = answer(startState(ROUND), "#a1b2c3");
    expect(reducer(answered, { type: "start", round: NEXT })).toEqual(startState(NEXT));
  });
});

describe("statusOf", () => {
  it("describes each phase", () => {
    const idle = startState(ROUND);
    expect(statusOf(idle).text).toBe("Pick the hex code for this color");
    expect(statusOf(answer(idle, "#a1b2c3")).text).toBe("Correct!");
    expect(statusOf(answer(idle, "#111111")).text).toBe("Not quite — it was #A1B2C3");
  });
});
