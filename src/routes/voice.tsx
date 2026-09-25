import { createFileRoute } from "@tanstack/react-router";
import { Loader2, Mic, MicOff, RotateCcw, Share2, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { ConfidenceBadge } from "@/components/feature/ConfidenceBadge";
import { FeedbackButtons } from "@/components/feature/FeedbackButtons";
import { useAnnouncer } from "@/context/AnnouncerContext";
import { useSettings } from "@/context/SettingsContext";
import { useCamera } from "@/hooks/useCamera";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { runGemini, type SceneResult } from "@/services/gemini";
import { historyService } from "@/services/history";
import { aiError, speakableError } from "@/utils/errors";
import { withUncertainty } from "@/utils/json";

export const Route = createFileRoute("/voice")({
  head: () => ({
    meta: [
      { title: "Ask a question — Drishti AI" },
      { name: "description", content: "Point your camera and speak a question. Drishti AI answers aloud about what is in front of you." },
      { property: "og:title", content: "Ask a question — Drishti AI" },
      { property: "og:description", content: "Voice questions about your surroundings, answered aloud." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VoicePage,
});

const btn =
  "inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-border px-4 text-base font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring";

function VoicePage() {
  const { settings } = useSettings();
  const { announceStatus, announceResult, speak, vibrate } = useAnnouncer();
  const camera = useCamera();
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<SceneResult | null>(null);
  const [errorText, setErrorText] = useState("");
  const resultRef = useRef<HTMLHeadingElement | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    announceStatus("Ask a question. Point the camera at something and speak your question.");
    void camera.start();
  }, [announceStatus, camera]);

  useEffect(() => {
    if (camera.status === "denied")
      announceStatus("Camera access is required for this feature. Please allow camera access and try again.", true);
  }, [camera.status, announceStatus]);

  const ask = useCallback(
    async (q: string) => {
      setQuestion(q);
      setBusy(true);
      setErrorText("");
      setAnswer(null);
      announceStatus(`I heard: ${q}. Analyzing the image.`);
      try {
        const frame = await camera.capture().catch(() => null);
        if (!frame) throw new Error("camera");
        const value = await runGemini<SceneResult>({
          feature: "voiceqa",
          language: settings.language,
          imageBase64: frame.base64,
          question: q,
        });
        setAnswer(value);
        vibrate([30, 60, 30]);
        announceResult(withUncertainty(value.spoken_text, value.confidence), "Answer ready", "Ask a question");
        historyService.add({
          feature: "Ask a question",
          featureKey: "voiceqa",
          spokenText: value.spoken_text,
          details: `Question: ${q}`,
          confidence: value.confidence,
        });
        window.setTimeout(() => resultRef.current?.focus(), 80);
      } catch (error) {
        console.error("Voice Q&A failed", error);
        const msg =
          error instanceof Error && error.message === "camera"
            ? "The camera is not ready. Please allow camera access and try again."
            : error instanceof Error && /offline|network/i.test(error.message)
              ? "I could not connect to the AI service. Please check your internet connection and try again."
              : speakableError(aiError(error)) || "I could not analyze the image right now. Please try again.";
        setErrorText(msg);
        announceStatus(msg, true);
      } finally {
        setBusy(false);
      }
    },
    [announceResult, announceStatus, camera, settings.language, vibrate],
  );

  const speech = useSpeechRecognition(settings.language, (t) => void ask(t));

  useEffect(() => {
    if (speech.error) {
      setErrorText(speech.error);
      announceStatus(speech.error, true);
    }
  }, [speech.error, announceStatus]);

  const listen = () => {
    if (busy) return;
    if (speech.listening) {
      speech.stop();
      announceStatus("Stopped listening.");
      return;
    }
    vibrate(25);
    window.speechSynthesis?.cancel();
    if (speech.start()) announceStatus("Listening.");
  };

  const share = async () => {
    if (!answer) return;
    const text = `Question: ${question}\nAnswer: ${answer.spoken_text}`;
    try {
      if (typeof navigator.share === "function") await navigator.share({ title: "Drishti AI answer", text });
      else await navigator.clipboard.writeText(text);
      announceStatus("Shared.");
    } catch {
      announceStatus("The answer could not be shared.", true);
    }
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Ask a question</h1>
        <p className="text-lg text-muted-foreground">
          Point your phone at something, press the microphone button and ask, for example "What is in front of me?"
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
        onClick={listen}
        disabled={busy}
        aria-label={busy ? "Analyzing the image, please wait" : speech.listening ? "Listening. Press to stop" : "Ask a question by voice"}
        className="flex min-h-20 w-full items-center justify-center gap-3 rounded-2xl bg-primary px-6 text-xl font-bold text-primary-foreground disabled:opacity-70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
      >
        {busy ? <Loader2 aria-hidden="true" className="size-7 animate-spin" /> : speech.listening ? <MicOff aria-hidden="true" className="size-7" /> : <Mic aria-hidden="true" className="size-7" />}
        <span>{busy ? "Analyzing…" : speech.listening ? "Listening… press to stop" : "Ask a question"}</span>
      </button>

      {question ? <p className="text-lg"><span className="font-semibold">You asked:</span> {question}</p> : null}

      {errorText ? (
        <div role="alert" className="rounded-2xl border-2 border-destructive/50 bg-destructive/10 p-4 text-lg font-medium text-destructive">
          {errorText}
        </div>
      ) : null}

      {answer ? (
        <section aria-label="Answer" className="space-y-4 rounded-2xl border-2 border-primary/40 bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 ref={resultRef} tabIndex={-1} className="text-2xl font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring">
              Answer
            </h2>
            <ConfidenceBadge confidence={answer.confidence} />
          </div>
          <p className="text-xl leading-relaxed">{answer.spoken_text}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className={btn} onClick={() => speak(answer.spoken_text)}>
              <Volume2 aria-hidden="true" className="size-5" /> Repeat answer
            </button>
            <button type="button" className={btn} onClick={listen}>
              <Mic aria-hidden="true" className="size-5" /> Ask again
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                setAnswer(null);
                setQuestion("");
                setErrorText("");
                announceStatus("Cleared. Ready for a new question.");
              }}
            >
              <RotateCcw aria-hidden="true" className="size-5" /> Start again
            </button>
            <button type="button" className={btn} onClick={() => void share()}>
              <Share2 aria-hidden="true" className="size-5" /> Share
            </button>
          </div>
          <FeedbackButtons feature="voiceqa" confidence={answer.confidence} />
        </section>
      ) : null}
    </div>
  );
}
