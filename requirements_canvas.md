# Garden Planner Canvas — Requirements

## Element Types

The canvas supports two categories of elements:

- **Plants** — the primary element type, sourced from the plant catalog
- **Structural elements** — paths, raised beds, fences, water features, rocks

All elements share the same interaction model unless otherwise noted.

---

## Placement

- Elements are dragged from a sidebar catalog onto the canvas (create)
- Placed elements can be dragged to reposition on the canvas (move)
- No boundary enforcement — elements may be placed outside the garden perimeter

---

## Selection & Interaction Modes

Clicking a placed element cycles through three modes (Inkscape-style):

1. **Move mode** (first click) — drag to reposition; shows scale handles
2. **Rotate mode** (second click) — drag handles to rotate; shows rotation arc handles
3. **Deselected** (third click or click elsewhere) — back to default

Scale is always proportional (no free distortion).

---

## Group Selection

- **Marquee select** — click-drag on empty canvas to box-select multiple elements
- **Shift+click** — add/remove individual elements from the selection
- Supported group operations: **move**, **rotate**, **delete**

---

## Z-Ordering

- Each element has a **height attribute** (e.g. ground cover = low, tree = tall)
- Z-order is determined automatically by height — taller elements render above shorter ones
- Elements of the same height render in creation order

---

## Icons

- Format: **SVG preferred** (resolution-independent, scales at any zoom level)
- Fallback to raster if SVG is unavailable for a given element

---

## Visual States

| State | Appearance |
|---|---|
| Default | Element icon at position |
| Hovered | Plant name label appears below icon; delete button (×) visible at top-right |
| Selected (move mode) | Highlight ring + scale handles |
| Selected (rotate mode) | Highlight ring + rotation arc handles |

---

## Delete

- A small **× icon** appears in the upper-right corner of an element on hover
- Clicking it removes the element from the canvas

---

## Canvas Navigation

- **Zoom in / out** — `Ctrl +` / `Ctrl -`
- **Pan** — required; three equivalent interactions:
  - `Space` + left mouse drag (primary — consistent with Figma/Inkscape)
  - Middle mouse button drag
  - Two-finger trackpad scroll/drag

---

## Snap to Grid

- **Enabled by default**; user can toggle and configure grid size
- Default grid size: **10 cm**
- Elements snap to the nearest grid point on placement and move

---

## Undo / Redo

- Full undo/redo support with a **history depth of 10 steps**
- Covers: place, move, rotate, scale, delete, group operations

---

## Save Behavior

- **Auto-save** on every change — no explicit Save button required
