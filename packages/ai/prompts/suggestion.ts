import type { PlacedElement } from "@aigardenplanner/types";

export function buildSuggestionPrompt(
  context: string,
  placedElements: PlacedElement[]
): string {
  const elementSummary =
    placedElements.length === 0
      ? "The garden is currently empty."
      : `The garden currently contains ${placedElements.length} element(s).`;

  return `You are an expert garden planner. The user has the following garden context:

${context}

${elementSummary}

Based on this information, suggest 3-5 plants that would thrive in this garden.
For each suggestion, provide:
- commonName: the common plant name
- reason: a brief one-sentence explanation of why it suits this garden
- positionHint: optionally, a suggested placement as {xPercent, yPercent} (0-100 scale)

Respond ONLY with a valid JSON object matching this schema:
{
  "suggestions": [
    { "commonName": string, "reason": string, "positionHint": { "xPercent": number, "yPercent": number } | null }
  ],
  "explanation": string
}`;
}
