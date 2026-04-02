import type { Garden } from "@aigardenplanner/types";

interface GardenCardProps {
  garden: Garden;
  onEdit?: (id: string) => void;
}

export function GardenCard({ garden, onEdit }: GardenCardProps) {
  return (
    <article className="rounded-lg border bg-card p-4 shadow-sm">
      <h2 className="text-lg font-semibold">{garden.name}</h2>
      {garden.description && (
        <p className="mt-1 text-sm text-muted-foreground">
          {garden.description}
        </p>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        {garden.widthMeters}m × {garden.heightMeters}m
      </p>
      {onEdit && (
        <button
          type="button"
          onClick={() => onEdit(garden.id)}
          className="mt-3 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Edit
        </button>
      )}
    </article>
  );
}
