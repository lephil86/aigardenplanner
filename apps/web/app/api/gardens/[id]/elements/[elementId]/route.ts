import { NextResponse } from "next/server";
import type { ApiResponse, PlacedElement, UpdatePlacedElementInput } from "@aigardenplanner/types";
import { mockDeleteElement, mockUpdateElement } from "@/lib/mock/elements";

interface RouteContext {
  params: Promise<{ id: string; elementId: string }>;
}

export async function PATCH(
  request: Request,
  { params }: RouteContext
): Promise<NextResponse<ApiResponse<PlacedElement>>> {
  const { id, elementId } = await params;
  if (process.env["NEXT_PUBLIC_USE_MOCK"] === "true") {
    const input = (await request.json()) as UpdatePlacedElementInput;
    const updated = mockUpdateElement(id, elementId, input);
    if (!updated) {
      return NextResponse.json(
        { data: null, error: { message: "Element not found" } },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: updated, error: null });
  }
  // TODO: update in DB
  return NextResponse.json(
    { data: null, error: { message: "Not yet implemented" } },
    { status: 501 }
  );
}

export async function DELETE(
  _request: Request,
  { params }: RouteContext
): Promise<NextResponse<ApiResponse<null>>> {
  const { elementId } = await params;
  if (process.env["NEXT_PUBLIC_USE_MOCK"] === "true") {
    const deleted = mockDeleteElement(elementId);
    if (!deleted) {
      return NextResponse.json(
        { data: null, error: { message: "Element not found" } },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: null, error: null });
  }
  // TODO: delete from DB
  return NextResponse.json(
    { data: null, error: { message: "Not yet implemented" } },
    { status: 501 }
  );
}
