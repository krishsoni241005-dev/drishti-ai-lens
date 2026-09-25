/**
 * SECURE SERVER FUNCTION for Indian currency detection with a fine-tuned
 * YOLOv8 model hosted on Roboflow. Credentials stay server-side:
 *   ROBOFLOW_MODEL_URL  e.g. https://detect.roboflow.com/<project>/<version>
 *   ROBOFLOW_API_KEY    Roboflow private API key
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type CurrencyServerResult =
  | { status: "not_configured" }
  | { status: "ok"; predictions: Array<{ class: string; confidence: number }> }
  | { status: "error"; message: string };

export const detectCurrencyServer = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ imageBase64: z.string().min(10).max(8_000_000) }).parse(input))
  .handler(async ({ data }): Promise<CurrencyServerResult> => {
    const modelUrl = process.env["ROBOFLOW_MODEL_URL"];
    const apiKey = process.env["ROBOFLOW_API_KEY"];
    if (!modelUrl || !apiKey) return { status: "not_configured" };
    try {
      const response = await fetch(`${modelUrl}?api_key=${encodeURIComponent(apiKey)}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: data.imageBase64,
      });
      if (!response.ok) {
        console.error("Roboflow error", response.status, (await response.text().catch(() => "")).slice(0, 300));
        return { status: "error", message: `status ${response.status}` };
      }
      const payload = (await response.json()) as { predictions?: Array<{ class?: string; confidence?: number }> };
      return {
        status: "ok",
        predictions: (payload.predictions ?? [])
          .filter((p) => p.class)
          .map((p) => ({ class: String(p.class), confidence: Number(p.confidence ?? 0) })),
      };
    } catch (error) {
      console.error("Roboflow request failed", error);
      return { status: "error", message: "network" };
    }
  });
