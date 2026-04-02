import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { CanvasToolbar } from "./CanvasToolbar";

function makeProps(overrides = {}) {
  return {
    zoom: 1,
    onZoomIn: vi.fn(),
    onZoomOut: vi.fn(),
    snapEnabled: false,
    onSnapToggle: vi.fn(),
    canUndo: false,
    canRedo: false,
    onUndo: vi.fn(),
    onRedo: vi.fn(),
    ...overrides,
  };
}

describe("CanvasToolbar", () => {
  it("displays zoom percentage", () => {
    render(<CanvasToolbar {...makeProps({ zoom: 1.5 })} />);
    expect(screen.getByText("150%")).toBeDefined();
  });

  it("rounds zoom percentage", () => {
    render(<CanvasToolbar {...makeProps({ zoom: 0.333 })} />);
    expect(screen.getByText("33%")).toBeDefined();
  });

  it("calls onZoomIn when + button clicked", async () => {
    const props = makeProps();
    render(<CanvasToolbar {...props} />);
    await userEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(props.onZoomIn).toHaveBeenCalledOnce();
  });

  it("calls onZoomOut when − button clicked", async () => {
    const props = makeProps();
    render(<CanvasToolbar {...props} />);
    await userEvent.click(screen.getByRole("button", { name: "Zoom out" }));
    expect(props.onZoomOut).toHaveBeenCalledOnce();
  });

  it("undo button is disabled when canUndo is false", () => {
    render(<CanvasToolbar {...makeProps({ canUndo: false })} />);
    const undoBtn = screen.getByRole("button", { name: "Undo" });
    expect((undoBtn as HTMLButtonElement).disabled).toBe(true);
  });

  it("undo button is enabled when canUndo is true", () => {
    render(<CanvasToolbar {...makeProps({ canUndo: true })} />);
    const undoBtn = screen.getByRole("button", { name: "Undo" });
    expect((undoBtn as HTMLButtonElement).disabled).toBe(false);
  });

  it("calls onUndo when undo button clicked", async () => {
    const props = makeProps({ canUndo: true });
    render(<CanvasToolbar {...props} />);
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(props.onUndo).toHaveBeenCalledOnce();
  });

  it("redo button is disabled when canRedo is false", () => {
    render(<CanvasToolbar {...makeProps({ canRedo: false })} />);
    const redoBtn = screen.getByRole("button", { name: "Redo" });
    expect((redoBtn as HTMLButtonElement).disabled).toBe(true);
  });

  it("calls onRedo when redo button clicked", async () => {
    const props = makeProps({ canRedo: true });
    render(<CanvasToolbar {...props} />);
    await userEvent.click(screen.getByRole("button", { name: "Redo" }));
    expect(props.onRedo).toHaveBeenCalledOnce();
  });

  it("snap button has aria-pressed=false when snap disabled", () => {
    render(<CanvasToolbar {...makeProps({ snapEnabled: false })} />);
    const snapBtn = screen.getByRole("button", { name: "Enable snap to grid" });
    expect(snapBtn.getAttribute("aria-pressed")).toBe("false");
  });

  it("snap button has aria-pressed=true when snap enabled", () => {
    render(<CanvasToolbar {...makeProps({ snapEnabled: true })} />);
    const snapBtn = screen.getByRole("button", { name: "Disable snap to grid" });
    expect(snapBtn.getAttribute("aria-pressed")).toBe("true");
  });

  it("calls onSnapToggle when snap button clicked", async () => {
    const props = makeProps();
    render(<CanvasToolbar {...props} />);
    await userEvent.click(screen.getByRole("button", { name: "Enable snap to grid" }));
    expect(props.onSnapToggle).toHaveBeenCalledOnce();
  });
});
