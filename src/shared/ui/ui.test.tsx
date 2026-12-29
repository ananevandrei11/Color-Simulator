import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "./Button";
import { Card } from "./Card";

describe("Button", () => {
  it("is type=button unless told otherwise", () => {
    render(
      <>
        <Button variant="primary">a</Button>
        <Button variant="secondary" type="submit">b</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "a" })).toHaveAttribute("type", "button");
    expect(screen.getByRole("button", { name: "b" })).toHaveAttribute("type", "submit");
  });

  it("keeps extra classes and native attributes", () => {
    render(<Button variant="primary" className="flex-1" disabled>a</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("flex-1", "bg-sky-500");
    expect(button).toBeDisabled();
  });
});

describe("Card", () => {
  it("is a section with its children and extra classes", () => {
    const { container } = render(<Card className="items-center">hi</Card>);
    expect(container.querySelector("section")).toHaveClass("items-center", "rounded-3xl");
    expect(container).toHaveTextContent("hi");
  });
});
