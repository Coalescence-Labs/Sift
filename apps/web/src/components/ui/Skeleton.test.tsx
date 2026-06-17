import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Input } from "./Input";
import { Skeleton, ListingCardSkeleton } from "./Skeleton";

describe("Input", () => {
  it("renders with placeholder", () => {
    render(<Input placeholder="Search" />);
    expect(screen.getByPlaceholderText("Search")).toBeTruthy();
  });
});

describe("Skeleton", () => {
  it("renders skeleton and card skeleton", () => {
    render(
      <>
        <Skeleton />
        <ListingCardSkeleton />
      </>,
    );
    expect(screen.getAllByTestId("skeleton").length).toBeGreaterThan(0);
  });
});
