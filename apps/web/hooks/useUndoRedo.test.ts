import { renderHook, act } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { useUndoRedo } from "./useUndoRedo";

describe("useUndoRedo", () => {
  it("initializes with the given value", () => {
    const { result } = renderHook(() => useUndoRedo([1, 2, 3]));
    expect(result.current.state).toEqual([1, 2, 3]);
    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(false);
  });

  it("push moves present to past and sets new present", () => {
    const { result } = renderHook(() => useUndoRedo(["a"]));

    act(() => result.current.push(["a", "b"]));

    expect(result.current.state).toEqual(["a", "b"]);
    expect(result.current.canUndo).toBe(true);
    expect(result.current.canRedo).toBe(false);
  });

  it("undo reverts to previous state", () => {
    const { result } = renderHook(() => useUndoRedo(["a"]));

    act(() => result.current.push(["a", "b"]));
    act(() => result.current.undo());

    expect(result.current.state).toEqual(["a"]);
    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(true);
  });

  it("redo reapplies undone state", () => {
    const { result } = renderHook(() => useUndoRedo(["a"]));

    act(() => result.current.push(["a", "b"]));
    act(() => result.current.undo());
    act(() => result.current.redo());

    expect(result.current.state).toEqual(["a", "b"]);
    expect(result.current.canRedo).toBe(false);
    expect(result.current.canUndo).toBe(true);
  });

  it("push clears redo stack", () => {
    const { result } = renderHook(() => useUndoRedo(0));

    act(() => result.current.push(1));
    act(() => result.current.push(2));
    act(() => result.current.undo());
    // canRedo is true here
    act(() => result.current.push(99)); // new branch
    expect(result.current.canRedo).toBe(false);
    expect(result.current.state).toBe(99);
  });

  it("undo is a no-op when nothing to undo", () => {
    const { result } = renderHook(() => useUndoRedo("init"));

    act(() => result.current.undo());

    expect(result.current.state).toBe("init");
    expect(result.current.canUndo).toBe(false);
  });

  it("redo is a no-op when nothing to redo", () => {
    const { result } = renderHook(() => useUndoRedo("init"));

    act(() => result.current.redo());

    expect(result.current.state).toBe("init");
    expect(result.current.canRedo).toBe(false);
  });

  it("caps history at 10 entries", () => {
    const { result } = renderHook(() => useUndoRedo(0));

    // Push 12 states
    for (let i = 1; i <= 12; i++) {
      act(() => result.current.push(i));
    }

    // We should only be able to undo 10 times, not 12
    let undoCount = 0;
    while (result.current.canUndo) {
      act(() => result.current.undo());
      undoCount++;
    }

    expect(undoCount).toBe(10);
  });

  it("supports multiple undo/redo cycles", () => {
    const { result } = renderHook(() => useUndoRedo(0));

    act(() => result.current.push(1));
    act(() => result.current.push(2));
    act(() => result.current.push(3));

    act(() => result.current.undo()); // back to 2
    act(() => result.current.undo()); // back to 1

    expect(result.current.state).toBe(1);

    act(() => result.current.redo()); // forward to 2

    expect(result.current.state).toBe(2);
    expect(result.current.canRedo).toBe(true);
  });
});
