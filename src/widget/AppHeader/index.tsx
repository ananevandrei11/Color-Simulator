import { Link } from "@tanstack/react-router";

const NAV_ITEMS = [
  { to: "/", label: "Color Game", exact: true },
  { to: "/tic-tac-toe", label: "Tic-Tac-Toe", exact: false },
] as const;

// Router Link sets data-status="active" and aria-current="page" on the current route.
const linkClass =
  "rounded-full px-4 py-1.5 text-sm font-medium text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 data-[status=active]:bg-sky-500 data-[status=active]:text-slate-950 data-[status=active]:shadow-lg data-[status=active]:shadow-sky-500/20";

export function AppHeader() {
  return (
    <header className="mx-auto flex w-[calc(100%-2rem)] max-w-md flex-wrap items-center justify-center gap-3 pt-6 sm:justify-between">
      <Link
        to="/"
        className="flex items-center gap-2 rounded-lg font-semibold tracking-tight text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
      >
        <span
          aria-hidden="true"
          className="size-6 rounded-md bg-[conic-gradient(from_180deg,#f43f5e,#f59e0b,#10b981,#0ea5e9,#8b5cf6,#f43f5e)] ring-1 ring-white/20"
        />
        Color Simulator
      </Link>

      <nav aria-label="Games">
        <ul className="flex gap-1 rounded-full bg-slate-900/80 p-1 ring-1 ring-white/10">
          {NAV_ITEMS.map(({ to, label, exact }) => (
            <li key={to}>
              <Link to={to} activeOptions={{ exact }} className={linkClass}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
