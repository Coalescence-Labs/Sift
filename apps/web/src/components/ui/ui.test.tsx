import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Chip } from "@/components/ui/Chip";
import { ErrorState } from "@/components/ui/ErrorState";
import { Button } from "@/components/ui/Button";

describe("UI components", () => {
  it("renders ErrorState", () => {
    render(<ErrorState message="Something failed" />);
    expect(screen.getByText("Something failed")).toBeTruthy();
  });

  it("renders Button", () => {
    render(<Button type="button">Click</Button>);
    expect(screen.getByRole("button", { name: "Click" })).toBeTruthy();
  });

  it("renders Chip without remove", () => {
    render(<Chip label="Mission" />);
    expect(screen.getByText("Mission")).toBeTruthy();
  });
});
