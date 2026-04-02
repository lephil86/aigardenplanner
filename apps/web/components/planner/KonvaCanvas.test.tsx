"use client";

import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { KonvaCanvas } from "./KonvaCanvas";
import type { Garden } from "@aigardenplanner/types";

const mockGarden: Garden = {
  id: "g1",
  userId: "u1",
  name: "Test Garden",
  description: null,
  widthMeters: 5,
  heightMeters: 3,
  unit: "metric",
  imageUrl: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const noop = () => {};

describe("KonvaCanvas", () => {
  it("does not shrink to zero height over multiple ResizeObserver cycles", async () => {
    const { container } = render(
      <div style={{ width: 800, height: 600 }}>
        <KonvaCanvas
          garden={mockGarden}
          elements={[]}
          plants={[]}
          onCreateElement={noop}
          onUpdateElement={noop}
          onUpdateRotation={noop}
          onDeleteElement={noop}
          onUndo={noop}
          onRedo={noop}
          canUndo={false}
          canRedo={false}
        />
      </div>
    );

    // Allow ResizeObserver to fire multiple cycles (bug causes ~2px shrink per cycle)
    await new Promise((r) => setTimeout(r, 800));

    // The KonvaCanvas outer div is the first child of our wrapper
    const outerDiv = container.firstElementChild?.firstElementChild as HTMLElement;
    expect(outerDiv.offsetHeight).toBeGreaterThan(100);
  });
});
