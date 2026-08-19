import { createFileRoute } from "@tanstack/react-router";

import { VisionFeatureScreen } from "@/components/feature/VisionFeatureScreen";
import { RequireAuth } from "@/components/layout/RequireAuth";
import type { OcrResult } from "@/services/gemini";

export const Route = createFileRoute("/read-text")({
  head: () => ({
    meta: [
      { title: "Read text aloud — Drishti AI" },
      {
        name: "description",
        content:
          "Point your camera at a sign, letter or label and hear the printed text read aloud in English, Hindi or Gujarati.",
      },
      { property: "og:title", content: "Read text aloud — Drishti AI" },
      {
        property: "og:description",
        content: "Spoken OCR for signs, letters and labels, built for blind and low-vision users.",
      },
    ],
  }),
  component: () => (
    <RequireAuth>
      <ReadTextPage />
    </RequireAuth>
  ),
});

function ReadTextPage() {
  return (
    <VisionFeatureScreen<OcrResult>
      featureKey="ocr"
      title="Read text aloud"
      description="Point your phone at a sign, letter, label or screen and press the big button. The printed text will be read aloud to you."
      actionLabel="Read the text"
      resultCue="Text ready"
      historyDetails={(result) => result.extracted_text}
      renderDetails={(result) =>
        result.extracted_text ? (
          <div className="space-y-2">
            <h3 className="text-base font-semibold uppercase tracking-wide text-muted-foreground">
              Extracted text
            </h3>
            <p
              aria-label="Extracted text"
              className="whitespace-pre-wrap rounded-xl border-2 border-border bg-muted/50 p-4 text-lg leading-relaxed"
            >
              {result.extracted_text}
            </p>
          </div>
        ) : null
      }
    />
  );
}
