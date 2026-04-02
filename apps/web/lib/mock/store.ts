import type { Garden, PlacedElement } from "@aigardenplanner/types";
import { SEED_PLANTS } from "./seeds";

interface Store {
  gardens: Garden[];
  placedElements: PlacedElement[];
}

// Module-level singleton — persists for lifetime of the dev server process
const store: Store = {
  gardens: [],
  placedElements: [],
};

export { store, SEED_PLANTS };
