import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { PlantSidebarItem } from "./PlantSidebarItem";
import type { Plant } from "@aigardenplanner/types";

const mockPlant: Plant = {
  id: "plant-1",
  commonName: "Tomato",
  latinName: "Solanum lycopersicum",
  category: "vegetable",
  heightCategory: "medium",
  spacingCm: 60,
  sunRequirement: "full-sun",
  waterRequirement: "medium",
  daysToMaturity: 80,
  iconUrl: null,
};

describe("PlantSidebarItem", () => {
  it("renders plant common name", () => {
    render(<PlantSidebarItem plant={mockPlant} />);
    expect(screen.getByText("Tomato")).toBeDefined();
  });

  it("renders category and height category", () => {
    render(<PlantSidebarItem plant={mockPlant} />);
    expect(screen.getByText("vegetable · medium")).toBeDefined();
  });

  it("has draggable attribute", () => {
    render(<PlantSidebarItem plant={mockPlant} />);
    const el = screen.getByRole("button");
    expect(el.getAttribute("draggable")).toBe("true");
  });

  it("has accessible aria-label with plant name", () => {
    render(<PlantSidebarItem plant={mockPlant} />);
    expect(
      screen.getByRole("button", { name: "Drag Tomato onto the canvas" })
    ).toBeDefined();
  });

  it("is keyboard focusable (tabIndex=0)", () => {
    render(<PlantSidebarItem plant={mockPlant} />);
    const el = screen.getByRole("button");
    expect((el as HTMLElement).tabIndex).toBe(0);
  });

  it("renders herb category correctly", () => {
    const herb: Plant = { ...mockPlant, id: "plant-2", commonName: "Basil", category: "herb", heightCategory: "low" };
    render(<PlantSidebarItem plant={herb} />);
    expect(screen.getByText("herb · low")).toBeDefined();
  });
});
