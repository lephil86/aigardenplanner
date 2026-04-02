# Canvas Implementation Summary

## Overview

Replaced the placeholder `PlannerCanvas.tsx` stub with a full Konva-based canvas editor for the garden planner. The implementation uses `react-konva` + `konva` as the canvas library (chosen over `@dnd-kit` because the requirements include Transformer handles, pan/zoom, snap to grid, z-ordering, and marquee selection — all native to Konva).

---

## Files Changed

### New Files
| File | Purpose |
|---|---|
| `apps/web/components/planner/KonvaCanvas.tsx` | Main canvas — Stage, grid layer, elements layer, Transformer, pan/zoom, drop target |
| `apps/web/components/planner/PlantNode.tsx` | Konva Group per placed element: colored circle, selection ring, hover label, × delete button |
| `apps/web/components/planner/CanvasToolbar.tsx` | DOM overlay: zoom in/out + %, snap toggle, undo/redo buttons |
| `apps/web/components/planner/PlantSidebarItem.tsx` | Draggable sidebar item (native HTML5 drag, sets `dataTransfer.plantId`) |
| `apps/web/hooks/useUndoRedo.ts` | Generic 10-step undo/redo stack (past/present/future arrays) |

### Modified Files
| File | Change |
|---|---|
| `packages/types/src/index.ts` | Added `HeightCategory` type, `heightCategory` field on `Plant`, `UpdatePlacedElementInput` type |
| `apps/web/lib/mock/seeds.ts` | Added `heightCategory` to all 10 plant seed objects |
| `apps/web/lib/mock/elements.ts` | Added `mockUpdateElement()` — patches element in-memory store |
| `apps/web/app/api/gardens/[id]/elements/[elementId]/route.ts` | Added `PATCH` handler alongside existing `DELETE` |
| `apps/web/hooks/usePlacedElements.ts` | Added `updateElement()` with optimistic update + revert on error |
| `apps/web/app/dashboard/planner/page.tsx` | Fully rewritten: wires KonvaCanvas + sidebar, useUndoRedo, all callbacks |

### Deleted Files
- `apps/web/components/planner/PlannerCanvas.tsx` — replaced by KonvaCanvas

---

## Coordinate System

- **Konva internal units: centimeters** (1 unit = 1 cm). A 5m × 3m garden = 500 × 300 Konva units.
- **DB storage: percentages** (`xPercent`, `yPercent`) — resolution-independent.
- Conversion at render time:
  ```ts
  // percent → konva
  x = (xPercent / 100) * garden.widthMeters * 100
  // konva → percent
  xPercent = (x / (garden.widthMeters * 100)) * 100
  ```

---

## Interactions

### Element Placement
- Drag plant from sidebar (native HTML5 `draggable`) → drop onto canvas `div`
- `handleDrop` converts `clientX/Y` to stage-space percentages accounting for current pan/zoom

### Selection (Inkscape-style cycle)
- **First click on element** → "move" mode: scale anchors visible on Transformer
- **Second click on same element** → "rotate" mode: rotation handle only
- **Third click (or click empty canvas)** → deselect
- Selection ring color: blue (move) / amber (rotate)

### Resize & Rotate
- Uses `Konva.Transformer` with `keepRatio: true`
- `enabledAnchors` toggled: corners only in move mode, `[]` in rotate mode
- `rotateEnabled` only in rotate mode
- On `transformEnd`: calls `onUpdateRotation` (rotation mode) or `onUpdateElement` (scale mode)

### Drag to Reposition
- Each PlantNode `Group` is `draggable`
- On `dragEnd`: snap to grid if enabled, convert to percent, call `onMove`

### Pan
- **Space + drag** or **middle mouse drag**: sets Stage `draggable(true)` temporarily
- **Two-finger trackpad / plain scroll**: translates stage position (`deltaX`/`deltaY`)

### Zoom
- **Ctrl + scroll wheel**: zooms toward cursor (adjusts scale + position)
- **Toolbar +/−**: increments zoom by `ZOOM_STEP = 0.15`
- Range: `ZOOM_MIN = 0.2` to `ZOOM_MAX = 5`
- Initial zoom: fits garden width to container width

### Delete
- **Hover element**: × button appears (top-right of circle)
- **Keyboard**: Delete / Backspace deletes selected element

### Keyboard Shortcuts
| Key | Action |
|---|---|
| `Ctrl+Z` | Undo |
| `Ctrl+Shift+Z` / `Ctrl+Y` | Redo |
| `Delete` / `Backspace` | Delete selected element |
| `Space` + drag | Pan canvas |

### Snap to Grid
- Default grid: **10 cm**
- Toggle via toolbar Grid icon (highlighted when active)
- Grid lines drawn only when snap is enabled
- Snap logic: `Math.round(value / gridSize) * gridSize` applied on `dragEnd`

---

## Z-ordering

Plants render in height order (ground first, canopy last — canopy appears on top):

```ts
const HEIGHT_ORDER = { ground: 0, low: 1, medium: 2, tall: 3, canopy: 4 };
```

Elements layer is sorted by `heightCategory` before rendering. Konva `zIndex` is also set per node.

---

## Undo/Redo

- `useUndoRedo<PlacedElement[]>` stores full snapshots of the elements array
- Max 10 history entries
- `pushHistory(elements)` called before every mutation (create, move, rotate, delete)
- Note: undo/redo restores local UI state only — it does not replay API calls (i.e., undo in the UI may diverge from server if page is refreshed). This is acceptable for the mock backend phase.

---

## Visual Design

Plant circles are colored by category:
```ts
vegetable → #4ade80 (green)
fruit     → #fb923c (orange)
herb      → #a3e635 (lime)
flower    → #f472b6 (pink)
tree      → #86efac (light green)
shrub     → #6ee7b7 (teal)
other     → #94a3b8 (slate)
```

---

## Deferred (not implemented)

- Touch / stylus / pinch-zoom support
- Real SVG plant icons (currently colored circles)
- Marquee group selection (drag on empty canvas to select multiple)
- Copy / paste elements
- Lock element (prevent accidental move)
- Scale-change persistence (Transformer scale updates are converted to position only; `scaleX`/`scaleY` not persisted properly yet)
