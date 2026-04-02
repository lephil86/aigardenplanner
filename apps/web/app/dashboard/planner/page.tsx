"use client";

import { useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { KonvaCanvas } from "@/components/planner/KonvaCanvas";
import { PlantSidebarItem } from "@/components/planner/PlantSidebarItem";
import { usePlacedElements } from "@/hooks/usePlacedElements";
import { useUndoRedo } from "@/hooks/useUndoRedo";
import type { Garden, Plant, PlacedElement, ApiResponse } from "@aigardenplanner/types";

function PlannerContent() {
  const searchParams = useSearchParams();
  const gardenId = searchParams.get("gardenId");

  const [garden, setGarden] = useState<Garden | null>(null);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [gardenLoading, setGardenLoading] = useState(true);

  const {
    elements,
    isLoading: elementsLoading,
    createElement,
    updateElement,
    deleteElement,
  } = usePlacedElements(gardenId ?? "");

  const { push: pushHistory, undo, redo, canUndo, canRedo } = useUndoRedo<PlacedElement[]>([]);

  useEffect(() => {
    if (!gardenId) {
      setGardenLoading(false);
      return;
    }

    async function load() {
      const [gardenRes, plantsRes] = await Promise.all([
        fetch(`/api/gardens/${gardenId}`),
        fetch("/api/plants"),
      ]);
      const gardenJson = (await gardenRes.json()) as ApiResponse<Garden>;
      const plantsJson = (await plantsRes.json()) as ApiResponse<Plant[]>;
      if (!gardenJson.error) setGarden(gardenJson.data);
      if (!plantsJson.error) setPlants(plantsJson.data ?? []);
      setGardenLoading(false);
    }

    void load();
  }, [gardenId]);

  if (!gardenId) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-lg font-medium">No garden selected</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Go to <a href="/dashboard/gardens" className="underline">My Gardens</a> and click Edit on a garden.
        </p>
      </div>
    );
  }

  if (gardenLoading || elementsLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    );
  }

  if (!garden) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-destructive">Garden not found.</p>
      </div>
    );
  }

  async function handleCreate(plantId: string, xPercent: number, yPercent: number) {
    pushHistory(elements);
    await createElement({ plantId, xPercent, yPercent, rotation: 0, scaleX: 1, scaleY: 1, note: null });
  }

  async function handleMove(elementId: string, xPercent: number, yPercent: number) {
    pushHistory(elements);
    await updateElement(elementId, { xPercent, yPercent });
  }

  async function handleRotation(elementId: string, rotation: number) {
    pushHistory(elements);
    await updateElement(elementId, { rotation });
  }

  async function handleDelete(elementId: string) {
    pushHistory(elements);
    await deleteElement(elementId);
  }

  return (
    <div className="flex h-full gap-6">
      {/* Sidebar — plant catalog */}
      <aside className="w-56 shrink-0 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Plants
        </h2>
        <p className="text-xs text-muted-foreground">Drag onto the canvas to place</p>
        <ul className="space-y-2">
          {plants.map((plant) => (
            <li key={plant.id}>
              <PlantSidebarItem plant={plant} />
            </li>
          ))}
        </ul>
      </aside>

      {/* Canvas */}
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <h1 className="text-2xl font-bold">{garden.name}</h1>
        <div className="flex-1" style={{ minHeight: 480 }}>
          <KonvaCanvas
            garden={garden}
            elements={elements}
            plants={plants}
            onCreateElement={handleCreate}
            onUpdateElement={handleMove}
            onUpdateRotation={handleRotation}
            onDeleteElement={handleDelete}
            onUndo={undo}
            onRedo={redo}
            canUndo={canUndo}
            canRedo={canRedo}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Click element once to scale · Click again to rotate · Space+drag or middle-mouse to pan · Ctrl+scroll to zoom
        </p>
      </div>
    </div>
  );
}

export default function PlannerPage() {
  return (
    <Suspense>
      <PlannerContent />
    </Suspense>
  );
}
