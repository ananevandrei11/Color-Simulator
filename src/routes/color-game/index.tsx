import { createFileRoute, redirect } from "@tanstack/react-router";

// Old address: the Color Game lives at "/".
export const Route = createFileRoute("/color-game/")({
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});
