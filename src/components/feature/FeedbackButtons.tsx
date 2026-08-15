import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";

import { useAnnouncer } from "@/context/AnnouncerContext";
import { useAuth } from "@/context/AuthContext";
import { analyticsService } from "@/services/feedback";
import type { Confidence } from "@/utils/json";

export function FeedbackButtons({
  feature,
  confidence,
}: {
  feature: string;
  confidence: Confidence;
}) {
  const { user } = useAuth();
  const { announceStatus, vibrate } = useAnnouncer();
  const [sent, setSent] = useState<"up" | "down" | null>(null);

  if (!user) return null;

  async function send(helpful: boolean) {
    setSent(helpful ? "up" : "down");
    vibrate(20);
    const ok = await analyticsService.sendFeedback({ feature, helpful, confidence });
    announceStatus(
      ok ? "Thank you. Your feedback was saved." : "Your feedback could not be saved right now.",
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-base font-medium text-muted-foreground">Was this answer helpful?</span>
      <button
        type="button"
        onClick={() => void send(true)}
        aria-pressed={sent === "up"}
        className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border-2 border-border px-4 py-2 font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        aria-label="Yes, this answer was helpful"
      >
        <ThumbsUp aria-hidden="true" className="size-5" /> Yes
      </button>
      <button
        type="button"
        onClick={() => void send(false)}
        aria-pressed={sent === "down"}
        className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border-2 border-border px-4 py-2 font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        aria-label="No, this answer was not helpful"
      >
        <ThumbsDown aria-hidden="true" className="size-5" /> No
      </button>
    </div>
  );
}
