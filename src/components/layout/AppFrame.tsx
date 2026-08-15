import { Link, useRouterState } from "@tanstack/react-router";
import { Eye, History, Home, Settings as SettingsIcon } from "lucide-react";
import type { ReactNode } from "react";

import { GlobalAudioBar } from "@/components/layout/GlobalAudioBar";
import { useAuth } from "@/context/AuthContext";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/history", label: "History", icon: History },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
] as const;

/**
 * Global app frame: skip link, header, the single <main> landmark and the
 * always-available audio controls (Repeat last response / Stop speaking).
 */
export function AppFrame({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isLanding = pathname === "/";

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-lg focus:font-semibold focus:text-primary-foreground"
      >
        Skip to main content
      </a>

      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg px-2 py-2 text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
            aria-label="Drishti AI, go to home page"
          >
            <Eye aria-hidden="true" className="size-6 text-primary" />
            <span>Drishti AI</span>
          </Link>

          {user && !isLanding ? (
            <nav aria-label="Main navigation">
              <ul className="flex items-center gap-1">
                {NAV.map((item) => {
                  const Icon = item.icon;
                  const active = pathname.startsWith(item.to);
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        aria-current={active ? "page" : undefined}
                        className={`flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-lg px-3 py-2 text-xs font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring ${
                          active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent"
                        }`}
                      >
                        <Icon aria-hidden="true" className="size-5" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ) : null}
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-28">
        {children}
      </main>

      <GlobalAudioBar />
    </div>
  );
}
