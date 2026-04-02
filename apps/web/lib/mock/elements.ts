import type { PlacedElement, CreatePlacedElementInput } from "@aigardenplanner/types";
import { store } from "./store";

export function mockGetElements(gardenId: string): PlacedElement[] {
  return store.placedElements.filter((el) => el.gardenId === gardenId);
}

export function mockCreateElement(
  gardenId: string,
  input: CreatePlacedElementInput
): PlacedElement {
  const element: PlacedElement = {
    id: `el-${crypto.randomUUID()}`,
    gardenId,
    plantId: input.plantId,
    xPercent: input.xPercent,
    yPercent: input.yPercent,
    rotation: input.rotation,
    scaleX: input.scaleX,
    scaleY: input.scaleY,
    note: input.note ?? null,
    createdAt: new Date(),
  };
  store.placedElements.push(element);
  return element;
}

export function mockDeleteElement(id: string): boolean {
  const index = store.placedElements.findIndex((el) => el.id === id);
  if (index === -1) return false;
  store.placedElements.splice(index, 1);
  return true;
}
