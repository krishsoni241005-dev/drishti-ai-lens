/**
 * Indian currency detection service.
 *
 * Designed as a real integration point for a fine-tuned YOLOv8 / Roboflow
 * model. When the model credentials are not configured the service reports
 * "not configured" — it never fabricates a detection.
 *
 * Configure by setting these environment variables:
 *   VITE_ROBOFLOW_MODEL_URL   e.g. https://detect.roboflow.com/indian-currency/3
 *   VITE_ROBOFLOW_API_KEY     your Roboflow publishable inference key
 */
import type { Confidence } from "@/utils/json";

export type CurrencyDetection = {
  denomination: string;
  confidenceScore: number;
  confidence: Confidence;
  spoken_text: string;
};

export type CurrencyOutcome =
  | { status: "not_configured" }
  | { status: "detected"; result: CurrencyDetection }
  | { status: "unclear"; spoken_text: string }
  | { status: "error"; message: string };

const MODEL_URL = import.meta.env["VITE_ROBOFLOW_MODEL_URL"] as string | undefined;
const API_KEY = import.meta.env["VITE_ROBOFLOW_API_KEY"] as string | undefined;

export function isCurrencyModelConfigured(): boolean {
  return Boolean(MODEL_URL && API_KEY);
}

function toConfidence(score: number): Confidence {
  if (score >= 0.85) return "high";
  if (score >= 0.6) return "medium";
  return "low";
}

export async function detectCurrency(imageBase64: string): Promise<CurrencyOutcome> {
  if (!isCurrencyModelConfigured()) return { status: "not_configured" };

  try {
    const response = await fetch(`${MODEL_URL}?api_key=${encodeURIComponent(API_KEY!)}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: imageBase64,
    });
    if (!response.ok) {
      return { status: "error", message: `Currency model responded with status ${response.status}.` };
    }
    const payload = (await response.json()) as {
      predictions?: Array<{ class?: string; confidence?: number }>;
    };
    const best = (payload.predictions ?? [])
      .slice()
      .sort((a, b) => (b.confidence ?? 0) - (a.confidence ?? 0))[0];

    if (!best || (best.confidence ?? 0) < 0.5 || !best.class) {
      return {
        status: "unclear",
        spoken_text: "I couldn't identify this clearly. Please try better lighting and hold the note flat.",
      };
    }

    const score = best.confidence ?? 0;
    const denomination = String(best.class).replace(/[^0-9]/g, "") || String(best.class);
    const certain = toConfidence(score);
    const phrase =
      certain === "high"
        ? `This is a ${denomination} rupee note.`
        : `I'm not fully sure, but this looks like a ${denomination} rupee note.`;

    return {
      status: "detected",
      result: { denomination, confidenceScore: score, confidence: certain, spoken_text: phrase },
    };
  } catch {
    return { status: "error", message: "The currency model could not be reached. Check your connection." };
  }
}
