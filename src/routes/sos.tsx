import { Link, createFileRoute } from "@tanstack/react-router";
import { Loader2, ShieldAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useAnnouncer } from "@/context/AnnouncerContext";
import { useSettings } from "@/context/SettingsContext";

export const Route = createFileRoute("/sos")({
  head: () => ({
    meta: [
      { title: "Emergency SOS — Drishti AI" },
      { name: "description", content: "Send your trusted contact a WhatsApp emergency message with your location." },
      { property: "og:title", content: "Emergency SOS — Drishti AI" },
      { property: "og:description", content: "One-screen emergency alert for blind and low-vision users." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SosPage,
});

/** Returns digits-only international number, or null if invalid. Assumes India (+91) for 10-digit numbers. */
export function normalisePhone(raw: string): string | null {
  const digits = raw.replace(/[^\d]/g, "");
  if (/^[6-9]\d{9}$/.test(digits)) return `91${digits}`;
  if (/^0[6-9]\d{9}$/.test(digits)) return `91${digits.slice(1)}`;
  if (/^\d{11,15}$/.test(digits)) return digits;
  return null;
}

function getLocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("unsupported"));
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  });
}

function SosPage() {
  const { settings } = useSettings();
  const { announceStatus, vibrate } = useAnnouncer();
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [link, setLink] = useState("");
  const timer = useRef<number | null>(null);

  const phone = normalisePhone(settings.emergencyContact);
  const name = settings.emergencyContactName.trim() || "your emergency contact";

  useEffect(() => {
    announceStatus(
      phone
        ? `Emergency SOS. Your trusted contact, ${name}, can be alerted from this screen.`
        : "Emergency SOS. No emergency contact is configured. Please add a trusted contact in Settings.",
    );
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const say = (text: string, assertive = false) => {
    setStatus(text);
    announceStatus(text, assertive);
  };

  const activate = async () => {
    if (busy) return;
    if (!phone) {
      vibrate(300);
      say("No emergency contact is configured. Please add one in Settings.", true);
      return;
    }
    if (!armed) {
      setArmed(true);
      vibrate([80, 80, 80]);
      say("Emergency SOS. Press again to confirm.", true);
      timer.current = window.setTimeout(() => {
        setArmed(false);
        announceStatus("Emergency SOS cancelled.");
      }, 8000);
      return;
    }
    if (timer.current) window.clearTimeout(timer.current);
    setArmed(false);
    setBusy(true);
    vibrate([200, 100, 200, 100, 200]);
    say("Emergency SOS activated. Getting your location.", true);

    let message: string;
    try {
      const pos = await getLocation();
      const { latitude, longitude } = pos.coords;
      message = `Emergency! I may need assistance. My current location is: https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
    } catch {
      message = "Emergency! I may need assistance. I was unable to share my current location.";
      say("I could not access your location. You can still send the emergency message without location.", true);
    }
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    setLink(url);
    setBusy(false);
    const win = window.open(url, "_blank", "noopener");
    if (win !== null || typeof window.open !== "function") {
      say("Your emergency message is ready. WhatsApp is opening with your emergency message.", true);
    } else {
      say("Your emergency message is ready. Press the Open WhatsApp link below to send it.", true);
    }
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Emergency SOS</h1>
        <p className="text-lg text-muted-foreground">
          Press the red button twice to send a WhatsApp emergency message with your location.
        </p>
      </header>

      <p className="text-lg">
        {phone ? (
          <>Trusted contact: <span className="font-semibold">{name}</span> ({settings.emergencyContact})</>
        ) : (
          <>No emergency contact is set. <Link to="/settings" className="font-semibold underline">Add one in Settings</Link>.</>
        )}
      </p>

      <button
        type="button"
        onClick={() => void activate()}
        disabled={busy}
        aria-label={busy ? "Sending emergency SOS, please wait" : armed ? "Press again to confirm Emergency SOS" : "Emergency SOS. Press twice to alert your trusted contact"}
        className={`flex min-h-48 w-full flex-col items-center justify-center gap-3 rounded-3xl bg-destructive px-6 text-3xl font-extrabold text-destructive-foreground disabled:opacity-70 focus-visible:outline-none focus-visible:ring-8 focus-visible:ring-ring ${armed ? "animate-pulse ring-8 ring-destructive/40" : ""}`}
      >
        {busy ? <Loader2 aria-hidden="true" className="size-14 animate-spin" /> : <ShieldAlert aria-hidden="true" className="size-14" />}
        <span>{busy ? "Getting location…" : armed ? "Press again to confirm" : "Emergency SOS"}</span>
      </button>

      {status ? (
        <p className="rounded-2xl border-2 border-border bg-card p-4 text-lg font-medium">{status}</p>
      ) : null}

      {link ? (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-16 w-full items-center justify-center rounded-2xl border-2 border-primary bg-primary/10 px-4 text-xl font-bold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
        >
          Open WhatsApp with emergency message
        </a>
      ) : null}
    </div>
  );
}
