import type { Garden, CreateGardenInput, UpdateGardenInput } from "@aigardenplanner/types";
import { store } from "./store";

export function mockGetGardens(userId: string): Garden[] {
  return store.gardens.filter((g) => g.userId === userId);
}

export function mockGetGarden(id: string): Garden | null {
  return store.gardens.find((g) => g.id === id) ?? null;
}

export function mockCreateGarden(userId: string, input: CreateGardenInput): Garden {
  const now = new Date();
  const garden: Garden = {
    id: `garden-${crypto.randomUUID()}`,
    userId,
    name: input.name,
    description: input.description ?? null,
    widthMeters: input.widthMeters,
    heightMeters: input.heightMeters,
    unit: input.unit,
    imageUrl: null,
    createdAt: now,
    updatedAt: now,
  };
  store.gardens.push(garden);
  return garden;
}

export function mockUpdateGarden(id: string, input: UpdateGardenInput): Garden | null {
  const index = store.gardens.findIndex((g) => g.id === id);
  if (index === -1) return null;
  const existing = store.gardens[index];
  if (!existing) return null;
  const updated: Garden = {
    ...existing,
    ...(input.name !== undefined && { name: input.name }),
    ...(input.description !== undefined && { description: input.description ?? null }),
    ...(input.widthMeters !== undefined && { widthMeters: input.widthMeters }),
    ...(input.heightMeters !== undefined && { heightMeters: input.heightMeters }),
    ...(input.unit !== undefined && { unit: input.unit }),
    updatedAt: new Date(),
  };
  store.gardens[index] = updated;
  return updated;
}

export function mockDeleteGarden(id: string): boolean {
  const index = store.gardens.findIndex((g) => g.id === id);
  if (index === -1) return false;
  store.gardens.splice(index, 1);
  // cascade: remove placed elements for this garden
  store.placedElements = store.placedElements.filter((el) => el.gardenId !== id);
  return true;
}
