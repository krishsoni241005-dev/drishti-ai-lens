import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type LanguageCode = "en-IN" | "hi-IN" | "gu-IN";
export type AccessibilityMode = "standard" | "large-text" | "high-contrast";
/** Controls whether the app speaks results itself or leaves them to the reader. */
export type SpeechMode = "auto" | "screen-reader" | "always-speak";

export type Settings = {
  language: LanguageCode;
  voiceUri: string;
  speechRate: number;
  accessibilityMode: AccessibilityMode;
  haptics: boolean;
  speechMode: SpeechMode;
  emergencyContact: string;
  emergencyContactName: string;
  onboarded: boolean;
};

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  "en-IN": "English",
  "hi-IN": "Hindi",
  "gu-IN": "Gujarati",
};

const DEFAULTS: Settings = {
  language: "en-IN",
  voiceUri: "",
  speechRate: 1,
  accessibilityMode: "standard",
  haptics: true,
  speechMode: "auto",
  emergencyContact: "",
  emergencyContactName: "",
  onboarded: false,
};

const KEY = "drishti.settings.v1";

type SettingsContextValue = {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
  hydrated: boolean;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [hydrated, setHydrated] = useState(false);

  // Read after mount only, so server and client render identically.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(KEY);
      if (stored) setSettings({ ...DEFAULTS, ...(JSON.parse(stored) as Partial<Settings>) });
    } catch {
      /* fall back to defaults */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
      /* ignore */
    }
    const root = document.documentElement;
    root.classList.toggle("large-text", settings.accessibilityMode === "large-text");
    root.classList.toggle("high-contrast", settings.accessibilityMode === "high-contrast");
    root.classList.toggle("dark", settings.accessibilityMode === "high-contrast");
    root.lang = settings.language.split("-")[0] ?? "en";
  }, [settings, hydrated]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = useCallback(() => setSettings(DEFAULTS), []);

  const value = useMemo(
    () => ({ settings, update, reset, hydrated }),
    [settings, update, reset, hydrated],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
