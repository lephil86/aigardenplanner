"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { Stage, Layer, Line, Rect, Transformer } from "react-konva";
import type Konva from "konva";
import type { PlacedElement, Plant, Garden } from "@aigardenplanner/types";
import { PlantNode } from "./PlantNode";
import type { SelectionMode } from "./PlantNode";
import { CanvasToolbar } from "./CanvasToolbar";

const ZOOM_STEP = 0.15;
const ZOOM_MIN = 0.2;
const ZOOM_MAX = 5;
const DEFAULT_GRID_SIZE_CM = 10;

interface KonvaCanvasProps {
  garden: Garden;
  elements: PlacedElement[];
  plants: Plant[];
  onCreateElement: (plantId: string, xPercent: number, yPercent: number) => void;
  onUpdateElement: (elementId: string, xPercent: number, yPercent: number) => void;
  onUpdateRotation: (elementId: string, rotation: number) => void;
  onDeleteElement: (elementId: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

// Convert stage pointer position to garden percent coords
function stageToPercent(
  stageX: number,
  stageY: number,
  stage: Konva.Stage,
  garden: Garden
): { xPercent: number; yPercent: number } {
  const scale = stage.scaleX();
  const pos = stage.position();
  const gardenWidthPx = garden.widthMeters * 100 * scale;
  const gardenHeightPx = garden.heightMeters * 100 * scale;
  const relX = (stageX - pos.x) / gardenWidthPx;
  const relY = (stageY - pos.y) / gardenHeightPx;
  return {
    xPercent: Math.max(0, Math.min(100, relX * 100)),
    yPercent: Math.max(0, Math.min(100, relY * 100)),
  };
}

export function KonvaCanvas({
  garden,
  elements,
  plants,
  onCreateElement,
  onUpdateElement,
  onUpdateRotation,
  onDeleteElement,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: KonvaCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);

  const [containerSize, setContainerSize] = useState({ width: 800, height: 500 });
  const [zoom, setZoom] = useState(1);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [gridSizeCm] = useState(DEFAULT_GRID_SIZE_CM);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectionMode, setSelectionMode] = useState<SelectionMode>("none");
  const [isPanning, setIsPanning] = useState(false);
  const spaceHeld = useRef(false);

  const plantMap = new Map(plants.map((p) => [p.id, p]));

  // Fit stage to container on mount and resize
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      // Use borderBoxSize so that the 1px border on containerRef doesn't cause
      // a 2px-per-cycle shrink loop (contentRect excludes borders).
      const borderBox = entry.borderBoxSize?.[0];
      const width = borderBox?.inlineSize ?? entry.contentRect.width;
      const height = borderBox?.blockSize ?? entry.contentRect.height;
      if (width === 0 || height === 0) return;
      setContainerSize({ width, height });
      // Fit garden to container width on first load
      if (stageRef.current) {
        const gardenWidthCm = garden.widthMeters * 100;
        const scale = width / gardenWidthCm;
        const fitZoom = Math.min(scale, ZOOM_MAX);
        setZoom(fitZoom);
        stageRef.current.scale({ x: fitZoom, y: fitZoom });
        stageRef.current.position({ x: 0, y: 0 });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [garden.widthMeters]);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.code === "Space") {
        spaceHeld.current = true;
        if (stageRef.current) stageRef.current.container().style.cursor = "grab";
      }
      if (e.key === "z" && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
        e.preventDefault();
        onUndo();
      }
      if (
        (e.key === "z" && (e.ctrlKey || e.metaKey) && e.shiftKey) ||
        (e.key === "y" && (e.ctrlKey || e.metaKey))
      ) {
        e.preventDefault();
        onRedo();
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        onDeleteElement(selectedId);
        setSelectedId(null);
        setSelectionMode("none");
      }
    }
    function handleKeyUp(e: KeyboardEvent) {
      if (e.code === "Space") {
        spaceHeld.current = false;
        if (stageRef.current) {
          stageRef.current.draggable(false);
          stageRef.current.container().style.cursor = "default";
        }
        setIsPanning(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [onUndo, onRedo, onDeleteElement, selectedId]);

  // Attach transformer to selected node
  useEffect(() => {
    const tr = transformerRef.current;
    const stage = stageRef.current;
    if (!tr || !stage) return;

    if (!selectedId || selectionMode === "none") {
      tr.nodes([]);
      tr.getLayer()?.batchDraw();
      return;
    }

    const node = stage.findOne(`#${selectedId}`);
    if (node) {
      tr.nodes([node]);
      tr.enabledAnchors(
        selectionMode === "rotate"
          ? []
          : ["top-left", "top-right", "bottom-left", "bottom-right"]
      );
      tr.rotateEnabled(selectionMode === "rotate");
      tr.keepRatio(true);
      tr.getLayer()?.batchDraw();
    }
  }, [selectedId, selectionMode]);

  function handleWheel(e: Konva.KonvaEventObject<WheelEvent>) {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;

    if (e.evt.ctrlKey || e.evt.metaKey) {
      // Zoom toward cursor
      const oldScale = stage.scaleX();
      const pointer = stage.getPointerPosition() ?? { x: 0, y: 0 };
      const mousePointTo = {
        x: (pointer.x - stage.x()) / oldScale,
        y: (pointer.y - stage.y()) / oldScale,
      };
      const direction = e.evt.deltaY < 0 ? 1 : -1;
      const newScale = Math.max(
        ZOOM_MIN,
        Math.min(ZOOM_MAX, oldScale * (1 + direction * ZOOM_STEP))
      );
      stage.scale({ x: newScale, y: newScale });
      stage.position({
        x: pointer.x - mousePointTo.x * newScale,
        y: pointer.y - mousePointTo.y * newScale,
      });
      setZoom(newScale);
    } else {
      // Pan with two-finger scroll / trackpad
      stage.position({
        x: stage.x() - e.evt.deltaX,
        y: stage.y() - e.evt.deltaY,
      });
    }
    stage.batchDraw();
  }

  function handleStageMouseDown(e: Konva.KonvaEventObject<MouseEvent>) {
    // Middle mouse or space+left → pan
    if (e.evt.button === 1 || spaceHeld.current) {
      stageRef.current?.draggable(true);
      setIsPanning(true);
      stageRef.current?.container().style.setProperty("cursor", "grabbing");
      return;
    }
    // Click on empty stage → deselect
    if (e.target === stageRef.current) {
      setSelectedId(null);
      setSelectionMode("none");
    }
  }

  function handleStageMouseUp() {
    if (isPanning) {
      stageRef.current?.draggable(false);
      setIsPanning(false);
      stageRef.current?.container().style.setProperty(
        "cursor",
        spaceHeld.current ? "grab" : "default"
      );
    }
  }

  function handleTransformEnd(e: Konva.KonvaEventObject<Event>) {
    if (!selectedId) return;
    const node = e.target;
    if (selectionMode === "rotate") {
      onUpdateRotation(selectedId, node.rotation());
    } else {
      // Scale changed — update scaleX/scaleY via position re-calc
      const stage = stageRef.current;
      if (!stage) return;
      const xPercent = (node.x() / (garden.widthMeters * 100)) * 100;
      const yPercent = (node.y() / (garden.heightMeters * 100)) * 100;
      onUpdateElement(selectedId, xPercent, yPercent);
    }
  }

  function handleSelect(elementId: string) {
    if (selectedId === elementId) {
      setSelectionMode((m) => {
        if (m === "none") return "move";
        if (m === "move") return "rotate";
        return "none";
      });
    } else {
      setSelectedId(elementId);
      setSelectionMode("move");
    }
  }

  // HTML drop from sidebar
  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const plantId = e.dataTransfer.getData("plantId");
    if (!plantId) return;
    const stage = stageRef.current;
    if (!stage) return;
    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!containerRect) return;
    const stageX = e.clientX - containerRect.left;
    const stageY = e.clientY - containerRect.top;
    const { xPercent, yPercent } = stageToPercent(stageX, stageY, stage, garden);
    onCreateElement(plantId, xPercent, yPercent);
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  }

  const applyZoom = useCallback((newZoom: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const clamped = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, newZoom));
    stage.scale({ x: clamped, y: clamped });
    setZoom(clamped);
    stage.batchDraw();
  }, []);

  // Grid lines
  const gardenWidthCm = garden.widthMeters * 100;
  const gardenHeightCm = garden.heightMeters * 100;
  const gridLines: React.ReactNode[] = [];
  for (let x = 0; x <= gardenWidthCm; x += gridSizeCm) {
    gridLines.push(
      <Line
        key={`vl-${x}`}
        points={[x, 0, x, gardenHeightCm]}
        stroke="#e2e8f0"
        strokeWidth={0.5}
        listening={false}
      />
    );
  }
  for (let y = 0; y <= gardenHeightCm; y += gridSizeCm) {
    gridLines.push(
      <Line
        key={`hl-${y}`}
        points={[0, y, gardenWidthCm, y]}
        stroke="#e2e8f0"
        strokeWidth={0.5}
        listening={false}
      />
    );
  }

  const sortedElements = [...elements].sort((a, b) => {
    const pa = plantMap.get(a.plantId);
    const pb = plantMap.get(b.plantId);
    const ha = pa ? (["ground", "low", "medium", "tall", "canopy"].indexOf(pa.heightCategory)) : 0;
    const hb = pb ? (["ground", "low", "medium", "tall", "canopy"].indexOf(pb.heightCategory)) : 0;
    return ha - hb;
  });

  return (
    <div className="relative w-full" style={{ height: containerSize.height || 500 }}>
      <div
        ref={containerRef}
        className="absolute inset-0 overflow-hidden rounded-lg border bg-white"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <Stage
          ref={stageRef}
          width={containerSize.width}
          height={containerSize.height}
          onWheel={handleWheel}
          onMouseDown={handleStageMouseDown}
          onMouseUp={handleStageMouseUp}
          scaleX={zoom}
          scaleY={zoom}
        >
          {/* Grid layer */}
          <Layer listening={false}>
            <Rect
              x={0}
              y={0}
              width={gardenWidthCm}
              height={gardenHeightCm}
              fill="#f8fafc"
            />
            {snapEnabled && gridLines}
            {/* Garden border */}
            <Rect
              x={0}
              y={0}
              width={gardenWidthCm}
              height={gardenHeightCm}
              stroke="#cbd5e1"
              strokeWidth={1}
              fill="transparent"
              listening={false}
            />
          </Layer>

          {/* Elements layer */}
          <Layer>
            {sortedElements.map((el) => {
              const plant = plantMap.get(el.plantId);
              if (!plant) return null;
              return (
                <PlantNode
                  key={el.id}
                  element={el}
                  plant={plant}
                  garden={garden}
                  selectionMode={selectedId === el.id ? selectionMode : "none"}
                  snapEnabled={snapEnabled}
                  gridSizeCm={gridSizeCm}
                  onSelect={handleSelect}
                  onMove={onUpdateElement}
                  onDelete={(id) => {
                    onDeleteElement(id);
                    if (selectedId === id) {
                      setSelectedId(null);
                      setSelectionMode("none");
                    }
                  }}
                />
              );
            })}
            <Transformer
              ref={transformerRef}
              boundBoxFunc={(oldBox, newBox) => {
                if (newBox.width < 10 || newBox.height < 10) return oldBox;
                return newBox;
              }}
              onTransformEnd={handleTransformEnd}
            />
          </Layer>
        </Stage>
      </div>

      <CanvasToolbar
        zoom={zoom}
        onZoomIn={() => applyZoom(zoom + ZOOM_STEP)}
        onZoomOut={() => applyZoom(zoom - ZOOM_STEP)}
        snapEnabled={snapEnabled}
        onSnapToggle={() => setSnapEnabled((s) => !s)}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={onUndo}
        onRedo={onRedo}
      />
    </div>
  );
}
