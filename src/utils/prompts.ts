/**
 * Centralised prompt templates for Google Gemini 2.5 Flash.
 * Every prompt demands strict JSON with a confidence value so the UI can be
 * confidence-aware and never present a guess as certain truth.
 */

export type FeatureKey =
  | "scene"
  | "ocr"
  | "voiceqa"
  | "obstacles"
  | "colour"
  | "medicine"
  | "document";

export const FEATURE_LABELS: Record<FeatureKey | "currency" | "qr" | "sos", string> = {
  scene: "Scene Description",
  ocr: "OCR Text Reader",
  voiceqa: "Voice Q and A",
  obstacles: "Obstacle Warning",
  colour: "Colour Identifier",
  medicine: "Medicine and Label Reader",
  document: "Document Reader",
  currency: "Indian Currency Detection",
  qr: "QR and Barcode Reader",
  sos: "Emergency SOS",
};

const BASE_RULES = `You are Drishti AI, an assistant for blind and low-vision users in India.
Rules you must always follow:
- Never invent, guess or embellish anything you cannot actually see.
- Spoken text must be short, plain and easy to hear: no markdown, no lists, no emoji.
- If you are unsure, lower the confidence value instead of guessing.
- Reply with ONLY a single JSON object. No code fences, no commentary.`;

function languageLine(language: string) {
  const map: Record<string, string> = {
    "en-IN": "Write spoken_text in simple Indian English.",
    "hi-IN": "Write spoken_text in Hindi (Devanagari script).",
    "gu-IN": "Write spoken_text in Gujarati (Gujarati script).",
  };
  return map[language] ?? map["en-IN"]!;
}

export function buildPrompt(
  feature: FeatureKey,
  language: string,
  extra?: { question?: string | undefined; sceneContext?: string | undefined },
): string {
  const lang = languageLine(language);

  switch (feature) {
    case "scene":
      return `${BASE_RULES}
${lang}
Task: describe the user's surroundings from this photo, in priority order:
1. People present, 2. immediate obstacles or hazards, 3. important visible text, 4. general layout.
Keep spoken_text to 2 to 4 short sentences.
JSON schema: {"spoken_text": string, "confidence": "high"|"medium"|"low"}`;

    case "ocr":
      return `${BASE_RULES}
${lang}
Task: read all printed or displayed text in this image. Text may be English, Hindi or Gujarati.
Preserve the natural reading order. Do not translate unless the text language differs from the user's language, in which case keep extracted_text original and make spoken_text natural to hear.
If there is no readable text, set extracted_text to "" and spoken_text to "No readable text found in this image."
JSON schema: {"extracted_text": string, "spoken_text": string, "confidence": "high"|"medium"|"low"}`;

    case "voiceqa":
      return `${BASE_RULES}
${lang}
The user asked: "${extra?.question ?? ""}".
${extra?.sceneContext ? `Most recent description of their surroundings: "${extra.sceneContext}".` : "There is no recent description of their surroundings."}
Task: answer the question using the image if one is provided and the surroundings context.
If the information is not available, say so plainly instead of guessing.
Keep spoken_text to 1 to 3 short sentences.
JSON schema: {"spoken_text": string, "confidence": "high"|"medium"|"low"}`;

    case "obstacles":
      return `${BASE_RULES}
${lang}
Task: identify obstacles or hazards in the user's path from this photo.
For each obstacle give the object name, its position (left, center or right) and rough distance (close, medium or far).
Order them with the nearest hazard first. spoken_text must be one short warning summary, nearest hazard first.
JSON schema: {"obstacles": [{"object": string, "position": "left"|"center"|"right", "distance": "close"|"medium"|"far", "confidence": "high"|"medium"|"low"}], "spoken_text": string, "confidence": "high"|"medium"|"low"}`;

    case "colour":
      return `${BASE_RULES}
${lang}
Task: identify the dominant colour of the main object in this photo, plus any other important colours.
JSON schema: {"dominant_colour": string, "other_colours": [string], "object": string, "spoken_text": string, "confidence": "high"|"medium"|"low"}`;

    case "medicine":
      return `${BASE_RULES}
${lang}
Task: read this medicine or product label. Extract medicine_name, dosage, expiry_date and warnings exactly as printed. Use "" for anything not clearly visible.
spoken_text must begin with any warnings, then the medicine name, then dosage, then expiry.
Never infer a dose or a medical instruction that is not printed on the label.
JSON schema: {"medicine_name": string, "dosage": string, "expiry_date": string, "warnings": [string], "spoken_text": string, "confidence": "high"|"medium"|"low"}`;

    case "document":
      return `${BASE_RULES}
${lang}
Task: read this document and list the clearly visible structured fields, such as name, date, amount, reference number, address or identifier.
Only report what is visibly printed. Never verify identity or authenticity, and never complete a partly hidden number.
spoken_text should read the most important fields aloud in a natural order.
JSON schema: {"document_type": string, "fields": [{"label": string, "value": string}], "spoken_text": string, "confidence": "high"|"medium"|"low"}`;
  }
}
