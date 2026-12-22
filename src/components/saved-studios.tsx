"use client";

import { HeartOff, RotateCw } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { StudioListingCard } from "@/components/studio-listing-card";
import { useWishlist } from "@/components/wishlist-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** Saved studios grid, backed by the shared wishlist store. */
export function SavedStudios() {
  const { entries, loading, error, refresh } = useWishlist();

  if (loading) {
    return (
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="overflow-hidden rounded-lg border border-line bg-paper">
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="flex flex-col gap-3 p-5">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="mt-8 flex flex-col items-start gap-4 rounded-lg border border-danger/25 bg-danger/[0.06] p-6">
        <div>
          <p className="font-semibold text-ink">Saved studios could not load</p>
          <p className="mt-1 text-sm text-muted">{error}</p>
        </div>
        <Button type="button" variant="outline" onClick={refresh}>
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="mt-8">
        <EmptyState
          icon={HeartOff}
          title="Nothing saved yet."
          description="Tap the heart on any studio card or detail page and it will be waiting here."
          action={
            <Button asChild>
              <Link href="/studios">Explore studios</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mt-8 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry) =>
        entry.studio ? (
          <StudioListingCard key={entry.id} studio={entry.studio} />
        ) : (
          <article
            key={entry.id}
            className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-line-strong bg-canvas p-8 text-center"
          >
            <HeartOff className="size-6 text-muted" aria-hidden="true" />
            <p className="mt-3 font-display text-2xl text-ink">No longer available</p>
            <p className="mt-2 text-sm text-muted">
              This saved studio was removed or hidden by its owner.
            </p>
          </article>
        ),
      )}
    </div>
  );
}
