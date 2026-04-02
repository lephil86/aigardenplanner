"use client";

import { useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { PlannerCanvas } from "@/components/planner/PlannerCanvas";
import { usePlacedElements } from "@/hooks/usePlacedElements";
import type { Garden, Plant, ApiResponse } from "@aigardenplanner/types";

function PlannerContent() {
  const searchParams = useSearchParams();
  const gardenId = searchParams.get("gardenId");

  const [garden, setGarden] = useState<Garden | null>(null);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [gardenLoading, setGardenLoading] = useState(true);

  const { elements, isLoading: elementsLoading, createElement } = usePlacedElements(
    gardenId ?? ""
  );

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

  async function handlePlantDrop(plantId: string, xPercent: number, yPercent: number) {
    await createElement({
      plantId,
      xPercent,
      yPercent,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      note: null,
    });
  }

  return (
    <div className="flex h-full gap-6">
      {/* Sidebar — plant catalog */}
      <aside className="w-56 shrink-0 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Plants
        </h2>
        <ul className="space-y-2">
          {plants.map((plant) => (
            <li key={plant.id}>
              <button
                type="button"
                onClick={() => handlePlantDrop(plant.id, 50, 50)}
                className="w-full rounded-md border bg-card px-3 py-2 text-left text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="font-medium">{plant.commonName}</span>
                <span className="block text-xs text-muted-foreground capitalize">
                  {plant.category}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Canvas */}
      <div className="flex-1 space-y-3">
        <h1 className="text-2xl font-bold">{garden.name}</h1>
        <PlannerCanvas garden={garden} elements={elements} />
        <p className="text-xs text-muted-foreground">
          Click a plant in the sidebar to place it at the centre. Full drag-and-drop coming soon.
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
