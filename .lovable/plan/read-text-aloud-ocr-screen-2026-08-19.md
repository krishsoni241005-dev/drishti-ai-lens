# Read Text Aloud (OCR) screen

Add the second feature screen, "Read text aloud", using the same shared vision engine as Scene Description, and open it from the dashboard.

## What the user gets

- A new page at `/read-text` that announces itself on arrival, starts the rear camera, and offers one large "Read the text" button plus an upload-a-photo fallback.
- The AI answer is spoken once by Drishti TTS, with a short "Text ready" cue in the live region and focus moving to the Result heading — no duplicate speech with TalkBack.
- Below the spoken summary, the exact extracted text is shown in a readable block (labelled "Extracted text") so low-vision users and screen-reader users can review it line by line.
- When no readable text is found, the model's plain "No readable text found in this image." reply is spoken and shown.
- Replay, Share, Start again and feedback controls are the same as on Scene Description.
- The extracted text is saved into local history alongside the spoken summary.

## Technical notes

- New route file `src/routes/read-text.tsx` with `createFileRoute("/read-text")`, wrapped in `RequireAuth`, with its own `head()` metadata (unique title, description, og:title, og:description).
- Renders `VisionFeatureScreen<OcrResult>` with `featureKey="ocr"`, `resultCue="Text ready"`, plus:
  - `renderDetails` — renders `extracted_text` in a bordered, `whitespace-pre-wrap` block with an accessible label; renders nothing when empty.
  - `historyDetails` — stores `extracted_text` in history.
- No changes to the shared component, the `ocr` prompt, the `OcrResult` type, or the secure server-side Gemini 2.5 Flash function — all already exist and stay as they are.
- `src/routes/dashboard.tsx`: point the "Read text aloud" card's `to` from `/dashboard` to `/read-text`.
