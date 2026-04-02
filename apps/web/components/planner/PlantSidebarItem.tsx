"use client";

import type { Plant } from "@aigardenplanner/types";

interface PlantSidebarItemProps {
  plant: Plant;
}

export function PlantSidebarItem({ plant }: PlantSidebarItemProps) {
  function handleDragStart(e: React.DragEvent<HTMLDivElement>) {
    e.dataTransfer.setData("plantId", plant.id);
    e.dataTransfer.effectAllowed = "copy";
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="cursor-grab rounded-md border bg-card px-3 py-2 text-sm hover:bg-accent active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      role="button"
      tabIndex={0}
      aria-label={`Drag ${plant.commonName} onto the canvas`}
    >
      <span className="font-medium">{plant.commonName}</span>
      <span className="block text-xs text-muted-foreground capitalize">
        {plant.category} · {plant.heightCategory}
      </span>
    </div>
  );
}
