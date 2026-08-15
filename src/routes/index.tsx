import { Link, createFileRoute } from "@tanstack/react-router";
import { Banknote, Camera, MessageCircleQuestion, ScanText, ShieldAlert, Volume2 } from "lucide-react";
import { useEffect } from "react";

import { useAnnouncer } from "@/context/AnnouncerContext";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Drishti AI — Real-Time Assistant for the Visually Impaired" },
      {
        name: "description",
        content:
          "Drishti AI is a voice-first assistant for blind and low-vision users in India. It describes surroundings, reads text and identifies rupee notes aloud.",
      },
      { property: "og:title", content: "Drishti AI — Your AI Eyes" },
      {
        property: "og:description",
        content:
          "Scene description, text reading, Indian currency detection and emergency SOS — designed to be used with your eyes closed.",
      },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: Camera, title: "Describe my surroundings", text: "Hear who and what is around you, with hazards first." },
  { icon: ScanText, title: "Read text aloud", text: "Signs, letters and labels in English, Hindi or Gujarati." },
  { icon: Banknote, title: "Identify rupee notes", text: "Know the denomination of an Indian currency note." },
  { icon: MessageCircleQuestion, title: "Ask a question", text: "Speak a question and hear the answer straight away." },
  { icon: ShieldAlert, title: "Emergency SOS", text: "Share your location with a trusted contact quickly." },
  { icon: Volume2, title: "Everything spoken", text: "Every action is confirmed aloud, with TalkBack support." },
];

function Landing() {
  const { announceStatus, speak } = useAnnouncer();

  useEffect(() => {
    announceStatus(
      "Welcome to Drishti AI, your AI eyes. Use the Get started button to create an account, or Sign in if you already have one.",
    );
  }, [announceStatus]);

  return (
    <div className="space-y-12">
      <section className="space-y-6 py-6 text-center">
        <p className="text-base font-semibold uppercase tracking-widest text-primary">
          Built for blind and low-vision users in India
        </p>
        <h1 className="text-balance text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          Drishti AI — your AI eyes, wherever you go
        </h1>
        <p className="mx-auto max-w-2xl text-balance text-xl leading-relaxed text-muted-foreground">
          Point your phone and listen. Drishti AI describes your surroundings, reads text aloud, identifies
          rupee notes and answers spoken questions — designed to be used with your eyes closed.
        </p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/auth"
            search={{ mode: "signup" }}
            className="flex min-h-16 w-full items-center justify-center rounded-2xl bg-primary px-8 text-xl font-bold text-primary-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring sm:w-auto"
          >
            Get started
          </Link>
          <Link
            to="/auth"
            search={{ mode: "login" }}
            className="flex min-h-16 w-full items-center justify-center rounded-2xl border-2 border-border px-8 text-xl font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring sm:w-auto"
          >
            Sign in
          </Link>
        </div>
        <button
          type="button"
          onClick={() =>
            speak(
              "Drishti AI is a voice first assistant for blind and low vision users. It can describe your surroundings, read printed text, identify Indian rupee notes, warn you about obstacles, and send an emergency message with your location. To begin, choose Get started to create an account.",
            )
          }
          className="inline-flex min-h-14 items-center gap-2 rounded-xl bg-secondary px-6 text-lg font-semibold text-secondary-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
        >
          <Volume2 aria-hidden="true" className="size-6" />
          Hear what Drishti AI does
        </button>
      </section>

      <section aria-labelledby="features-heading" className="space-y-6">
        <h2 id="features-heading" className="text-2xl font-bold tracking-tight">
          What Drishti AI can do
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <li key={feature.title} className="rounded-2xl border-2 border-border bg-card p-5">
                <Icon aria-hidden="true" className="size-8 text-primary" />
                <h3 className="mt-3 text-xl font-bold">{feature.title}</h3>
                <p className="mt-1 text-base text-muted-foreground">{feature.text}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="privacy-heading" className="rounded-2xl border-2 border-border bg-card p-6">
        <h2 id="privacy-heading" className="text-2xl font-bold tracking-tight">
          Your privacy
        </h2>
        <p className="mt-2 text-lg text-muted-foreground">
          Photos are used only to produce an answer and are never stored. Your recent results stay on this
          device only, and you can clear them at any time.
        </p>
      </section>
    </div>
  );
}
