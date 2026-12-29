import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TicTacToe } from ".";

const square = (n: number) =>
  screen.getByRole("button", { name: new RegExp(`^Square ${n}\\b`) });

function setup() {
  const user = userEvent.setup();
  render(<TicTacToe />);
  const clickSquares = async (...ns: number[]) => {
    for (const n of ns) await user.click(square(n));
  };
  return { user, clickSquares };
}

describe("TicTacToe", () => {
  it('shows "Next: X" initially', () => {
    setup();
    expect(screen.getByRole("status")).toHaveTextContent("Next: X");
  });

  it("clicking a square places X and switches to O", async () => {
    const { clickSquares } = setup();
    await clickSquares(1);
    expect(square(1)).toHaveAccessibleName("Square 1, X");
    expect(screen.getByRole("status")).toHaveTextContent("Next: O");
  });

  it("square names tell screen readers what each square holds", async () => {
    const { clickSquares } = setup();
    expect(square(1)).toHaveAccessibleName("Square 1, empty");
    await clickSquares(1, 2);
    expect(square(1)).toHaveAccessibleName("Square 1, X");
    expect(square(2)).toHaveAccessibleName("Square 2, O");
  });

  it("clicking an occupied square does nothing", async () => {
    const { clickSquares } = setup();
    await clickSquares(1, 1);
    expect(square(1)).toHaveAccessibleName("Square 1, X");
    expect(screen.getByRole("status")).toHaveTextContent("Next: O");
  });

  it("shows the winner and blocks further moves", async () => {
    const { clickSquares } = setup();
    await clickSquares(1, 4, 2, 5, 3);
    expect(screen.getByRole("status")).toHaveTextContent("Winner: X");
    await clickSquares(9);
    expect(square(9)).toHaveAccessibleName("Square 9, empty");
    expect(screen.getByRole("status")).toHaveTextContent("Winner: X");
  });

  it("shows Draw", async () => {
    const { clickSquares } = setup();
    await clickSquares(1, 2, 3, 5, 4, 6, 8, 7, 9);
    expect(screen.getByRole("status")).toHaveTextContent("Draw");
  });

  it("win on the 9th click shows the winner", async () => {
    const { clickSquares } = setup();
    await clickSquares(1, 2, 3, 4, 5, 6, 8, 7, 9);
    expect(screen.getByRole("status")).toHaveTextContent("Winner: X");
  });

  it("reset mid-game clears the board", async () => {
    const { user, clickSquares } = setup();
    await clickSquares(1);
    await user.click(screen.getByRole("button", { name: "Reset" }));
    for (let n = 1; n <= 9; n += 1)
      expect(square(n)).toHaveAccessibleName(`Square ${n}, empty`);
    expect(screen.getByRole("status")).toHaveTextContent("Next: X");
  });

  it('after the game ends the button reads "Play again" and starts a new game', async () => {
    const { user, clickSquares } = setup();
    await clickSquares(1, 4, 2, 5, 3);
    expect(screen.queryByRole("button", { name: "Reset" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Play again" }));
    expect(screen.getByRole("status")).toHaveTextContent("Next: X");
    expect(square(1)).toHaveAccessibleName("Square 1, empty");
  });
});
