"use client";

import { useRef, useState } from "react";
import { Group, Circle, Text, Rect } from "react-konva";
import type Konva from "konva";
import type { PlacedElement, Plant, Garden } from "@aigardenplanner/types";

export type SelectionMode = "none" | "move" | "rotate";

const HEIGHT_ORDER: Record<string, number> = {
  ground: 0,
  low: 1,
  medium: 2,
  tall: 3,
  canopy: 4,
};

const CATEGORY_COLORS: Record<string, string> = {
  vegetable: "#4ade80",
  fruit: "#fb923c",
  herb: "#a3e635",
  flower: "#f472b6",
  tree: "#86efac",
  shrub: "#6ee7b7",
  other: "#94a3b8",
};

interface PlantNodeProps {
  element: PlacedElement;
  plant: Plant;
  garden: Garden;
  selectionMode: SelectionMode;
  snapEnabled: boolean;
  gridSizeCm: number;
  onSelect: (elementId: string) => void;
  onMove: (elementId: string, xPercent: number, yPercent: number) => void;
  onDelete: (elementId: string) => void;
}

function toKonvaCoords(xPercent: number, yPercent: number, garden: Garden) {
  return {
    x: (xPercent / 100) * garden.widthMeters * 100,
    y: (yPercent / 100) * garden.heightMeters * 100,
  };
}

function snapToGrid(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize;
}

export function PlantNode({
  element,
  plant,
  garden,
  selectionMode,
  snapEnabled,
  gridSizeCm,
  onSelect,
  onMove,
  onDelete,
}: PlantNodeProps) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<Konva.Group>(null);

  const { x, y } = toKonvaCoords(element.xPercent, element.yPercent, garden);
  const radius = Math.max(8, (plant.spacingCm / 2) * element.scaleX);
  const color = CATEGORY_COLORS[plant.category] ?? "#94a3b8";
  const isSelected = selectionMode !== "none";

  function handleDragEnd(e: Konva.KonvaEventObject<DragEvent>) {
    const node = e.target;
    let newX = node.x();
    let newY = node.y();
    if (snapEnabled) {
      newX = snapToGrid(newX, gridSizeCm);
      newY = snapToGrid(newY, gridSizeCm);
      node.position({ x: newX, y: newY });
    }
    const xPercent = (newX / (garden.widthMeters * 100)) * 100;
    const yPercent = (newY / (garden.heightMeters * 100)) * 100;
    onMove(element.id, xPercent, yPercent);
  }

  function handleClick(e: Konva.KonvaEventObject<MouseEvent>) {
    e.cancelBubble = true;
    onSelect(element.id);
  }

  function handleTap(e: Konva.KonvaEventObject<TouchEvent>) {
    e.cancelBubble = true;
    onSelect(element.id);
  }

  const zIndex = HEIGHT_ORDER[plant.heightCategory] ?? 0;

  return (
    <Group
      ref={groupRef}
      x={x}
      y={y}
      rotation={element.rotation}
      draggable
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      onTap={handleTap}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      zIndex={zIndex}
    >
      {/* Selection ring */}
      {isSelected && (
        <Circle
          radius={radius + 4}
          stroke={selectionMode === "rotate" ? "#f59e0b" : "#3b82f6"}
          strokeWidth={2}
          fill="transparent"
          listening={false}
        />
      )}

      {/* Plant body */}
      <Circle
        radius={radius}
        fill={color}
        opacity={0.85}
        stroke={isSelected ? "#1d4ed8" : hovered ? "#64748b" : "transparent"}
        strokeWidth={1.5}
      />

      {/* Hover label */}
      {hovered && (
        <Text
          text={plant.commonName}
          fontSize={10}
          fill="#1e293b"
          align="center"
          width={80}
          x={-40}
          y={radius + 4}
          listening={false}
        />
      )}

      {/* Delete button (×) — visible on hover */}
      {hovered && (
        <Group
          x={radius - 2}
          y={-radius + 2}
          onClick={(e: Konva.KonvaEventObject<MouseEvent>) => {
            e.cancelBubble = true;
            onDelete(element.id);
          }}
          onTap={(e: Konva.KonvaEventObject<TouchEvent>) => {
            e.cancelBubble = true;
            onDelete(element.id);
          }}
        >
          <Rect
            width={14}
            height={14}
            x={-7}
            y={-7}
            fill="#ef4444"
            cornerRadius={3}
          />
          <Text
            text="×"
            fontSize={12}
            fill="white"
            align="center"
            width={14}
            x={-7}
            y={-7}
            listening={false}
          />
        </Group>
      )}
    </Group>
  );
}
