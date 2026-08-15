import { useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { useAuth } from "@/context/AuthContext";

/** Client-side gate. Data access is additionally protected by database policies. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) void navigate({ to: "/auth", replace: true });
  }, [loading, user, navigate]);

  if (loading) {
    return (
      <p role="status" className="py-12 text-center text-lg">
        Loading Drishti AI…
      </p>
    );
  }
  if (!user) {
    return (
      <p role="status" className="py-12 text-center text-lg">
        Please sign in to continue. Taking you to the sign-in page.
      </p>
    );
  }
  return <>{children}</>;
}
