import { createFileRoute } from "@tanstack/react-router";
import { Banknote, Loader2, RotateCcw, Upload, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { ConfidenceBadge } from "@/components/feature/ConfidenceBadge";
import { useAnnouncer } from "@/context/AnnouncerContext";
import { useCamera } from "@/hooks/useCamera";
import { historyService } from "@/services/history";
import { detectCurrency, type CurrencyDetection } from "@/services/roboflow";
import { compressFile } from "@/utils/image";

export const Route = createFileRoute("/currency")({
  head: () => ({
    meta: [
      { title: "Identify a rupee note — Drishti AI" },
      { name: "description", content: "Point your camera at an Indian rupee note and hear its denomination spoken aloud." },
      { property: "og:title", content: "Identify a rupee note — Drishti AI" },
      { property: "og:description", content: "Spoken Indian currency detection for blind users." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CurrencyPage,
});

const btn =
  "flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 border-border px-4 text-base font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring";

function CurrencyPage() {
  const { announceStatus, announceResult, speak, vibrate } = useAnnouncer();
  const camera = useCamera();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CurrencyDetection | null>(null);
  const [message, setMessage] = useState("");
  const [notConfigured, setNotConfigured] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const resultRef = useRef<HTMLHeadingElement | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    announceStatus("Currency detection. Point your camera at an Indian rupee note.");
    void camera.start();
  }, [announceStatus, camera]);

  useEffect(() => {
    if (camera.status === "denied")
      announceStatus("Camera access is required for this feature. Please allow camera access and try again, or upload a photo.", true);
  }, [camera.status, announceStatus]);

  const analyse = useCallback(
    async (base64: string) => {
      setBusy(true);
      setMessage("");
      setResult(null);
      announceStatus("Identifying the currency note.");
      const outcome = await detectCurrency(base64);
      setBusy(false);
      if (outcome.status === "detected") {
        setResult(outcome.result);
        vibrate([30, 60, 30]);
        announceResult(`Currency identified. ${outcome.result.spoken_text}`, "Currency result ready", "Identify a rupee note");
        historyService.add({
          feature: "Identify a rupee note",
          featureKey: "currency" as never,
          spokenText: outcome.result.spoken_text,
          details: `${outcome.result.denomination} rupees`,
          confidence: outcome.result.confidence,
        });
        window.setTimeout(() => resultRef.current?.focus(), 80);
        return;
      }
      const text =
        outcome.status === "not_configured"
          ? "Currency detection is not set up yet. The currency model still needs to be connected."
          : outcome.status === "unclear"
            ? outcome.spoken_text
            : outcome.message;
      setNotConfigured(outcome.status === "not_configured");
      setMessage(text);
      vibrate(200);
      announceStatus(text, true);
    },
    [announceResult, announceStatus, vibrate],
  );

  const onCapture = async () => {
    if (busy) return;
    vibrate(25);
    const frame = await camera.capture().catch(() => null);
    if (!frame) {
      announceStatus("The camera is not ready yet. Please wait a moment, or upload a photo instead.", true);
      return;
    }
    await analyse(frame.base64);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Identify a rupee note</h1>
        <p className="text-lg text-muted-foreground">
          Hold the note flat in good light, point your phone at it and press the big button.
        </p>
      </header>

      <div className="overflow-hidden rounded-2xl border-2 border-border bg-muted">
        <video ref={camera.videoRef} playsInline muted aria-hidden="true" className="aspect-video w-full bg-black object-cover" />
      </div>
      <p className="text-base font-medium">
        {camera.ready ? "Camera is ready." : camera.status === "starting" ? "Starting the camera…" : camera.error ? camera.error.message : "Camera is not running."}
      </p>

      <button
        type="button"
        onClick={() => void onCapture()}
        disabled={busy}
        aria-label={busy ? "Identifying the currency note, please wait" : "Identify currency"}
        className="flex min-h-20 w-full items-center justify-center gap-3 rounded-2xl bg-primary px-6 text-xl font-bold text-primary-foreground disabled:opacity-70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
      >
        {busy ? <Loader2 aria-hidden="true" className="size-7 animate-spin" /> : <Banknote aria-hidden="true" className="size-7" />}
        <span>{busy ? "Identifying…" : "Identify currency"}</span>
      </button>

      <div className="grid grid-cols-2 gap-3">
        <button type="button" className={btn} onClick={() => fileRef.current?.click()}>
          <Upload aria-hidden="true" className="size-5" /> Upload a photo
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => {
            setResult(null);
            setMessage("");
            announceStatus("Cleared. Ready to identify another note.");
          }}
        >
          <RotateCcw aria-hidden="true" className="size-5" /> Start again
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        aria-label="Upload a photo of a rupee note"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          void compressFile(file)
            .then((img) => analyse(img.base64))
            .catch(() => announceStatus("That photo could not be read. Please try another photo.", true));
        }}
      />

      {message ? (
        <div role="alert" className="rounded-2xl border-2 border-destructive/50 bg-destructive/10 p-4 text-lg font-medium text-destructive">
          {message}
          {notConfigured ? (
            <p className="mt-2 text-base">The app owner needs to add the Roboflow model address and key on the server.</p>
          ) : null}
        </div>
      ) : null}

      {result ? (
        <section aria-label="Currency result" className="space-y-4 rounded-2xl border-2 border-primary/40 bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 ref={resultRef} tabIndex={-1} className="text-2xl font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring">
              Result
            </h2>
            <ConfidenceBadge confidence={result.confidence} />
          </div>
          <p className="text-3xl font-bold">₹{result.denomination}</p>
          <p className="text-xl">{result.spoken_text}</p>
          <button
            type="button"
            onClick={() => speak(result.spoken_text)}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-secondary px-4 text-base font-semibold text-secondary-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
          >
            <Volume2 aria-hidden="true" className="size-5" /> Read this aloud again
          </button>
        </section>
      ) : null}
    </div>
  );
}
