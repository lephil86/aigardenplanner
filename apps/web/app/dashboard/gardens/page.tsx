"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useGardens } from "@/hooks/useGardens";
import { GardenCard } from "@/components/garden/GardenCard";
import { CreateGardenForm } from "@/components/garden/CreateGardenForm";
import type { CreateGardenInput } from "@aigardenplanner/types";

export default function GardensPage() {
  const router = useRouter();
  const { gardens, isLoading, error, createGarden, deleteGarden } = useGardens();
  const [showForm, setShowForm] = useState(false);

  async function handleCreate(input: CreateGardenInput) {
    const garden = await createGarden(input);
    if (garden) {
      setShowForm(false);
    }
  }

  function handleEdit(id: string) {
    router.push(`/dashboard/planner?gardenId=${id}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Gardens</h1>
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            New garden
          </button>
        )}
      </div>

      {showForm && (
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Create a new garden</h2>
          <CreateGardenForm
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-lg border bg-muted" />
          ))}
        </div>
      ) : gardens.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
          <p className="text-lg font-medium">No gardens yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first garden to get started.
          </p>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            New garden
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gardens.map((garden) => (
            <div key={garden.id} className="group relative">
              <GardenCard garden={garden} onEdit={handleEdit} />
              <button
                type="button"
                onClick={() => deleteGarden(garden.id)}
                className="absolute right-3 top-3 hidden rounded text-xs text-muted-foreground hover:text-destructive group-hover:block focus-visible:block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Delete garden"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
