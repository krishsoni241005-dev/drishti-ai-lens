/**
 * Safe parsing of AI output. The model is asked for strict JSON, but the app
 * must never crash or hallucinate when it returns something unexpected.
 */

export type Confidence = "high" | "medium" | "low";

export function normalizeConfidence(value: unknown): Confidence {
  const v = String(value ?? "").toLowerCase();
  if (v === "high" || v === "medium" || v === "low") return v;
  return "low";
}

export function safeParseJson<T = Record<string, unknown>>(raw: string): T | null {
  if (!raw) return null;
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

/** Adds an audible uncertainty phrase when the model is not confident. */
export function withUncertainty(spoken: string, confidence: Confidence): string {
  if (confidence === "high") return spoken;
  const prefix =
    confidence === "medium" ? "I'm not fully sure, but " : "I'm not confident about this, but ";
  return prefix + spoken.charAt(0).toLowerCase() + spoken.slice(1);
}
