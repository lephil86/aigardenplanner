"use client";

import { useState, useCallback } from "react";

const MAX_HISTORY = 10;

interface UndoRedoResult<T> {
  state: T;
  push: (next: T) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export function useUndoRedo<T>(initial: T): UndoRedoResult<T> {
  const [past, setPast] = useState<T[]>([]);
  const [present, setPresent] = useState<T>(initial);
  const [future, setFuture] = useState<T[]>([]);

  const push = useCallback((next: T) => {
    setPast((p) => [...p.slice(-MAX_HISTORY + 1), present]);
    setPresent(next);
    setFuture([]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present]);

  const undo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1] as T;
      setFuture((f) => [present, ...f]);
      setPresent(previous);
      return p.slice(0, -1);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present]);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0] as T;
      setPast((p) => [...p, present]);
      setPresent(next);
      return f.slice(1);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present]);

  return {
    state: present,
    push,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
}
