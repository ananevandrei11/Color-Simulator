import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { generateColors } from "./game";
import { ColorGame } from ".";

vi.mock("./game", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./game")>()),
  generateColors: vi.fn(),
}));

const ROUND_1 = { target: "#a1b2c3", options: ["#111111", "#a1b2c3", "#222222", "#333333"] };
const ROUND_2 = { target: "#ff8800", options: ["#ff8800", "#444444", "#555555", "#666666"] };

beforeEach(() => {
  vi.mocked(generateColors).mockReset();
  vi.mocked(generateColors)
    .mockReturnValueOnce(ROUND_1)
    .mockReturnValueOnce(ROUND_2)
    .mockReturnValue(ROUND_1);
});

function setup() {
  const user = userEvent.setup();
  render(<ColorGame />);
  const option = (hex: string) =>
    within(screen.getByRole("group", { name: "Options" })).getByRole("button", {
      name: new RegExp(hex, "i"),
    });
  return { user, option };
}

describe("ColorGame", () => {
  it("shows the target swatch, an instruction and four options", () => {
    const { option } = setup();
    expect(screen.getByRole("img", { name: "Target color" })).toHaveStyle({
      backgroundColor: "#a1b2c3",
    });
    expect(screen.getByRole("status")).toHaveTextContent("Pick the hex code for this color");
    for (const hex of ROUND_1.options) expect(option(hex)).toBeEnabled();
  });

  it("shows hex codes in upper case", () => {
    const { option } = setup();
    expect(option("#a1b2c3")).toHaveTextContent("#A1B2C3");
  });

  it("a correct pick scores a point and locks the options", async () => {
    const { user, option } = setup();
    await user.click(option("#a1b2c3"));
    expect(screen.getByRole("status")).toHaveTextContent("Correct!");
    expect(screen.getByTestId("score")).toHaveTextContent("1");
    for (const hex of ROUND_1.options) expect(option(hex)).toBeDisabled();
  });

  it("a wrong pick reveals the right answer and keeps the score", async () => {
    const { user, option } = setup();
    await user.click(option("#111111"));
    expect(screen.getByRole("status")).toHaveTextContent("Not quite — it was #A1B2C3");
    expect(screen.getByTestId("score")).toHaveTextContent("0");
  });

  it("after answering, the main button is Next color and starts a new round", async () => {
    const { user, option } = setup();
    await user.click(option("#a1b2c3"));
    await user.click(screen.getByRole("button", { name: "Next color" }));
    expect(screen.getByRole("img", { name: "Target color" })).toHaveStyle({
      backgroundColor: "#ff8800",
    });
    expect(screen.getByRole("status")).toHaveTextContent("Pick the hex code for this color");
    expect(option("#ff8800")).toBeEnabled();
    expect(screen.getByTestId("score")).toHaveTextContent("1");
  });

  it("Restart sets the score back to 0", async () => {
    const { user, option } = setup();
    await user.click(option("#a1b2c3"));
    await user.click(screen.getByRole("button", { name: "Restart" }));
    expect(screen.getByTestId("score")).toHaveTextContent("0");
  });
});
