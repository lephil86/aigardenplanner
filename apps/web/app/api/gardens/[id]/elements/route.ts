import { NextResponse } from "next/server";
import type {
  ApiResponse,
  PlacedElement,
  CreatePlacedElementInput,
} from "@aigardenplanner/types";
import { mockGetElements, mockCreateElement } from "@/lib/mock/elements";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: Request,
  { params }: RouteContext
): Promise<NextResponse<ApiResponse<PlacedElement[]>>> {
  const { id } = await params;
  if (process.env["NEXT_PUBLIC_USE_MOCK"] === "true") {
    return NextResponse.json({ data: mockGetElements(id), error: null });
  }
  // TODO: fetch from DB
  return NextResponse.json({ data: [], error: null });
}

export async function POST(
  request: Request,
  { params }: RouteContext
): Promise<NextResponse<ApiResponse<PlacedElement>>> {
  const { id } = await params;
  if (process.env["NEXT_PUBLIC_USE_MOCK"] === "true") {
    const input = (await request.json()) as CreatePlacedElementInput;
    const element = mockCreateElement(id, input);
    return NextResponse.json({ data: element, error: null }, { status: 201 });
  }
  // TODO: create in DB
  return NextResponse.json(
    { data: null, error: { message: "Not yet implemented" } },
    { status: 501 }
  );
}
