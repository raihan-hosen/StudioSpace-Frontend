"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { useAuth } from "@/components/auth-provider";

/**
 * Client-side guard for private pages.
 *
 * - While the provider is restoring the session from `/api/auth/me`
 *   (`status === "loading"`), only a loading state is rendered — protected
 *   children never flash to logged-out users, and a reload with a valid cookie
 *   never bounces the user to /login.
 * - Only once the server has confirmed there is no session does it redirect to
 *   `/login?redirect=<intended path>` so the destination survives sign-in.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status, error, refresh } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status !== "unauthenticated") return;
    // If the check failed for transport reasons, don't mislabel the user as logged out.
    if (error) return;
    const search = typeof window !== "undefined" ? window.location.search : "";
    const destination = `${pathname}${search}`;
    router.replace(`/login?redirect=${encodeURIComponent(destination)}`);
  }, [status, error, pathname, router]);

  if (status === "loading") {
    return (
      <main className="auth-shell">
        <div className="auth-card" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <p className="auth-muted">Checking your session…</p>
        </div>
      </main>
    );
  }

  if (status === "unauthenticated") {
    if (error) {
      return (
        <main className="auth-shell">
          <div className="auth-card" role="alert">
            <h1 className="auth-title">We couldn&apos;t verify your session</h1>
            <p className="auth-error">{error}</p>
            <button className="btn btn--primary" type="button" onClick={() => void refresh()}>
              Try again
            </button>
            <p className="auth-muted">
              <a href="/login">Go to sign in</a>
            </p>
          </div>
        </main>
      );
    }
    return (
      <main className="auth-shell">
        <div className="auth-card" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <p className="auth-muted">Redirecting to sign in…</p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
