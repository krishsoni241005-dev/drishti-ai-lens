import { createFileRoute } from "@tanstack/react-router";
import { Trash2, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";

import { RequireAuth } from "@/components/layout/RequireAuth";
import { useAnnouncer } from "@/context/AnnouncerContext";
import { historyService, type HistoryEntry } from "@/services/history";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Recent results — Drishti AI" },
      {
        name: "description",
        content: "Replay your last ten Drishti AI results. Stored on this device only, never in the cloud.",
      },
      { property: "og:title", content: "Recent results — Drishti AI" },
      { property: "og:description", content: "Replay recent AI answers stored privately on your device." },
    ],
  }),
  component: () => (
    <RequireAuth>
      <HistoryPage />
    </RequireAuth>
  ),
});

function HistoryPage() {
  const { announceStatus, speak } = useAnnouncer();
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const list = historyService.list();
    setEntries(list);
    announceStatus(
      list.length
        ? `Recent results. ${list.length} saved on this device.`
        : "Recent results. Nothing saved yet.",
    );
  }, [announceStatus]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Recent results</h1>
        <p className="text-lg text-muted-foreground">
          Your last {entries.length || "ten"} answers, stored only on this device. Photos are never saved.
        </p>
      </header>

      {entries.length === 0 ? (
        <p className="rounded-2xl border-2 border-border p-5 text-lg">
          Nothing here yet. Use any assistance mode and your results will appear here.
        </p>
      ) : (
        <>
          <ul className="space-y-4">
            {entries.map((entry) => (
              <li key={entry.id} className="space-y-3 rounded-2xl border-2 border-border bg-card p-5">
                <h2 className="text-xl font-bold">{entry.feature}</h2>
                <p className="text-base text-muted-foreground">
                  {new Date(entry.createdAt).toLocaleString()}
                </p>
                <p className="text-lg leading-relaxed">{entry.spokenText}</p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => speak(entry.spokenText)}
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-secondary px-4 text-base font-semibold text-secondary-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
                    aria-label={`Play the ${entry.feature} result aloud`}
                  >
                    <Volume2 aria-hidden="true" className="size-5" /> Play
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      historyService.remove(entry.id);
                      setEntries(historyService.list());
                      announceStatus("Result deleted.");
                    }}
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-border px-4 text-base font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
                    aria-label={`Delete the ${entry.feature} result`}
                  >
                    <Trash2 aria-hidden="true" className="size-5" /> Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => {
              historyService.clear();
              setEntries([]);
              announceStatus("All recent results were cleared.");
            }}
            className="min-h-14 w-full rounded-xl border-2 border-destructive/60 text-lg font-semibold text-destructive focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
          >
            Clear all recent results
          </button>
        </>
      )}
    </div>
  );
}
