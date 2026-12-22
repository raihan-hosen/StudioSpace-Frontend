"use client";

import { AlertTriangle, RotateCw } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

/** Friendly, retryable route-level API/render failure. */
export function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="container-page grid min-h-[60dvh] place-items-center py-16">
      <div
        role="alert"
        className="mx-auto flex max-w-lg flex-col items-center rounded-lg border border-line bg-paper p-8 text-center shadow-card"
      >
        <span
          aria-hidden="true"
          className="inline-grid size-14 place-items-center rounded-full border border-danger/30 bg-danger/[0.08] text-danger"
        >
          <AlertTriangle className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-4xl leading-none tracking-[-0.02em] text-ink">
          That take didn&apos;t land.
        </h1>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
          Something went wrong while loading this page. You can try again, or head back home.
        </p>
        {error.digest ? (
          <p className="mt-3 font-mono text-[0.6875rem] text-muted">Reference: {error.digest}</p>
        ) : null}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={reset}>
            <RotateCw aria-hidden="true" />
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Return home</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
