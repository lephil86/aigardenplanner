"use client";

import { useState, useEffect } from "react";
import type { Garden, CreateGardenInput, ApiResponse } from "@aigardenplanner/types";

const STORAGE_KEY = "mock_gardens";

function loadFromStorage(): Garden[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Garden[]) : [];
  } catch {
    return [];
  }
}

function saveToStorage(gardens: Garden[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(gardens));
  } catch {
    // storage unavailable — silently ignore
  }
}

interface UseGardensResult {
  gardens: Garden[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  createGarden: (input: CreateGardenInput) => Promise<Garden | null>;
  deleteGarden: (id: string) => Promise<boolean>;
}

export function useGardens(): UseGardensResult {
  const [gardens, setGardens] = useState<Garden[]>(() => loadFromStorage());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchGardens() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/gardens");
        const json = (await response.json()) as ApiResponse<Garden[]>;
        if (!cancelled) {
          if (json.error) {
            setError(json.error.message);
          } else {
            const fetched = json.data ?? [];
            setGardens(fetched);
            saveToStorage(fetched);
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

    void fetchGardens();
    return () => {
      cancelled = true;
    };
  }, [version]);

  async function createGarden(input: CreateGardenInput): Promise<Garden | null> {
    try {
      const response = await fetch("/api/gardens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const json = (await response.json()) as ApiResponse<Garden>;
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

  async function deleteGarden(id: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/gardens/${id}`, { method: "DELETE" });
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

  return {
    gardens,
    isLoading,
    error,
    refetch: () => setVersion((v) => v + 1),
    createGarden,
    deleteGarden,
  };
}
