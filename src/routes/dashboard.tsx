import { Link, createFileRoute } from "@tanstack/react-router";
import { Banknote, Camera, MessageCircleQuestion, ScanText, ShieldAlert } from "lucide-react";
import { useEffect } from "react";

import { RequireAuth } from "@/components/layout/RequireAuth";
import { useAnnouncer } from "@/context/AnnouncerContext";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Drishti AI" },
      {
        name: "description",
        content: "Choose an assistance mode: describe surroundings, read text, identify currency, ask a question or send an SOS.",
      },
      { property: "og:title", content: "Dashboard — Drishti AI" },
      { property: "og:description", content: "All Drishti AI assistance modes in one place." },
    ],
  }),
  component: () => (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  ),
});

const ACTIONS = [
  {
    to: "/dashboard",
    icon: Camera,
    title: "Describe my surroundings",
    hint: "Hear what is around you, hazards first.",
  },
  { to: "/dashboard", icon: ScanText, title: "Read text aloud", hint: "Signs, letters and labels." },
  { to: "/dashboard", icon: Banknote, title: "Identify a rupee note", hint: "Indian currency detection." },
  {
    to: "/dashboard",
    icon: MessageCircleQuestion,
    title: "Ask a question",
    hint: "Speak a question about what is in front of you.",
  },
  { to: "/dashboard", icon: ShieldAlert, title: "Emergency SOS", hint: "Alert your trusted contact." },
] as const;

function Dashboard() {
  const { announceStatus } = useAnnouncer();

  useEffect(() => {
    announceStatus(
      "Dashboard. Five assistance modes are available. Swipe or tab through the buttons and double tap to open one.",
    );
  }, [announceStatus]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">What would you like help with?</h1>
        <p className="text-lg text-muted-foreground">
          Every mode speaks its result aloud. Use Repeat last response at the bottom at any time.
        </p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <li key={action.title}>
              <Link
                to={action.to}
                className="flex min-h-24 w-full items-center gap-4 rounded-2xl border-2 border-border bg-card p-5 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
                aria-label={`${action.title}. ${action.hint}`}
              >
                <Icon aria-hidden="true" className="size-9 shrink-0 text-primary" />
                <span>
                  <span className="block text-xl font-bold">{action.title}</span>
                  <span className="block text-base text-muted-foreground">{action.hint}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
