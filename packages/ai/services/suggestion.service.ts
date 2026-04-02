import OpenAI from "openai";
import { z } from "zod";
import type { AiSuggestionRequest, AiSuggestionResponse } from "@aigardenplanner/types";
import { buildSuggestionPrompt } from "../prompts/suggestion";

const client = new OpenAI({
  apiKey: process.env["OPENAI_API_KEY"],
});

const SuggestionResponseSchema = z.object({
  suggestions: z.array(
    z.object({
      commonName: z.string(),
      reason: z.string(),
      positionHint: z
        .object({ xPercent: z.number(), yPercent: z.number() })
        .nullable(),
    })
  ),
  explanation: z.string(),
});

export async function getSuggestions(
  request: AiSuggestionRequest
): Promise<AiSuggestionResponse> {
  const prompt = buildSuggestionPrompt(request.context, request.placedElements);

  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) {
    throw new Error("Empty response from OpenAI");
  }

  const parsed = SuggestionResponseSchema.parse(JSON.parse(raw));

  return {
    suggestions: parsed.suggestions.map((s) => ({
      plantId: null,
      commonName: s.commonName,
      reason: s.reason,
      positionHint: s.positionHint,
    })),
    explanation: parsed.explanation,
  };
}
