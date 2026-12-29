import * as React from "react";
import { Outlet, createRootRoute } from "@tanstack/react-router";
import { AppHeader } from "../widget/AppHeader";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <React.Fragment>
      <AppHeader />
      <main>
        <Outlet />
      </main>
    </React.Fragment>
  );
}
