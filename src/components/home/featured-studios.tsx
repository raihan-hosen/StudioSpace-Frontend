"use client";

import { ArrowRight, MapPin, RotateCw, Star } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchFeaturedStudios } from "@/lib/studio-api";
import { STUDIO_CATEGORY_LABELS, type PublicStudio } from "@/shared";

const SKELETON_COUNT = 3;

function formatRate(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

function FeaturedStudioCard({ studio }: { studio: PublicStudio }) {
  // Local `/images/...` assets stay relative; absolute CDN URLs pass through.
  const image = studio.imageUrl ?? null;
  const location = [studio.location.city, studio.location.country].filter(Boolean).join(", ");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-paper shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-canvas-deep">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- listings may point at any configured CDN host
          <img
            src={image}
            alt={`${studio.title} in ${studio.location.city}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid h-full place-items-center text-sm text-muted">No image yet</div>
        )}
        <Badge variant="glass" className="absolute left-3 top-3">
          {STUDIO_CATEGORY_LABELS[studio.category]}
        </Badge>
        <span className="absolute bottom-3 right-3 rounded-pill bg-cream px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink shadow-card">
          {formatRate(studio.hourlyRate)}
          <span className="font-medium normal-case tracking-normal text-muted">/hr</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-2xl leading-none tracking-[-0.02em] text-ink">
          {studio.title}
        </h3>
        <p className="mt-2.5 flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          {location}
        </p>

        {studio.totalReviews > 0 ? (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-ink-soft">
            <Star className="size-3.5 fill-current text-accent" aria-hidden="true" />
            {studio.rating.toFixed(1)}
            <span className="text-muted">({studio.totalReviews})</span>
          </p>
        ) : null}

        <p className="mt-3 flex-1 border-t border-line pt-3 text-sm leading-relaxed text-ink-soft">
          {studio.overview}
        </p>

        <Button asChild variant="ghost" className="mt-4 justify-between px-0">
          <Link href={`/studios?q=${encodeURIComponent(studio.title)}`}>
            View Details
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </article>
  );
}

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
        <FeaturedStudioCard key={studio.id} studio={studio} />
      ))}
    </div>
  );
}
