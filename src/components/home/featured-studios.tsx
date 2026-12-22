"use client";

import { RotateCw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { StudioListingCard } from "@/components/studio-listing-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchFeaturedStudios } from "@/lib/studio-api";
import type { PublicStudio } from "@/shared";

const SKELETON_COUNT = 3;

function FeaturedSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-lg border border-line bg-paper">
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="flex flex-col gap-3 p-5">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="mt-2 h-9 w-32" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Homepage featured listings, fetched from `GET /api/studios/featured`
 * (newest first, at most six). Handles loading, error/retry and the empty state.
 */
export function FeaturedStudios() {
  const [studios, setStudios] = useState<PublicStudio[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const result = await fetchFeaturedStudios(signal);
      if (!signal?.aborted) {
        setStudios(result);
        setError(null);
      }
    } catch (caught: unknown) {
      if (signal?.aborted) return;
      setError(caught instanceof Error ? caught.message : "Could not load featured studios.");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchFeaturedStudios(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setStudios(result);
        setError(null);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(caught instanceof Error ? caught.message : "Could not load featured studios.");
      });
    return () => controller.abort();
  }, []);

  function retry(): void {
    setError(null);
    setStudios(null);
    void load();
  }

  if (error) {
    return (
      <div
        role="alert"
        className="mt-10 flex flex-col items-start gap-4 rounded-lg border border-danger/25 bg-danger/[0.06] p-6"
      >
        <div>
          <p className="font-semibold text-ink">Featured studios could not load</p>
          <p className="mt-1 text-sm text-muted">{error}</p>
        </div>
        <Button type="button" variant="outline" onClick={retry}>
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  }

  if (studios === null) {
    return (
      <div className="mt-10" role="status" aria-live="polite">
        <FeaturedSkeleton />
        <span className="sr-only">Loading featured studios…</span>
      </div>
    );
  }

  if (studios.length === 0) {
    return (
      <div className="mt-10 rounded-lg border border-dashed border-line bg-canvas p-10 text-center">
        <p className="font-display text-2xl text-ink">No studios listed yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          The collection is empty right now. New listings appear here as soon as an owner
          publishes a space.
        </p>
        <Button asChild className="mt-5">
          <Link href="/studios/new">List your studio</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-10 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {studios.map((studio) => (
        <StudioListingCard key={studio.id} studio={studio} />
      ))}
    </div>
  );
}
