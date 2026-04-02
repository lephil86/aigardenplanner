import type { PlacedElement, CreatePlacedElementInput, UpdatePlacedElementInput } from "@aigardenplanner/types";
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

export function mockUpdateElement(
  gardenId: string,
  elementId: string,
  input: UpdatePlacedElementInput
): PlacedElement | null {
  const element = store.placedElements.find(
    (el) => el.id === elementId && el.gardenId === gardenId
  );
  if (!element) return null;
  if (input.xPercent !== undefined) element.xPercent = input.xPercent;
  if (input.yPercent !== undefined) element.yPercent = input.yPercent;
  if (input.rotation !== undefined) element.rotation = input.rotation;
  if (input.scaleX !== undefined) element.scaleX = input.scaleX;
  if (input.scaleY !== undefined) element.scaleY = input.scaleY;
  if (input.note !== undefined) element.note = input.note;
  return element;
}

export function mockDeleteElement(id: string): boolean {
  const index = store.placedElements.findIndex((el) => el.id === id);
  if (index === -1) return false;
  store.placedElements.splice(index, 1);
  return true;
}
