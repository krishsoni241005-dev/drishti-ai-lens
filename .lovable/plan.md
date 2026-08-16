# Scene Description screen

Give "Describe my surroundings" its own page, built on the existing shared vision screen, and make the dashboard card open it.

## What gets built

- **New route `/scene`** (`src/routes/scene.tsx`), gated by `RequireAuth` like the dashboard, with its own head metadata (title, description, og:title, og:description).
- The page renders the existing `VisionFeatureScreen` with:
  - feature key `scene`, title "Describe my surroundings"
  - a short spoken description of what the screen does
  - primary button label "Describe my surroundings"
  - a result cue for the live region that does not repeat the spoken answer
- **Dashboard link fix**: the Scene card in `src/routes/dashboard.tsx` currently points at `/dashboard`. Point it at `/scene`. The other four cards stay as-is until their screens exist.

## Behaviour (already provided by the shared screen)

Camera starts and announces readiness on arrival; both live capture and the photo-upload fallback stay available. Images are compressed, sent to the existing secure server-side Gemini 2.5 Flash function, and the structured JSON reply comes back with a confidence value. The concise answer is spoken automatically once through the coordinated announcer — TTS or screen reader, never both — with an uncertainty phrase added when confidence is medium or low. Focus moves to the result, and the confidence badge, "Read this aloud again", "Start again" (retake) and feedback controls are all reachable by TalkBack. Errors are announced assertively in plain speakable language.

## Small addition to the shared screen

Add a **Share** control to the result card of `VisionFeatureScreen` (used by Scene and every later feature): uses the Web Share API when available, otherwise copies the spoken text to the clipboard, with a spoken confirmation either way and an explicit accessible label.

## Technical notes

- Route string `createFileRoute("/scene")`; `src/routeTree.gen.ts` regenerates itself.
- Typed as `VisionFeatureScreen<SceneResult>` from `src/services/gemini.ts`; scene has no extra structured fields, so no `renderDetails` / `historyDetails` overrides.
- The existing secure Gemini proxy stays exactly as-is: the browser keeps calling `runGemini` → `askGemini` server function → Gemini 2.5 Flash. No direct browser-to-Google calls, no key exposure, no new backend architecture.
- No prompt or database changes — the `scene` prompt already exists in `src/utils/prompts.ts`.
- The global "Repeat last response" bar already persists the latest answer and stays available on this screen.

