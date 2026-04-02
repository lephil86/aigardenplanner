# Canvas Height Shrink Bug — Post-mortem

## Symptom
The Konva canvas collapsed to zero height within ~1–2 seconds of mounting.

## Root Cause
`KonvaCanvas` sets its outer div height from `containerSize` state, and uses a `ResizeObserver` on the inner `containerRef` div to update that state. `containerRef` has a 1px Tailwind `border` on all sides.

`ResizeObserver.contentRect` reports the **content box** — excluding borders. So each observation returned `borderBoxHeight − 2px`. That value was written to state, the outer div shrank 2px, the next observation reported 2px less, and so on until zero (~250 cycles, ~1–2 seconds at browser frame rate).

## Fix
Switch from `entry.contentRect` to `entry.borderBoxSize[0]` in the ResizeObserver callback (`KonvaCanvas.tsx`). The border-box height matches the outer div's explicit height, so subsequent observations are stable.

## Regression Test
`apps/web/components/planner/KonvaCanvas.test.tsx` — renders the canvas, waits 800ms for multiple ResizeObserver cycles, and asserts `offsetHeight > 100`.
