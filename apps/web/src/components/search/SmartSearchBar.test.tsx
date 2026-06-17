import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SmartSearchBar } from "@/components/search/SmartSearchBar";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";

describe("SmartSearchBar", () => {
  it("submits query on form submit", () => {
    let submitted = "";
    render(
      <SmartSearchBar
        value="Mission 2 bed"
        onChange={() => {}}
        onSubmit={(v) => {
          submitted = v;
        }}
      />,
    );
    fireEvent.submit(screen.getByRole("button", { name: "Sift" }));
    expect(submitted).toBe("Mission 2 bed");
  });
});

describe("Chip", () => {
  it("renders label and remove button", () => {
    const onRemove = vi.fn();
    render(<Chip label="2+ beds" onRemove={onRemove} />);
    fireEvent.click(screen.getByLabelText("Remove 2+ beds"));
    expect(onRemove).toHaveBeenCalled();
  });
});

describe("EmptyState", () => {
  it("renders title and description", () => {
    render(<EmptyState title="No results" description="Try again" />);
    expect(screen.getByText("No results")).toBeTruthy();
    expect(screen.getByText("Try again")).toBeTruthy();
  });
});
