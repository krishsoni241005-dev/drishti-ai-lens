import { useRouterState } from "@tanstack/react-router";
import { Repeat2, Square } from "lucide-react";
import { useEffect } from "react";

import { useAnnouncer } from "@/context/AnnouncerContext";

/**
 * Always-available audio controls. Present on every screen so a blind user can
 * replay the last AI response or silence speech without hunting for a control.
 * Keyboard: Alt+R repeats, Escape stops speech.
 */
export function GlobalAudioBar() {
  const { repeatLast, stop, speaking, lastResponse } = useAnnouncer();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey && event.key.toLowerCase() === "r") {
        event.preventDefault();
        repeatLast();
      }
      if (event.key === "Escape") stop();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [repeatLast, stop]);

  if (pathname === "/") return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl gap-3 px-4 py-3">
        <button
          type="button"
          onClick={repeatLast}
          className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-base font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
          aria-label={
            lastResponse
              ? `Repeat last response from ${lastResponse.feature}. Keyboard shortcut Alt plus R.`
              : "Repeat last response. Nothing has been spoken yet."
          }
        >
          <Repeat2 aria-hidden="true" className="size-6" />
          <span>Repeat last response</span>
        </button>
        <button
          type="button"
          onClick={stop}
          disabled={!speaking}
          className="flex min-h-14 min-w-14 items-center justify-center gap-2 rounded-xl border-2 border-border bg-background px-4 text-base font-semibold disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
          aria-label="Stop speaking"
        >
          <Square aria-hidden="true" className="size-5" />
          <span className="sr-only sm:not-sr-only">Stop</span>
        </button>
      </div>
    </div>
  );
}
