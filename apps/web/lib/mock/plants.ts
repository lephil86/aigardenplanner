import type { Plant } from "@aigardenplanner/types";
import { SEED_PLANTS } from "./seeds";

export function mockGetPlants(): Plant[] {
  return SEED_PLANTS;
}
