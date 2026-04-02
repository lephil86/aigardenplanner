import { NextResponse } from "next/server";
import type { ApiResponse, Garden, UpdateGardenInput } from "@aigardenplanner/types";
import { mockGetGarden, mockUpdateGarden, mockDeleteGarden } from "@/lib/mock/gardens";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: Request,
  { params }: RouteContext
): Promise<NextResponse<ApiResponse<Garden>>> {
  const { id } = await params;
  if (process.env["NEXT_PUBLIC_USE_MOCK"] === "true") {
    const garden = mockGetGarden(id);
    if (!garden) {
      return NextResponse.json(
        { data: null, error: { message: "Garden not found" } },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: garden, error: null });
  }
  // TODO: fetch from DB
  return NextResponse.json(
    { data: null, error: { message: "Not yet implemented" } },
    { status: 501 }
  );
}

export async function PATCH(
  request: Request,
  { params }: RouteContext
): Promise<NextResponse<ApiResponse<Garden>>> {
  const { id } = await params;
  if (process.env["NEXT_PUBLIC_USE_MOCK"] === "true") {
    const input = (await request.json()) as UpdateGardenInput;
    const garden = mockUpdateGarden(id, input);
    if (!garden) {
      return NextResponse.json(
        { data: null, error: { message: "Garden not found" } },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: garden, error: null });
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
  const { id } = await params;
  if (process.env["NEXT_PUBLIC_USE_MOCK"] === "true") {
    const deleted = mockDeleteGarden(id);
    if (!deleted) {
      return NextResponse.json(
        { data: null, error: { message: "Garden not found" } },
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
