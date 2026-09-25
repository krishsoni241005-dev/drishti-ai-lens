import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

import { useAnnouncer } from "@/context/AnnouncerContext";
import {
  LANGUAGE_LABELS,
  useSettings,
  type AccessibilityMode,
  type LanguageCode,
  type SpeechMode,
} from "@/context/SettingsContext";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Drishti AI" },
      {
        name: "description",
        content: "Choose your language, speech behaviour, haptics and display mode for Drishti AI.",
      },
      { property: "og:title", content: "Settings — Drishti AI" },
      { property: "og:description", content: "Language, speech, haptics and accessibility preferences." },
    ],
  }),
  component: SettingsPage,
});

const SPEECH_MODES: { value: SpeechMode; label: string; hint: string }[] = [
  {
    value: "auto",
    label: "Automatic",
    hint: "Drishti AI speaks results aloud with its own voice.",
  },
  {
    value: "screen-reader",
    label: "Screen reader mode",
    hint: "Drishti AI stays quiet and lets TalkBack or your screen reader read results, so nothing is said twice.",
  },
  {
    value: "always-speak",
    label: "Always speak",
    hint: "Drishti AI always speaks, even alongside a screen reader.",
  },
];

const DISPLAY_MODES: { value: AccessibilityMode; label: string }[] = [
  { value: "standard", label: "Standard" },
  { value: "large-text", label: "Large text" },
  { value: "high-contrast", label: "High contrast" },
];

function SettingsPage() {
  const { settings, update } = useSettings();
  const { announceStatus, speak } = useAnnouncer();

  useEffect(() => {
    announceStatus("Settings. Change language, speech behaviour, haptics and display mode.");
  }, [announceStatus]);

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-lg text-muted-foreground">Every change is confirmed aloud.</p>
      </header>

      <section aria-labelledby="lang-heading" className="space-y-3">
        <h2 id="lang-heading" className="text-2xl font-bold">
          Language
        </h2>
        <label htmlFor="language" className="block text-lg font-semibold">
          Spoken and reading language
        </label>
        <select
          id="language"
          value={settings.language}
          onChange={(event) => {
            const language = event.target.value as LanguageCode;
            update({ language });
            announceStatus(`Language set to ${LANGUAGE_LABELS[language]}.`);
          }}
          className="min-h-14 w-full rounded-xl border-2 border-border bg-background px-4 text-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
        >
          {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
            <option key={code} value={code}>
              {LANGUAGE_LABELS[code]}
            </option>
          ))}
        </select>
      </section>

      <section aria-labelledby="speech-heading" className="space-y-3">
        <h2 id="speech-heading" className="text-2xl font-bold">
          Speech
        </h2>
        <fieldset className="space-y-3">
          <legend className="text-lg font-semibold">How results are read out</legend>
          {SPEECH_MODES.map((mode) => (
            <label
              key={mode.value}
              className="flex min-h-14 items-start gap-3 rounded-xl border-2 border-border p-4"
            >
              <input
                type="radio"
                name="speech-mode"
                value={mode.value}
                checked={settings.speechMode === mode.value}
                onChange={() => {
                  update({ speechMode: mode.value });
                  announceStatus(`Speech set to ${mode.label}.`);
                }}
                className="mt-1 size-6"
              />
              <span>
                <span className="block text-lg font-semibold">{mode.label}</span>
                <span className="block text-base text-muted-foreground">{mode.hint}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <label htmlFor="rate" className="block text-lg font-semibold">
          Speech speed: {settings.speechRate.toFixed(1)} times
        </label>
        <input
          id="rate"
          type="range"
          min={0.6}
          max={1.8}
          step={0.1}
          value={settings.speechRate}
          onChange={(event) => update({ speechRate: Number(event.target.value) })}
          onBlur={() => speak("This is how fast Drishti AI will speak.")}
          className="w-full"
        />
      </section>

      <section aria-labelledby="display-heading" className="space-y-3">
        <h2 id="display-heading" className="text-2xl font-bold">
          Display
        </h2>
        <fieldset className="space-y-3">
          <legend className="text-lg font-semibold">Display mode for low vision</legend>
          {DISPLAY_MODES.map((mode) => (
            <label key={mode.value} className="flex min-h-14 items-center gap-3 rounded-xl border-2 border-border p-4">
              <input
                type="radio"
                name="display-mode"
                value={mode.value}
                checked={settings.accessibilityMode === mode.value}
                onChange={() => {
                  update({ accessibilityMode: mode.value });
                  announceStatus(`Display set to ${mode.label}.`);
                }}
                className="size-6"
              />
              <span className="text-lg font-semibold">{mode.label}</span>
            </label>
          ))}
        </fieldset>

        <label className="flex min-h-14 items-center gap-3 rounded-xl border-2 border-border p-4">
          <input
            type="checkbox"
            checked={settings.haptics}
            onChange={(event) => {
              update({ haptics: event.target.checked });
              announceStatus(event.target.checked ? "Vibration feedback on." : "Vibration feedback off.");
            }}
            className="size-6"
          />
          <span className="text-lg font-semibold">Vibration feedback</span>
        </label>
      </section>

      <section aria-labelledby="sos-heading" className="space-y-3">
        <h2 id="sos-heading" className="text-2xl font-bold">
          Emergency contact
        </h2>
        <label htmlFor="emergency-name" className="block text-lg font-semibold">
          Emergency contact name
        </label>
        <input
          id="emergency-name"
          type="text"
          autoComplete="name"
          value={settings.emergencyContactName}
          onChange={(event) => update({ emergencyContactName: event.target.value })}
          onBlur={() => announceStatus("Emergency contact name saved on this device.")}
          className="min-h-14 w-full rounded-xl border-2 border-border bg-background px-4 text-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
        />
        <label htmlFor="emergency" className="block text-lg font-semibold">
          Emergency contact phone number, with country code, for example +91 98765 43210
        </label>
        <input
          id="emergency"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={settings.emergencyContact}
          onChange={(event) => update({ emergencyContact: event.target.value })}
          onBlur={() => announceStatus("Emergency contact saved on this device.")}
          aria-describedby="emergency-hint"
          className="min-h-14 w-full rounded-xl border-2 border-border bg-background px-4 text-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
        />
        <p id="emergency-hint" className="text-base text-muted-foreground">
          Used by Emergency SOS. All your settings are kept on this device only. No account is needed.
        </p>
      </section>
    </div>
  );
}
