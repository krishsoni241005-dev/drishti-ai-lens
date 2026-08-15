/**
 * Client-side Gemini service. It never talks to Google directly — it calls the
 * secure server function, which forwards the request to Google Gemini 2.5 Flash.
 */
import { askGemini } from "@/lib/gemini.functions";
import { normalizeConfidence, safeParseJson, type Confidence } from "@/utils/json";
import type { FeatureKey } from "@/utils/prompts";

export type SceneResult = { spoken_text: string; confidence: Confidence };
export type OcrResult = { extracted_text: string; spoken_text: string; confidence: Confidence };
export type ObstacleItem = {
  object: string;
  position: "left" | "center" | "right";
  distance: "close" | "medium" | "far";
  confidence: Confidence;
};
export type ObstacleResult = {
  obstacles: ObstacleItem[];
  spoken_text: string;
  confidence: Confidence;
};
export type ColourResult = {
  dominant_colour: string;
  other_colours: string[];
  object: string;
  spoken_text: string;
  confidence: Confidence;
};
export type MedicineResult = {
  medicine_name: string;
  dosage: string;
  expiry_date: string;
  warnings: string[];
  spoken_text: string;
  confidence: Confidence;
};
export type DocumentResult = {
  document_type: string;
  fields: { label: string; value: string }[];
  spoken_text: string;
  confidence: Confidence;
};

export type AnyAiResult =
  | SceneResult
  | OcrResult
  | ObstacleResult
  | ColourResult
  | MedicineResult
  | DocumentResult;

export class AiServiceError extends Error {}

type Options = {
  feature: FeatureKey;
  language: string;
  imageBase64?: string;
  question?: string;
  sceneContext?: string;
};

/** Calls the secure server function and validates the structured JSON reply. */
export async function runGemini<T extends AnyAiResult>(options: Options): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new AiServiceError("You appear to be offline. Gemini vision needs an internet connection.");
  }

  const result = await askGemini({ data: options }).catch((error: unknown) => {
    throw new AiServiceError(error instanceof Error ? error.message : "Network error");
  });

  if (!result.ok) throw new AiServiceError(result.error ?? "The AI request failed.");

  const parsed = safeParseJson<Record<string, unknown>>(result.raw);
  if (!parsed) throw new AiServiceError("The AI returned malformed JSON.");

  const spoken = String(parsed["spoken_text"] ?? "").trim();
  if (!spoken) throw new AiServiceError("The AI returned an empty result.");

  return {
    ...parsed,
    spoken_text: spoken,
    confidence: normalizeConfidence(parsed["confidence"]),
  } as unknown as T;
}
