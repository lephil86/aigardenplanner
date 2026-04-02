"use client";

import { useState, useEffect } from "react";
import type {
  PlacedElement,
  CreatePlacedElementInput,
  UpdatePlacedElementInput,
  ApiResponse,
} from "@aigardenplanner/types";

interface UsePlacedElementsResult {
  elements: PlacedElement[];
  isLoading: boolean;
  error: string | null;
  createElement: (input: CreatePlacedElementInput) => Promise<PlacedElement | null>;
  updateElement: (elementId: string, input: UpdatePlacedElementInput) => Promise<PlacedElement | null>;
  deleteElement: (elementId: string) => Promise<boolean>;
}

export function usePlacedElements(gardenId: string): UsePlacedElementsResult {
  const [elements, setElements] = useState<PlacedElement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchElements() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/gardens/${gardenId}/elements`);
        const json = (await response.json()) as ApiResponse<PlacedElement[]>;
        if (!cancelled) {
          if (json.error) {
            setError(json.error.message);
          } else {
            setElements(json.data ?? []);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unknown error");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void fetchElements();
    return () => {
      cancelled = true;
    };
  }, [gardenId, version]);

  async function createElement(
    input: CreatePlacedElementInput
  ): Promise<PlacedElement | null> {
    try {
      const response = await fetch(`/api/gardens/${gardenId}/elements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const json = (await response.json()) as ApiResponse<PlacedElement>;
      if (json.error) {
        setError(json.error.message);
        return null;
      }
      setVersion((v) => v + 1);
      return json.data;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      return null;
    }
  }

  async function updateElement(
    elementId: string,
    input: UpdatePlacedElementInput
  ): Promise<PlacedElement | null> {
    const previous = elements;
    // Optimistic update
    setElements((els) =>
      els.map((el) => (el.id === elementId ? { ...el, ...input } : el))
    );
    try {
      const response = await fetch(
        `/api/gardens/${gardenId}/elements/${elementId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        }
      );
      const json = (await response.json()) as ApiResponse<PlacedElement>;
      if (json.error) {
        setError(json.error.message);
        setElements(previous);
        return null;
      }
      return json.data;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setElements(previous);
      return null;
    }
  }

  async function deleteElement(elementId: string): Promise<boolean> {
    try {
      const response = await fetch(
        `/api/gardens/${gardenId}/elements/${elementId}`,
        { method: "DELETE" }
      );
      const json = (await response.json()) as ApiResponse<null>;
      if (json.error) {
        setError(json.error.message);
        return false;
      }
      setVersion((v) => v + 1);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      return false;
    }
  }

  return { elements, isLoading, error, createElement, updateElement, deleteElement };
}
