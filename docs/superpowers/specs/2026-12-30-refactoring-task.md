# Refactoring Task: Color Game rules, shared UI, dead code

**Goal:** Bring `ColorGame` to the same shape as `TicTacToe` (pure tested rules + thin `useReducer` UI), fix the bugs found on the way, pull the UI repeated in both games into shared pieces, and remove leftovers from the Vite template.

**Behaviour:** what the user sees and does stays the same, except for the bug fixes listed under "Bugs". Existing UI tests (`ColorGame.test.tsx`, `TicTacToe.test.tsx`, `AppHeader.test.tsx`) must keep passing; they may change only their imports or mocks.

**Tech stack:** React 19, TypeScript 5.9 (strict, `verbatimModuleSyntax`, `erasableSyntaxOnly`), Vite 7, TanStack Router (file routes), Tailwind 4, clsx, Vitest + jsdom + Testing Library, pnpm.

## Current state (what was found)

| # | Where | Problem |
|---|-------|---------|
| 1 | `src/App.tsx`, `src/App.css`, `src/assets/react.svg` | Not imported anywhere since the router was added. Dead code from the template. |
| 2 | `src/utils/index.ts`, `src/types/index.ts` | Color Game rules and types sit in global folders. `GameState` there means something else than `GameState` in `TicTacToe/game.ts`. |
| 3 | `ColorGame/index.tsx` | Reducer, state shape and status text live in the component file. Not unit-tested apart from the UI. |
| 4 | `ColorGame/index.tsx` | `Action` declares `"reset"`, but the reducer does not handle it: dispatching it throws. |
| 5 | `ColorGame/index.tsx` | `score?: number` is optional for no reason, so the code needs `?? 0` / `\|\| 0`. `createStartState` uses `as State` instead of a typed return. `initState` with `targetColor: null` is passed to `useReducer` but always replaced by the init function. |
| 6 | `utils/generateOptions` | Wrong options can repeat each other or the target. Duplicate hex = duplicate React `key` and two "correct" buttons. |
| 7 | `utils/generateOptions` | `sort(() => Math.random() - 0.5)` gives a biased shuffle. |
| 8 | `utils/generateRandomColor` | `Math.random() * 0xffffff` never yields `#ffffff`. Minor. |
| 9 | Rules use `Math.random` directly | Tests have to mock the module (`vi.mock("../../utils")`). |
| 10 | `ColorGame` and `TicTacToe` | Same card classes on `<section>` and the same primary / secondary button classes copied in both files. |
| 11 | `routes/index.tsx` and `routes/color-game/index.tsx` | Two URLs show the same game. The header only links `/`, so `/color-game` is never "active". |

## Bugs to fix

- **B1 (#6):** the options of one round are always 4 different hex codes, and only one of them is the target.
- **B2 (#4):** no action type the reducer does not handle. Either implement `reset` or remove it from `Action`. Recommended: remove it, `start` already restarts.
- **B3 (#7):** use a Fisher–Yates shuffle.

## Target structure

```
src/
  routes/                      # unchanged, except the duplicate route (Task 4)
  shared/
    ui/
      Card.tsx                 # the <section> card shell
      Button.tsx               # variant: "primary" | "secondary"
  widget/
    AppHeader/                 # unchanged
    ColorGame/
      game.ts                  # pure rules + reducer, no React
      game.test.ts
      index.tsx                # thin UI
      ColorGame.test.tsx
    TicTacToe/                 # uses shared Card/Button, rules unchanged
```

`src/utils/` and `src/types/` are deleted.

## Tasks

### Task 1: Remove dead code
- Delete `src/App.tsx`, `src/App.css`, `src/assets/react.svg`.
- Keep `public/vite.svg`: `index.html` uses it as the favicon.
- Check: `pnpm build`, `pnpm lint`, `pnpm test`.

### Task 2: Color Game rules into `ColorGame/game.ts` (TDD)
- Move `generateRandomColor`, `generateOptions`, `generateColors` and the reducer into `game.ts`. Types `ColorGameState`, `Phase = "idle" | "correct" | "wrong"`, `Action`.
- `score: number` (required). `targetColor: string` (not null once started). Typed init function, no `as`.
- Rules take a random source: `type Random = () => number`, default `Math.random`. The reducer gets fresh colors through a function passed in from the component (`useReducer` with a closure, or a `next` action that carries the new round), so the reducer itself stays pure.
- Fix B1, B2, B3 (and #8 if cheap). `statusOf` moves here too.
- `game.test.ts` covers: 4 unique options containing the target; shuffle with a seeded random; `answer` right → score +1, phase `correct`; `answer` wrong → score kept, phase `wrong`; answering twice does nothing; `next` keeps score; `start` resets score to 0.
- Delete `src/utils/` and `src/types/`. In `ColorGame.test.tsx`, mock `./game` (or pass the generator) instead of `../../utils`.

### Task 3: Shared `Card` and `Button`
- `src/shared/ui/Card.tsx`: the `<section>` with the classes both games repeat. Accepts `className` for the differences (`items-center` in TicTacToe, `text-left` in ColorGame).
- `src/shared/ui/Button.tsx`: `variant: "primary" | "secondary"`, extends `ButtonHTMLAttributes`, `type="button"` by default.
- Use both in `ColorGame` and `TicTacToe`. Option buttons and squares stay game-specific.
- No visual change: compare the two pages before and after.

### Task 4: One URL per game
- Decide (ask the user): keep `/` as the Color Game and make `/color-game` redirect to `/`, or make `/` a small home page linking both games. Recommended: redirect, since the header already treats `/` as the Color Game.
- Regenerate `routeTree.gen.ts` through the router plugin (run `pnpm dev` or `pnpm build`), do not edit it by hand.
- Add a test to `AppHeader.test.tsx` if the active-link behaviour changes.

## Constraints

- One commit per task, Conventional Commits (`refactor(color-game): ...`), on a new branch `refactor/color-game-rules` from `main` after `feat/app-header` is merged.
- `pnpm build`, `pnpm lint`, `pnpm test` pass after every task.
- Import test APIs from `vitest` explicitly. Use `import type` for types.
- Out of scope: new features, visual redesign, other games, changing copy in the UI.

## Review focus

1. Options in a round are unique and contain the target exactly once (B1).
2. Score: +1 only on a correct answer, kept on `next`, 0 on `start`; a second click after answering changes nothing.
3. Reducer stays pure: no `Math.random` call inside it during render in StrictMode (double-invoked reducers must give the same result).
4. Pages look the same before and after Task 3.
5. No import left pointing at `src/utils`, `src/types` or `App`.
