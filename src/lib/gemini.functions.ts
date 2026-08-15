/**
 * SECURE SERVER FUNCTION — the only place Drishti AI talks to Google Gemini.
 *
 * Architecture:
 *   User -> React/PWA -> shared camera & voice services -> THIS secure server
 *   function -> Google Gemini 2.5 Flash -> structured JSON -> TTS / screen reader.
 *
 * The API credential lives in a server-side environment variable and is never
 * present in browser code.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { buildPrompt, type FeatureKey } from "@/utils/prompts";

/** The multimodal model Drishti AI is built on. */
export const GEMINI_MODEL = "google/gemini-2.5-flash";
const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";

const InputSchema = z.object({
  feature: z.enum(["scene", "ocr", "voiceqa", "obstacles", "colour", "medicine", "document"]),
  language: z.string().min(2).max(10).default("en-IN"),
  /** Raw base64 JPEG (no data: prefix). Optional for text-only Voice Q&A. */
  imageBase64: z.string().optional(),
  question: z.string().max(1000).optional(),
  sceneContext: z.string().max(2000).optional(),
});

export type GeminiResult = {
  ok: boolean;
  /** Parsed model JSON, or null when the model returned nothing usable. */
  raw: string;
  model: string;
  error?: string;
};

export const askGemini = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }): Promise<GeminiResult> => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) {
      return { ok: false, raw: "", model: GEMINI_MODEL, error: "AI credentials are not configured on the server." };
    }

    const prompt = buildPrompt(data.feature as FeatureKey, data.language, {
      question: data.question,
      sceneContext: data.sceneContext,
    });

    const content: Array<Record<string, unknown>> = [{ type: "text", text: prompt }];
    if (data.imageBase64) {
      content.push({
        type: "image_url",
        image_url: { url: `data:image/jpeg;base64,${data.imageBase64}` },
      });
    }

    try {
      const response = await fetch(GATEWAY_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: GEMINI_MODEL,
          messages: [{ role: "user", content }],
          response_format: { type: "json_object" },
        }),
      });

      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        console.error("Gemini gateway error", response.status, detail.slice(0, 500));
        return {
          ok: false,
          raw: "",
          model: GEMINI_MODEL,
          error: `AI request failed with status ${response.status}.`,
        };
      }

      const payload = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const raw = payload.choices?.[0]?.message?.content ?? "";
      if (!raw.trim()) {
        return { ok: false, raw: "", model: GEMINI_MODEL, error: "The AI returned an empty response." };
      }
      return { ok: true, raw, model: GEMINI_MODEL };
    } catch (error) {
      console.error("Gemini request failed", error);
      return { ok: false, raw: "", model: GEMINI_MODEL, error: "Network error while contacting the AI service." };
    }
  });
