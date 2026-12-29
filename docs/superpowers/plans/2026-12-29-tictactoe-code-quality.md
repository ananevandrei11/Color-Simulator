# Tic-Tac-Toe Code Quality Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the 9th-move win bug, move game rules into a pure tested module, and make the component a thin `useReducer` UI.

**Architecture:** `game.ts` holds pure rules (no React). `TicTacToe` component uses `useReducer(reducer, undefined, initialState)` where the reducer delegates to `play`. Styling stays as-is (CSS module) — redesign is a later step.

**Tech Stack:** React 19, TypeScript 5.9 (strict), Vite 7, pnpm, Vitest + jsdom + React Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-29-tictactoe-code-quality-design.md`

## Global Constraints

- Package manager: pnpm (`pnpm-lock.yaml`). Use `pnpm add -D`.
- `tsconfig.app.json` is strict with `noUnusedLocals`, `verbatimModuleSyntax` (use `import type` for types), `erasableSyntaxOnly` (no enums). `pnpm build` and `pnpm lint` must pass.
- Import test APIs explicitly from `vitest` (no globals).
- Status copy exactly: `Next: X` / `Winner: X` / `Draw`.
- Component and folder name: `TicTacToe` (`src/widget/TicTacToe/`).
- Out of scope: visual redesign, Tailwind, AI, undo, score.

## Review Focus

1. Win on the 9th move → must report the winner, not a draw (the original bug). Test in Task 1.
2. Clicking an occupied square → nothing changes, turn does not switch. Test in Task 1 and Task 2.
3. Clicking after the game is won → board unchanged. Test in Task 1 and Task 2.
4. Reset mid-game (not only after the end) → empty board, `Next: X`. Test in Task 2.
5. Squares are real buttons with accessible names so keyboard users can play → test queries by role in Task 2.

---

### Task 1: Test setup + pure game rules

**Files:**
- Modify: `package.json` (devDeps, `"test": "vitest run"`, `"test:watch": "vitest"`)
- Modify: `vite.config.ts` (add `/// <reference types="vitest/config" />` and `test: { environment: "jsdom", setupFiles: ["./src/test/setup.ts"] }`)
- Create: `src/test/setup.ts` (`import "@testing-library/jest-dom/vitest";` and `afterEach(cleanup)` from `@testing-library/react`)
- Create: `src/widget/TicTacToe/game.ts`
- Test: `src/widget/TicTacToe/game.test.ts`

**Interfaces:**
- Produces (from `game.ts`):
  - `type Player = "X" | "O"`, `type Cell = Player | null`, `type Board = readonly Cell[]` (length 9)
  - `type Result = { winner: Player; line: readonly [number, number, number] } | { draw: true } | null`
  - `type GameState = { board: Board; next: Player; result: Result }`
  - `initialState(): GameState` — empty board, `next: "X"`, `result: null`
  - `calculateWinner(board: Board): { winner: Player; line: readonly [number, number, number] } | null`
  - `getResult(board: Board): Result` — winner checked **before** draw
  - `play(state: GameState, index: number): GameState` — returns the **same object** if `result !== null`, index out of 0–8 / non-integer, or cell occupied; otherwise new state with cell set, `next` flipped, `result = getResult(newBoard)`

- [ ] **Step 1: Install dev deps**

Run: `pnpm add -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom @testing-library/user-event`
Expected: installs without peer errors.

- [ ] **Step 2: Add config, setup file and scripts** as listed under Files.

- [ ] **Step 3: Write failing tests in `game.test.ts`**

```ts
describe("calculateWinner", () => {
  it.each([[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]])(
    "detects line %i-%i-%i", (a, b, c) => {
      const board = Array<Cell>(9).fill(null); board[a] = board[b] = board[c] = "O";
      expect(calculateWinner(board)).toEqual({ winner: "O", line: [a, b, c] });
    });
  it("returns null for empty board", () => expect(calculateWinner(Array(9).fill(null))).toBeNull());
});

describe("getResult", () => {
  it("full board without line is a draw", () =>
    expect(getResult(["X","O","X","X","O","O","O","X","X"])).toEqual({ draw: true }));
  it("full board WITH a line is a win, not a draw (regression)", () =>
    expect(getResult(["X","O","X","O","X","O","O","X","X"])).toEqual({ winner: "X", line: [0,4,8] }));
  it("unfinished board is null", () => expect(getResult(Array(9).fill(null))).toBeNull());
});

describe("play", () => {
  // helper: playMoves(indices: number[]): GameState = indices.reduce(play, initialState())
  it("places X first, then O", ...);          // board[0]==="X", board[4]==="O", next==="X"
  it("ignores occupied cell", ...);            // s = playMoves([0]); expect(play(s, 0)).toBe(s)
  it("ignores moves after a win", ...);        // s = playMoves([0,3,1,4,2]); result.winner==="X"; play(s,8) toBe s
  it("ignores invalid index", ...);            // -1, 9, 1.5 each return same state
  it("win on 9th move reports winner", ...);   // playMoves([0,1,2,3,4,5,7,6,8]).result toEqual { winner: "X", line: [0,4,8] }
});
```

