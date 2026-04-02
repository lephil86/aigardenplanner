import { NextResponse } from "next/server";
import type { ApiResponse, Garden, CreateGardenInput } from "@aigardenplanner/types";
import { mockGetGardens, mockCreateGarden } from "@/lib/mock/gardens";

const MOCK_USER_ID = "dev-user";

export async function GET(): Promise<NextResponse<ApiResponse<Garden[]>>> {
  if (process.env["NEXT_PUBLIC_USE_MOCK"] === "true") {
    return NextResponse.json({ data: mockGetGardens(MOCK_USER_ID), error: null });
  }
  // TODO: fetch gardens from DB for the authenticated user
  return NextResponse.json({ data: [], error: null });
}

export async function POST(
  request: Request
): Promise<NextResponse<ApiResponse<Garden>>> {
  if (process.env["NEXT_PUBLIC_USE_MOCK"] === "true") {
    const input = (await request.json()) as CreateGardenInput;
    const garden = mockCreateGarden(MOCK_USER_ID, input);
    return NextResponse.json({ data: garden, error: null }, { status: 201 });
  }
  // TODO: create garden in DB
  return NextResponse.json(
    { data: null, error: { message: "Not yet implemented" } },
    { status: 501 }
  );
}
