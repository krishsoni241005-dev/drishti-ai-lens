import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useSettings } from "@/context/SettingsContext";

/**
 * Coordinated audio for blind-first use.
 *
 * TTS is never disabled because a screen reader is running. The only rule is
 * that a single AI result is voiced exactly once:
 *  - The full result text is spoken by Drishti TTS.
 *  - The live region receives only a SHORT cue ("Description ready"), never the
 *    same sentence, so TalkBack does not repeat the answer.
 *  - Status messages follow the user's speech mode: in "screen-reader" mode they
 *    go to the live region, otherwise they are spoken.
 */


export type LastResponse = {
  text: string;
  feature: string;
  at: string;
};

type AnnouncerValue = {
  /** Short status message: "Camera ready", "Processing image". */
  announceStatus: (text: string, assertive?: boolean) => void;
  /** Full AI result: spoken by TTS, or left to the screen reader. */
  announceResult: (text: string, cue: string, feature: string) => void;
  /** Explicit user-requested speech (Speak / Repeat buttons) — always speaks if TTS exists. */
  speak: (text: string) => void;
  stop: () => void;
  repeatLast: () => void;
  lastResponse: LastResponse | null;
  speaking: boolean;
  ttsAvailable: boolean;
  /** True when the app leaves reading to the screen reader. */
  screenReaderMode: boolean;
  vibrate: (pattern?: number | number[]) => void;
  liveMessage: string;
  assertiveMessage: string;
};

const AnnouncerContext = createContext<AnnouncerValue | null>(null);

const LAST_KEY = "drishti.lastResponse.v1";

export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const [liveMessage, setLiveMessage] = useState("");
  const [assertiveMessage, setAssertiveMessage] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [ttsAvailable, setTtsAvailable] = useState(false);
  const [lastResponse, setLastResponse] = useState<LastResponse | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    setTtsAvailable(typeof window !== "undefined" && "speechSynthesis" in window);
    try {
      const stored = localStorage.getItem(LAST_KEY);
      if (stored) setLastResponse(JSON.parse(stored) as LastResponse);
    } catch {
      /* ignore */
    }
  }, []);

  const screenReaderMode = settings.speechMode === "screen-reader";

  const rawSpeak = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) return false;
    const synth = window.speechSynthesis;
    // Speaking anything new cancels the previous utterance: no stacked speech.
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const current = settingsRef.current;
    utterance.lang = current.language;
    utterance.rate = current.speechRate;
    const voices = synth.getVoices();
    const chosen =
      voices.find((v) => v.voiceURI === current.voiceUri) ??
      voices.find((v) => v.lang === current.language) ??
      voices.find((v) => v.lang?.startsWith(current.language.split("-")[0] ?? "en"));
    if (chosen) utterance.voice = chosen;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.speak(utterance);
    return true;
  }, []);

  const pushLive = useCallback((text: string, assertive: boolean) => {
    const setter = assertive ? setAssertiveMessage : setLiveMessage;
    // Reset first so repeated identical messages are still announced.
    setter("");
    window.setTimeout(() => setter(text), 60);
  }, []);

  const announceStatus = useCallback(
    (text: string, assertive = false) => {
      if (screenReaderMode) {
        pushLive(text, assertive);
        return;
      }
      const spoken = rawSpeak(text);
      if (!spoken) pushLive(text, assertive);
    },
    [screenReaderMode, rawSpeak, pushLive],
  );

  const remember = useCallback((text: string, feature: string) => {
    const entry: LastResponse = { text, feature, at: new Date().toISOString() };
    setLastResponse(entry);
    try {
      localStorage.setItem(LAST_KEY, JSON.stringify(entry));
    } catch {
      /* ignore */
    }
  }, []);

  const announceResult = useCallback(
    (text: string, cue: string, feature: string) => {
      remember(text, feature);
      if (screenReaderMode) {
        // The result element receives focus and carries the full text, so the
        // screen reader reads it once. Only a short, different cue is queued.
        pushLive(cue, false);
        return;
      }
      const spoken = rawSpeak(text);
      if (spoken) {
        // Live region gets a short cue only — never the same sentence as TTS.
        pushLive(cue, false);
      } else {
        pushLive(text, false);
      }
    },
    [screenReaderMode, rawSpeak, pushLive, remember],
  );

  const speak = useCallback(
    (text: string) => {
      const spoken = rawSpeak(text);
      if (!spoken) pushLive(text, false);
    },
    [rawSpeak, pushLive],
  );

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const repeatLast = useCallback(() => {
    if (!lastResponse) {
      announceStatus("There is no recent response to repeat yet.");
      return;
    }
    speak(lastResponse.text);
  }, [lastResponse, speak, announceStatus]);

  const vibrate = useCallback(
    (pattern: number | number[] = 30) => {
      if (!settingsRef.current.haptics) return;
      try {
        if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
          navigator.vibrate(pattern);
        }
      } catch {
        /* devices without vibration support are ignored gracefully */
      }
    },
    [],
  );

  const value = useMemo<AnnouncerValue>(
    () => ({
      announceStatus,
      announceResult,
      speak,
      stop,
      repeatLast,
      lastResponse,
      speaking,
      ttsAvailable,
      screenReaderMode,
      vibrate,
      liveMessage,
      assertiveMessage,
    }),
    [
      announceStatus,
      announceResult,
      speak,
      stop,
      repeatLast,
      lastResponse,
      speaking,
      ttsAvailable,
      screenReaderMode,
      vibrate,
      liveMessage,
      assertiveMessage,
    ],
  );

  return (
    <AnnouncerContext.Provider value={value}>
      {children}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </div>
      <div className="sr-only" role="alert" aria-live="assertive" aria-atomic="true">
        {assertiveMessage}
      </div>
    </AnnouncerContext.Provider>
  );
}

export function useAnnouncer() {
  const ctx = useContext(AnnouncerContext);
  if (!ctx) throw new Error("useAnnouncer must be used inside AnnouncerProvider");
  return ctx;
}