The 9th-move sequence `[0,1,2,3,4,5,7,6,8]` is checked by hand: no line is complete before move 9, and move 9 (X at 8) completes only 0-4-8.

- [ ] **Step 4: Run** `pnpm test` — Expected: FAIL, module `./game` not found.

- [ ] **Step 5: Implement `game.ts`** per Interfaces. Win lines as a `const` tuple array.

- [ ] **Step 6: Run** `pnpm test && pnpm build && pnpm lint` — Expected: all pass.

- [ ] **Step 7: Commit**

```bash
git add package.json pnpm-lock.yaml vite.config.ts src/test src/widget/TicTacToe/game.ts src/widget/TicTacToe/game.test.ts
git commit -m "feat(tic-tac-toe): pure game rules with tests, fix 9th-move win"
```

### Task 2: Thin component on `useReducer` + rename

**Files:**
- Move: `src/widget/TicTakToe/` → `src/widget/TicTacToe/` (`git mv` index.tsx and style.module.css; game files from Task 1 already live there)
- Modify: `src/widget/TicTacToe/index.tsx` (rewrite)
- Modify: `src/routes/tic-tac-toe/index.tsx` (import `{ TicTacToe } from "../../widget/TicTacToe"`)
- Modify: `src/widget/TicTacToe/style.module.css` only if needed for the status line / Reset placement
- Test: `src/widget/TicTacToe/TicTacToe.test.tsx`

**Interfaces:**
- Consumes: `initialState`, `play`, `GameState`, `Player` from `./game`
- Produces: `export function TicTacToe(): JSX.Element`
- Internal: `type Action = { type: "play"; index: number } | { type: "reset" }`; `reducer(state, action)`.
- Each square: `<button type="button" aria-label={`Square ${i + 1}`} onClick={() => dispatch({type:"play", index:i})}>`; rows from one `[0,1,2].map(row => ...)` loop; delete `data-index`, event-target parsing, unused `onSquareClick`.
- Status `<p role="status">` with `Next: X` / `Winner: X` / `Draw`. Reset button always rendered.

- [ ] **Step 1: `git mv` the folder and fix the route import**; run `pnpm build` — Expected: PASS.

- [ ] **Step 2: Write failing tests in `TicTacToe.test.tsx`** (use `userEvent.setup()`, query squares by `getByRole("button", { name: "Square 1" })`)

  - `shows "Next: X" initially` → `getByRole("status")` has text `Next: X`
  - `clicking a square places X and switches to O` → square 1 text `X`, status `Next: O`
  - `clicking an occupied square does nothing` → click square 1 twice; status still `Next: O`, square 1 `X`
  - `shows the winner and blocks further moves` → click 1,4,2,5,3 → status `Winner: X`; click square 9 → still empty
  - `shows Draw` → click squares 1,2,3,5,4,6,8,7,9 (indices `[0,1,2,4,3,5,7,6,8]`, no line at any point) → status `Draw`
  - `win on the 9th click shows the winner` → click squares 1,2,3,4,5,6,8,7,9 → status `Winner: X`
  - `reset mid-game clears board` → click 1, click `Reset` → all squares empty, status `Next: X`

- [ ] **Step 3: Run** `pnpm test` — Expected: new tests FAIL (no status element / aria-labels).

- [ ] **Step 4: Rewrite `index.tsx`** per Interfaces.

- [ ] **Step 5: Run** `pnpm test && pnpm build && pnpm lint` — Expected: all pass.

- [ ] **Step 6: Commit**

```bash
git add -A src/widget src/routes/tic-tac-toe
git commit -m "refactor(tic-tac-toe): rename to TicTacToe, thin useReducer component, UI tests"
```
