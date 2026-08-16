import { createFileRoute } from "@tanstack/react-router";

import { VisionFeatureScreen } from "@/components/feature/VisionFeatureScreen";
import { RequireAuth } from "@/components/layout/RequireAuth";
import type { SceneResult } from "@/services/gemini";

export const Route = createFileRoute("/scene")({
  head: () => ({
    meta: [
      { title: "Describe my surroundings — Drishti AI" },
      {
        name: "description",
        content:
          "Point your camera and hear a short spoken description of the scene around you, hazards first, powered by Gemini 2.5 Flash.",
      },
      { property: "og:title", content: "Describe my surroundings — Drishti AI" },
      {
        property: "og:description",
        content: "Real-time spoken scene descriptions for blind and low-vision users.",
      },
    ],
  }),
  component: () => (
    <RequireAuth>
      <ScenePage />
    </RequireAuth>
  ),
});

function ScenePage() {
  return (
    <VisionFeatureScreen<SceneResult>
      featureKey="scene"
      title="Describe my surroundings"
      description="Point your phone forward and press the big button. You will hear a short description of what is in front of you, with anything dangerous mentioned first."
      actionLabel="Describe my surroundings"
      resultCue="Description ready"
    />
  );
}
