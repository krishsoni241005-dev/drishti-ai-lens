import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";

import { useAnnouncer } from "@/context/AnnouncerContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const searchSchema = z.object({
  mode: z.enum(["login", "signup"]).catch("login"),
});

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Sign in to Drishti AI" },
      {
        name: "description",
        content: "Create your Drishti AI account or sign in to use voice-first AI vision assistance.",
      },
      { property: "og:title", content: "Sign in to Drishti AI" },
      { property: "og:description", content: "Access your Drishti AI assistant account." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { announceStatus, vibrate } = useAnnouncer();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const isSignup = mode === "signup";

  useEffect(() => {
    announceStatus(
      isSignup
        ? "Create your Drishti AI account. Enter your name, email and password."
        : "Sign in to Drishti AI. Enter your email and password.",
    );
  }, [isSignup, announceStatus]);

  useEffect(() => {
    if (user) void navigate({ to: "/dashboard", replace: true });
  }, [user, navigate]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (isSignup) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: { full_name: fullName },
          },
        });
        if (error) throw error;
        vibrate(30);
        setMessage("Account created. You can now use Drishti AI.");
        announceStatus("Account created successfully.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        vibrate(30);
        announceStatus("Signed in successfully. Opening your dashboard.");
      }
    } catch (error) {
      const text =
        error instanceof Error ? error.message : "Something went wrong. Please try again.";
      setMessage(text);
      announceStatus(text, true);
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    const { lovable } = await import("@/integrations/lovable/index");
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      announceStatus("Google sign-in could not be completed. Please try email and password.", true);
      return;
    }
    if (result.redirected) return;
    void navigate({ to: "/dashboard", replace: true });
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">
        {isSignup ? "Create your account" : "Sign in"}
      </h1>

      <form onSubmit={onSubmit} className="space-y-5">
        {isSignup ? (
          <div className="space-y-2">
            <label htmlFor="full-name" className="block text-lg font-semibold">
              Full name
            </label>
            <input
              id="full-name"
              name="name"
              autoComplete="name"
              required
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="min-h-14 w-full rounded-xl border-2 border-border bg-background px-4 text-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
            />
          </div>
        ) : null}

        <div className="space-y-2">
          <label htmlFor="email" className="block text-lg font-semibold">
            Email address
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="min-h-14 w-full rounded-xl border-2 border-border bg-background px-4 text-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="block text-lg font-semibold">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="min-h-14 w-full rounded-xl border-2 border-border bg-background px-4 text-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="min-h-16 w-full rounded-2xl bg-primary text-xl font-bold text-primary-foreground disabled:opacity-70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
        >
          {busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
        </button>
      </form>

      <button
        type="button"
        onClick={() => void signInWithGoogle()}
        className="min-h-14 w-full rounded-xl border-2 border-border text-lg font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
      >
        Continue with Google
      </button>

      <button
        type="button"
        onClick={() => void navigate({ to: "/auth", search: { mode: isSignup ? "login" : "signup" } })}
        className="min-h-12 w-full rounded-xl px-4 text-lg font-semibold text-primary underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
      >
        {isSignup ? "I already have an account — sign in" : "New here? Create an account"}
      </button>

      {message ? (
        <p role="status" className="rounded-xl border-2 border-border p-4 text-lg">
          {message}
        </p>
      ) : null}
    </div>
  );
}
