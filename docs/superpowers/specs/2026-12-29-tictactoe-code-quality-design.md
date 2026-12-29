# Tic-Tac-Toe: code quality, bug fix, tests

Date: 2026-12-29 · Size: small change

## Intent
Make the existing Tic-Tac-Toe game (`src/widget/TicTakToe`) correct and easy to change,
so the visual redesign (a separate, later step) only has to touch the UI.

## Goals
- Fix the bug: a win on the 9th move is reported as "Paritet" (draw).
- Separate game rules from React so they can be tested without rendering.
- Add a test setup (none exists) and tests for the rules and the main UI flow.
- Remove dead/duplicated code.
- Small usability fixes that fall out of the cleanup: show whose turn it is; Reset always available.

## Non-goals
- Visual redesign, Tailwind migration (next step, discussed separately).
- New features: AI opponent, undo/time travel, score counter.

## Approaches
- **A. Pure rules module + `useReducer` (picked).** Rules testable without React; UI becomes thin;
  sets up undo/AI later.
- B. Custom hook `useTicTacToe()`. Slightly less code, but tests have to go through React.
- C. Minimal fix in place. Fastest, but logic stays tangled in the click handler.

Picked A (Claude's recommendation; user left the choice to Claude).

## Design
- `game.ts` (pure): types `Player`, `Cell`, `Board`, `GameState`, `Result` (`{winner: Player} | {draw: true} | null`);
  `calculateWinner(board)`, `getResult(board)` (win checked before draw), `nextPlayer(board)`,
  `play(state, index)` (returns same state if cell taken or game over), `initialState()`.
- Component: `useReducer` with actions `play(index)` and `reset`; each `Square` gets its own
  `onClick` (no `data-index`/event-target parsing); rows rendered from one loop.
- Status line: "Next: X" / "Winner: X" / "Draw".
- Rename `TicTakToe` → `TicTacToe` (folder, component, import in the route).

## Tests
- Vitest + jsdom + React Testing Library + `@testing-library/jest-dom`, `npm test` script.
- `game.test.ts`: every win line, draw, win on the 9th move (regression), occupied cell ignored,
  no moves after game over, turn alternation.
- `TicTacToe.test.tsx`: click to play, status updates, winner shown, reset clears board.

## Left to the builder
Exact file names inside the widget folder, test helper structure.
