import { describe, expect, it } from "vitest";
import {
  calculateWinner,
  getResult,
  initialState,
  play,
  type Board,
  type Cell,
  type GameState,
} from "./game";

const emptyBoard = (): Cell[] => Array<Cell>(9).fill(null);

const playMoves = (indices: number[]): GameState =>
  indices.reduce(play, initialState());

describe("initialState", () => {
  it("starts with an empty board, X to move, no result", () => {
    expect(initialState()).toEqual({
      board: emptyBoard(),
      next: "X",
      result: null,
    });
  });
});

describe("calculateWinner", () => {
  it.each([
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ])("detects line %i-%i-%i", (a, b, c) => {
    const board = emptyBoard();
    board[a] = board[b] = board[c] = "O";
    expect(calculateWinner(board)).toEqual({ winner: "O", line: [a, b, c] });
  });

  it("returns null for an empty board", () => {
    expect(calculateWinner(emptyBoard())).toBeNull();
  });

  it("returns null for a line of mixed marks", () => {
    const board: Board = ["X", "O", "X", null, null, null, null, null, null];
    expect(calculateWinner(board)).toBeNull();
  });
});

describe("getResult", () => {
  it("full board without a line is a draw", () => {
    expect(getResult(["X", "O", "X", "X", "O", "O", "O", "X", "X"])).toEqual({
      draw: true,
    });
  });

  it("full board WITH a line is a win, not a draw (regression)", () => {
    expect(getResult(["X", "O", "X", "O", "X", "O", "O", "X", "X"])).toEqual({
      winner: "X",
      line: [0, 4, 8],
    });
  });

  it("unfinished board has no result", () => {
    expect(getResult(emptyBoard())).toBeNull();
  });
});

describe("play", () => {
  it("places X first, then O, then X again", () => {
    const s = playMoves([0, 4]);
    expect(s.board[0]).toBe("X");
    expect(s.board[4]).toBe("O");
    expect(s.next).toBe("X");
    expect(s.result).toBeNull();
  });

  it("does not mutate the previous state", () => {
    const before = initialState();
    play(before, 0);
    expect(before.board[0]).toBeNull();
  });

  it("ignores an occupied cell", () => {
    const s = playMoves([0]);
    expect(play(s, 0)).toBe(s);
  });

  it("ignores moves after a win", () => {
    const s = playMoves([0, 3, 1, 4, 2]);
    expect(s.result).toEqual({ winner: "X", line: [0, 1, 2] });
    expect(play(s, 8)).toBe(s);
  });

  it.each([-1, 9, 1.5, Number.NaN])("ignores invalid index %s", (index) => {
    const s = initialState();
    expect(play(s, index)).toBe(s);
  });

  it("win on the 9th move reports the winner, not a draw", () => {
    const s = playMoves([0, 1, 2, 3, 4, 5, 7, 6, 8]);
    expect(s.result).toEqual({ winner: "X", line: [0, 4, 8] });
  });

  it("full board without a line ends in a draw", () => {
    const s = playMoves([0, 1, 2, 4, 3, 5, 7, 6, 8]);
    expect(s.result).toEqual({ draw: true });
  });
});
