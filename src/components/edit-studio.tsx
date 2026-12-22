"use client";

import { Lock, RotateCw, SearchX } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { StudioForm, type StudioFormInitial } from "@/components/add-studio-form";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiRequestError } from "@/lib/api";
import { fetchManagedStudio } from "@/lib/studio-api";
import type { Studio } from "@/shared";

type State = "loading" | "ready" | "not-found" | "forbidden" | "error";

function toInitial(studio: Studio): StudioFormInitial {
  return {
    title: studio.title,
    category: studio.category,
    hourlyRate: studio.hourlyRate,
    securityDeposit: studio.securityDeposit,
    maxCapacity: studio.maxCapacity,
    location: {
      address: studio.location.address,
      city: studio.location.city,
      country: studio.location.country,
      ...(studio.location.postalCode ? { postalCode: studio.location.postalCode } : {}),
    },
    overview: studio.overview,
    ...(studio.imageUrl ? { imageUrl: studio.imageUrl } : {}),
    gallery: studio.gallery,
    amenities: studio.amenities,
    isActive: studio.isActive,
  };
}

/** Loads the owner-only record, then renders the prefilled edit form. */
export function EditStudio({ studioId }: { studioId: string }) {
  const [studio, setStudio] = useState<Studio | null>(null);
  const [state, setState] = useState<State>("loading");
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchManagedStudio(studioId, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setStudio(result);
        setState("ready");
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        if (caught instanceof ApiRequestError && caught.status === 404) {
          setState("not-found");
          return;
        }
        if (caught instanceof ApiRequestError && caught.status === 403) {
          setState("forbidden");
          return;
        }
        setError(caught instanceof Error ? caught.message : "Could not load this listing.");
        setState("error");
      });
    return () => controller.abort();
  }, [studioId, retryKey]);

  const retry = useCallback(() => {
    setState("loading");
    setError(null);
    setRetryKey((key) => key + 1);
  }, []);

  if (state === "loading") {
    return (
      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]" aria-hidden="true">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-40 w-full rounded-lg" />
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  if (state === "not-found" || state === "forbidden") {
    const forbidden = state === "forbidden";
    return (
      <div className="mx-auto mt-12 flex max-w-lg flex-col items-center rounded-lg border border-dashed border-line-strong px-6 py-16 text-center">
        <span aria-hidden="true" className="inline-grid size-14 place-items-center rounded-full border border-line bg-paper text-muted">
          {forbidden ? <Lock className="size-6" /> : <SearchX className="size-6" />}
        </span>
        <h1 className="mt-5 font-display text-4xl leading-none tracking-[-0.02em] text-ink">
          {forbidden ? "This listing isn’t yours." : "This listing isn’t here."}
        </h1>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
          {forbidden
            ? "Only the owner of a studio can edit it."
            : "It may have been deleted, or the link is not quite right."}
        </p>
        <Button asChild className="mt-7">
          <Link href="/my-listings">Back to My Listings</Link>
        </Button>
      </div>
    );
  }

  if (state === "error" || !studio) {
    return (
      <div role="alert" className="mx-auto mt-12 flex max-w-lg flex-col items-start gap-4 rounded-lg border border-danger/25 bg-danger/[0.06] p-6">
        <div>
          <p className="font-semibold text-ink">This listing could not load</p>
          <p className="mt-1 text-sm text-muted">{error ?? "Something went wrong."}</p>
        </div>
        <Button type="button" variant="outline" onClick={retry}>
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  }

  return <StudioForm mode="edit" studioId={studioId} initial={toInitial(studio)} />;
}
