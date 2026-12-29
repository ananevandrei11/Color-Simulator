import { createFileRoute } from "@tanstack/react-router";
import { TicTacToe } from "../../widget/TicTacToe";

export const Route = createFileRoute("/tic-tac-toe/")({
  component: RouteComponent,
});

function RouteComponent() {
  return <TicTacToe />;
}
