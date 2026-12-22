"use client";

import { LoaderCircle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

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
      <div className="container-page py-12 lg:py-20" role="status" aria-live="polite">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-12 w-full max-w-xl sm:h-16" />
          <Skeleton className="h-4 w-full max-w-md" />
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <Skeleton className="h-44 rounded-lg" />
          <Skeleton className="h-44 rounded-lg" />
          <Skeleton className="h-44 rounded-lg" />
        </div>
        <span className="sr-only">Checking your session…</span>
      </div>
    );
  }

  if (status === "unauthenticated") {
    if (error) {
      return (
        <div className="container-page py-12 lg:py-20">
          <div
            role="alert"
            className="mx-auto flex max-w-lg flex-col items-start gap-4 rounded-lg border border-line bg-paper p-8 shadow-card"
          >
            <p className="eyebrow text-danger">Connection problem</p>
            <h1 className="font-display text-title text-ink">We couldn&apos;t verify your session</h1>
            <p className="text-sm leading-relaxed text-muted">{error}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button type="button" onClick={() => void refresh()}>
                Try again
              </Button>
              <Button asChild variant="ghost">
                <a href="/login">Go to sign in</a>
              </Button>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="container-page py-12 lg:py-20" role="status" aria-live="polite">
        <p className="flex items-center gap-2 text-sm text-muted">
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          Redirecting to sign in…
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
