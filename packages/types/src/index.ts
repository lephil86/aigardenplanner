// ─── User ───────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  createdAt: Date;
}

// ─── Garden ─────────────────────────────────────────────────────────────────

export type GardenUnit = "metric" | "imperial";

export interface Garden {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  widthMeters: number;
  heightMeters: number;
  unit: GardenUnit;
  imageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateGardenInput = Pick<
  Garden,
  "name" | "description" | "widthMeters" | "heightMeters" | "unit"
>;

export type UpdateGardenInput = Partial<CreateGardenInput>;

// ─── Planner / Canvas ────────────────────────────────────────────────────────

export type PlantCategory =
  | "vegetable"
  | "fruit"
  | "herb"
  | "flower"
  | "tree"
  | "shrub"
  | "other";

export type HeightCategory = "ground" | "low" | "medium" | "tall" | "canopy";

export interface Plant {
  id: string;
  commonName: string;
  latinName: string | null;
  category: PlantCategory;
  heightCategory: HeightCategory;
  spacingCm: number;
  sunRequirement: "full-sun" | "partial-shade" | "full-shade";
  waterRequirement: "low" | "medium" | "high";
  daysToMaturity: number | null;
  iconUrl: string | null;
}

export interface PlacedElement {
  id: string;
  gardenId: string;
  plantId: string;
  xPercent: number;
  yPercent: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  note: string | null;
  createdAt: Date;
}

export type CreatePlacedElementInput = Pick<
  PlacedElement,
  "plantId" | "xPercent" | "yPercent" | "rotation" | "scaleX" | "scaleY" | "note"
>;

export type UpdatePlacedElementInput = Partial<Pick<
  PlacedElement,
  "xPercent" | "yPercent" | "rotation" | "scaleX" | "scaleY" | "note"
>>;

// ─── AI ──────────────────────────────────────────────────────────────────────

export interface AiSuggestionRequest {
  gardenId: string;
  context: string;
  placedElements: PlacedElement[];
}

export interface AiSuggestionResponse {
  suggestions: PlantSuggestion[];
  explanation: string;
}

export interface PlantSuggestion {
  plantId: string | null;
  commonName: string;
  reason: string;
  positionHint: { xPercent: number; yPercent: number } | null;
}

// ─── API response envelope ───────────────────────────────────────────────────

export interface ApiSuccess<T> {
  data: T;
  error: null;
}

export interface ApiError {
  data: null;
  error: { message: string; code?: string };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
