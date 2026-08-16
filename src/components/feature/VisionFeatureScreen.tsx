import { Camera, Loader2, RotateCcw, Share2, Upload, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";


import { ConfidenceBadge } from "@/components/feature/ConfidenceBadge";
import { FeedbackButtons } from "@/components/feature/FeedbackButtons";
import { useAnnouncer } from "@/context/AnnouncerContext";
import { useSettings } from "@/context/SettingsContext";
import { useCamera } from "@/hooks/useCamera";
import { runGemini, type AnyAiResult } from "@/services/gemini";
import { analyticsService } from "@/services/feedback";
import { historyService } from "@/services/history";
import { aiError, speakableError } from "@/utils/errors";
import { withUncertainty } from "@/utils/json";
import { compressFile } from "@/utils/image";
import type { FeatureKey } from "@/utils/prompts";

type Props<T extends AnyAiResult> = {
  featureKey: FeatureKey;
  title: string;
  /** Short spoken/visible explanation of what this screen does. */
  description: string;
  /** Label on the primary capture button, e.g. "Describe my surroundings". */
  actionLabel: string;
  /** Short live-region cue, never the same words as the spoken result. */
  resultCue: string;
  /** Optional extra detail rendering below the spoken answer. */
  renderDetails?: (result: T) => ReactNode;
  /** Optional plain-text detail stored in history. */
  historyDetails?: (result: T) => string;
};

export function VisionFeatureScreen<T extends AnyAiResult>({
  featureKey,
  title,
  description,
  actionLabel,
  resultCue,
  renderDetails,
  historyDetails,
}: Props<T>) {
  const { settings } = useSettings();
  const { announceStatus, announceResult, speak, vibrate } = useAnnouncer();
  const camera = useCamera();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<T | null>(null);
  const [errorText, setErrorText] = useState("");
  const resultRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const startedRef = useRef(false);

  // Announce the screen and prepare the camera as soon as the user arrives.
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    announceStatus(`${title}. ${description}`);
    void camera.start().then((ok) => {
      if (ok) {
        announceStatus("Camera ready. Point your phone forward and press the big button.");
        vibrate(20);
      }
    });
  }, [announceStatus, camera, description, title, vibrate]);

  useEffect(() => {
    if (camera.errorSpeech) announceStatus(camera.errorSpeech, true);
  }, [camera.errorSpeech, announceStatus]);

  const analyse = useCallback(
    async (imageBase64: string) => {
      setBusy(true);
      setErrorText("");
      announceStatus("Processing image. Please hold still.");
      try {
        const value = await runGemini<T>({
          feature: featureKey,
          language: settings.language,
          imageBase64,
        });
        setResult(value);
        vibrate([30, 60, 30]);
        const spoken = withUncertainty(value.spoken_text, value.confidence);
        announceResult(spoken, resultCue, title);
        historyService.add({
          feature: title,
          featureKey,
          spokenText: value.spoken_text,
          details: historyDetails?.(value) ?? "",
          confidence: value.confidence,
        });
        void analyticsService.recordUsage(featureKey, true, value.confidence);
        // Move focus so screen-reader users land directly on the answer.
        window.setTimeout(() => resultRef.current?.focus(), 80);
      } catch (error) {
        const friendly = aiError(error);
        const message = speakableError(friendly);
        setErrorText(message);
        announceStatus(message, true);
        void analyticsService.recordUsage(featureKey, false);
      } finally {
        setBusy(false);
      }
    },
    [announceResult, announceStatus, featureKey, historyDetails, resultCue, settings.language, title, vibrate],
  );

  const onCapture = useCallback(async () => {
    if (busy) return;
    vibrate(25);
    try {
      const frame = await camera.capture();
      if (!frame) {
        announceStatus("The camera is not ready yet. Please wait a moment, or upload a photo instead.", true);
        return;
      }
      await analyse(frame.base64);
    } catch (error) {
      const message = error instanceof Error ? error.message : "The photo could not be captured.";
      setErrorText(message);
      announceStatus(message, true);
    }
  }, [analyse, announceStatus, busy, camera, vibrate]);

  const onUpload = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      announceStatus("Photo selected. Processing image.");
      try {
        const compressed = await compressFile(file);
        await analyse(compressed.base64);
      } catch (error) {
        const message = error instanceof Error ? error.message : "That photo could not be read.";
        setErrorText(message);
        announceStatus(message, true);
      }
    },
    [analyse, announceStatus],
  );

  const onShare = useCallback(async () => {
    if (!result) return;
    const text = `${title}: ${result.spoken_text}`;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({ title, text });
        announceStatus("Shared.");
        return;
      }
      await navigator.clipboard.writeText(text);
      announceStatus("Result copied to the clipboard.");
    } catch {
      announceStatus("The result could not be shared.", true);
    }
  }, [announceStatus, result, title]);


  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-lg text-muted-foreground">{description}</p>
      </header>

      <div className="overflow-hidden rounded-2xl border-2 border-border bg-muted">
        <video
          ref={camera.videoRef}
          playsInline
          muted
          aria-hidden="true"
          className="aspect-video w-full bg-black object-cover"
        />
      </div>

      <p className="text-base font-medium" role="status">
        {camera.ready
          ? "Camera is ready."
          : camera.status === "starting"
            ? "Starting the camera…"
            : camera.error
              ? camera.error.message
              : "Camera is not running."}
      </p>

      <div className="grid gap-3">
        <button
          type="button"
          onClick={() => void onCapture()}
          disabled={busy}
          className="flex min-h-20 w-full items-center justify-center gap-3 rounded-2xl bg-primary px-6 text-xl font-bold text-primary-foreground disabled:opacity-70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
          aria-label={busy ? "Processing image, please wait" : actionLabel}
        >
          {busy ? (
            <Loader2 aria-hidden="true" className="size-7 animate-spin" />
          ) : (
            <Camera aria-hidden="true" className="size-7" />
          )}
          <span>{busy ? "Processing…" : actionLabel}</span>
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 border-border px-4 text-base font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
          >
            <Upload aria-hidden="true" className="size-5" />
            Upload a photo
          </button>
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setErrorText("");
              announceStatus("Cleared. Ready for a new capture.");
            }}
            className="flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 border-border px-4 text-base font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
          >
            <RotateCcw aria-hidden="true" className="size-5" />
            Start again
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          aria-label="Upload a photo to analyse"
          onChange={(event) => {
            void onUpload(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </div>

      {errorText ? (
        <div
          role="alert"
          className="rounded-2xl border-2 border-destructive/50 bg-destructive/10 p-4 text-lg font-medium text-destructive"
        >
          {errorText}
        </div>
      ) : null}

      {result ? (
        <section
          aria-label={`${title} result`}
          className="space-y-4 rounded-2xl border-2 border-primary/40 bg-card p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Focus lands on the heading only: TalkBack announces "Result",
                not the whole answer, so the spoken result is never doubled. */}
            <h2 ref={resultRef} tabIndex={-1} className="text-2xl font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring">
              Result
            </h2>
            <ConfidenceBadge confidence={result.confidence} />
          </div>
          <p className="text-xl leading-relaxed">{result.spoken_text}</p>
          {renderDetails ? renderDetails(result) : null}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => speak(result.spoken_text)}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-secondary px-4 text-base font-semibold text-secondary-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
              aria-label="Replay last response"
            >
              <Volume2 aria-hidden="true" className="size-5" />
              Read this aloud again
            </button>
            <button
              type="button"
              onClick={() => void onShare()}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-border px-4 text-base font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
              aria-label="Share this result"
            >
              <Share2 aria-hidden="true" className="size-5" />
              Share
            </button>
          </div>
          <FeedbackButtons feature={featureKey} confidence={result.confidence} />
        </section>
      ) : null}

    </div>
  );
}
