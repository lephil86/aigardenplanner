"use client";

import type { Garden, PlacedElement } from "@aigardenplanner/types";

interface PlannerCanvasProps {
  garden: Garden;
  elements: PlacedElement[];
}

export function PlannerCanvas({ garden, elements }: PlannerCanvasProps) {
  // TODO: implement drag-and-drop canvas (e.g. with @dnd-kit or react-konva)
  return (
    <div
      className="relative overflow-hidden rounded-lg border bg-muted"
      style={{ aspectRatio: `${garden.widthMeters} / ${garden.heightMeters}` }}
      aria-label={`Garden canvas for ${garden.name}`}
    >
      {elements.map((el) => (
        <div
          key={el.id}
          className="absolute size-8 rounded-full bg-primary opacity-80"
          style={{
            left: `${el.xPercent}%`,
            top: `${el.yPercent}%`,
            transform: `translate(-50%, -50%) rotate(${el.rotation}deg)`,
          }}
        />
      ))}
      {elements.length === 0 && (
        <p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
          Drag plants here to start planning
        </p>
      )}
    </div>
  );
}
