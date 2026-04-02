import { NextResponse } from "next/server";
import type {
  AiSuggestionRequest,
  AiSuggestionResponse,
  ApiResponse,
} from "@aigardenplanner/types";

export async function POST(
  request: Request
): Promise<NextResponse<ApiResponse<AiSuggestionResponse>>> {
  const body = (await request.json()) as AiSuggestionRequest;

  // TODO: validate with Zod, authenticate request, call getSuggestions()
  void body;

  return NextResponse.json({
    data: null,
    error: { message: "Not yet implemented" },
  });
}
