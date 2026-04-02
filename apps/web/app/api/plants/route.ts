import { NextResponse } from "next/server";
import type { ApiResponse, Plant } from "@aigardenplanner/types";
import { mockGetPlants } from "@/lib/mock/plants";

export async function GET(): Promise<NextResponse<ApiResponse<Plant[]>>> {
  if (process.env["NEXT_PUBLIC_USE_MOCK"] === "true") {
    return NextResponse.json({ data: mockGetPlants(), error: null });
  }
  // TODO: fetch plant catalog from DB
  return NextResponse.json({ data: [], error: null });
}
