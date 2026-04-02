import { NextResponse } from "next/server";
import type { ApiResponse } from "@aigardenplanner/types";
import { mockDeleteElement } from "@/lib/mock/elements";

interface RouteContext {
  params: Promise<{ id: string; elementId: string }>;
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
