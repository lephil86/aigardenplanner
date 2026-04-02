"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { CreateGardenInput } from "@aigardenplanner/types";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  widthMeters: z.coerce.number().positive("Width must be positive"),
  heightMeters: z.coerce.number().positive("Height must be positive"),
  unit: z.enum(["metric", "imperial"]),
});

type FormValues = z.infer<typeof schema>;

interface CreateGardenFormProps {
  onSubmit: (input: CreateGardenInput) => Promise<void>;
  onCancel: () => void;
}

export function CreateGardenForm({ onSubmit, onCancel }: CreateGardenFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { unit: "metric", widthMeters: 5, heightMeters: 4 },
  });

  async function handleFormSubmit(values: FormValues) {
    await onSubmit({
      name: values.name,
      description: values.description ?? null,
      widthMeters: values.widthMeters,
      heightMeters: values.heightMeters,
      unit: values.unit,
    });
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="name" className="text-sm font-medium">
          Garden name <span className="text-destructive">*</span>
        </label>
        <input
          id="name"
          {...register("name")}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder="My backyard"
        />
        {errors.name && (
          <p className="text-xs text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <label htmlFor="description" className="text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          {...register("description")}
          rows={2}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder="Optional notes about your garden"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label htmlFor="widthMeters" className="text-sm font-medium">
            Width (m) <span className="text-destructive">*</span>
          </label>
          <input
            id="widthMeters"
            type="number"
            step="0.1"
            {...register("widthMeters")}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {errors.widthMeters && (
            <p className="text-xs text-destructive">{errors.widthMeters.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="heightMeters" className="text-sm font-medium">
            Height (m) <span className="text-destructive">*</span>
          </label>
          <input
            id="heightMeters"
            type="number"
            step="0.1"
            {...register("heightMeters")}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {errors.heightMeters && (
            <p className="text-xs text-destructive">{errors.heightMeters.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="unit" className="text-sm font-medium">
          Unit
        </label>
        <select
          id="unit"
          {...register("unit")}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="metric">Metric (m)</option>
          <option value="imperial">Imperial (ft)</option>
        </select>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-md border border-input px-4 py-2 text-sm font-medium hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
        >
          {isSubmitting ? "Creating…" : "Create garden"}
        </button>
      </div>
    </form>
  );
}
