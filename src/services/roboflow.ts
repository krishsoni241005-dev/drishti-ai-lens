/**
 * Indian currency detection service (fine-tuned YOLOv8 on Roboflow).
 * Calls the secure server function; never holds credentials in the browser.
 * Never fabricates a detection when the model is missing or uncertain.
 */
import { detectCurrencyServer } from "@/lib/currency.functions";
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

const VALID = new Set(["10", "20", "50", "100", "200", "500", "2000"]);

function toConfidence(score: number): Confidence {
  if (score >= 0.85) return "high";
  if (score >= 0.6) return "medium";
  return "low";
}

const UNCLEAR = "I'm not fully sure about the currency denomination. Please try again with the note clearly visible.";
const FAILED = "I could not identify the currency. Please place the note clearly in front of the camera and try again.";

export async function detectCurrency(imageBase64: string): Promise<CurrencyOutcome> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { status: "error", message: "I could not connect to the currency service. Please check your internet connection and try again." };
  }
  let res;
  try {
    res = await detectCurrencyServer({ data: { imageBase64 } });
  } catch (error) {
    console.error("Currency detection failed", error);
    return { status: "error", message: FAILED };
  }
  if (res.status === "not_configured") return { status: "not_configured" };
  if (res.status === "error") return { status: "error", message: FAILED };

  const best = res.predictions.slice().sort((a, b) => b.confidence - a.confidence)[0];
  const denomination = best ? best.class.replace(/[^0-9]/g, "") : "";
  if (!best || best.confidence < 0.6 || !VALID.has(denomination)) {
    return { status: "unclear", spoken_text: UNCLEAR };
  }
  const confidence = toConfidence(best.confidence);
  return {
    status: "detected",
    result: {
      denomination,
      confidenceScore: best.confidence,
      confidence,
      spoken_text:
        confidence === "high"
          ? `This is a ${denomination} rupee note.`
          : `I'm not fully sure, but this looks like a ${denomination} rupee note.`,
    },
  };
}
