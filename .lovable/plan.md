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

Camera starts and announces readiness on arrival, capture or photo upload compresses the image, Gemini 2.5 Flash returns structured JSON, the answer is spoken once through the coordinated announcer, focus moves to the result, confidence badge and feedback buttons show, and the entry is written to history.

## Technical notes

- Route string `createFileRoute("/scene")`; `src/routeTree.gen.ts` regenerates itself.
- Typed as `VisionFeatureScreen<SceneResult>` from `src/services/gemini.ts`; scene has no extra structured fields, so no `renderDetails` / `historyDetails` overrides.
- No backend, prompt, or service changes — the `scene` prompt already exists in `src/utils/prompts.ts`.
