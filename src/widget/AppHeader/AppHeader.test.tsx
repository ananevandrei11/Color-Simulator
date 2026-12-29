import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from "@tanstack/react-router";
import { AppHeader } from ".";

function renderAt(path: string) {
  const rootRoute = createRootRoute({
    component: () => (
      <>
        <AppHeader />
        <Outlet />
      </>
    ),
  });
  const routeTree = rootRoute.addChildren([
    createRoute({ getParentRoute: () => rootRoute, path: "/", component: () => <p>home page</p> }),
    createRoute({
      getParentRoute: () => rootRoute,
      path: "/tic-tac-toe",
      component: () => <p>ttt page</p>,
    }),
  ]);
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  render(<RouterProvider router={router} />);
}

const nav = () => screen.getByRole("navigation", { name: "Games" });

describe("AppHeader", () => {
  it("marks only Color Game as current on /", async () => {
    renderAt("/");
    await screen.findByText("home page");
    expect(within(nav()).getByRole("link", { name: "Color Game" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(nav()).getByRole("link", { name: "Tic-Tac-Toe" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("marks only Tic-Tac-Toe as current on /tic-tac-toe", async () => {
    renderAt("/tic-tac-toe");
    await screen.findByText("ttt page");
    expect(within(nav()).getByRole("link", { name: "Tic-Tac-Toe" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(nav()).getByRole("link", { name: "Color Game" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("navigates between games", async () => {
    renderAt("/");
    await screen.findByText("home page");
    await userEvent.click(within(nav()).getByRole("link", { name: "Tic-Tac-Toe" }));
    expect(await screen.findByText("ttt page")).toBeInTheDocument();
  });
});
