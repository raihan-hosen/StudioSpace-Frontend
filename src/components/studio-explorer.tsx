"use client";

import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { StudioListingCard } from "@/components/studio-listing-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchStudios, studioListQuery, type StudioFilters, type StudioListResult } from "@/lib/studio-api";
import {
  STUDIO_CATEGORIES,
  STUDIO_CATEGORY_LABELS,
  STUDIO_SORT_OPTIONS,
  type StudioCategory,
  type StudioSortOption,
} from "@/shared";

const ALL = "all";
const ANY_CAPACITY = "any";
const DEFAULT_SORT: StudioSortOption = "newest";

const SORT_LABELS: Record<StudioSortOption, string> = {
  newest: "Newest first",
  "rate-asc": "Hourly rate: low to high",
  "rate-desc": "Hourly rate: high to low",
  rating: "Top rated",
};

const CAPACITY_OPTIONS = [
  { value: ANY_CAPACITY, label: "Any capacity" },
  { value: "5", label: "5+ visitors" },
  { value: "10", label: "10+ visitors" },
  { value: "20", label: "20+ visitors" },
  { value: "40", label: "40+ visitors" },
];

interface StudioExplorerProps {
  /** Parsed once from the URL by the server component. */
  initialFilters?: StudioFilters;
}

function SkeletonGrid() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-lg border border-line bg-paper">
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="flex flex-col gap-3 p-5">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Explore browser: every filter is sent to `GET /api/studios`, so the API does
 * the filtering/sorting/pagination. Filter state is mirrored into the URL, so a
 * filtered view survives refresh and can be shared.
 */
export function StudioExplorer({ initialFilters = {} }: StudioExplorerProps) {
  const [filters, setFilters] = useState<StudioFilters>({
    sort: DEFAULT_SORT,
    ...initialFilters,
  });
  const [searchText, setSearchText] = useState(initialFilters.q ?? "");
  const [locationText, setLocationText] = useState(initialFilters.location ?? "");
  const [result, setResult] = useState<StudioListResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  // Last text values actually applied to the API filters (avoids a redundant
  // request when the debounced text has not changed).
  const appliedText = useRef({
    q: initialFilters.q ?? "",
    location: initialFilters.location ?? "",
  });

  // Debounce the two free-text fields, then push them into the API filters.
  useEffect(() => {
    const timer = setTimeout(() => {
      const nextQ = searchText.trim();
      const nextLocation = locationText.trim();
      if (appliedText.current.q === nextQ && appliedText.current.location === nextLocation) {
        return;
      }
      appliedText.current = { q: nextQ, location: nextLocation };
      setLoading(true);
      setResult(null);
      setFilters((prev) => ({
        ...prev,
        q: nextQ || undefined,
        location: nextLocation || undefined,
        page: 1,
      }));
    }, 350);
    return () => clearTimeout(timer);
  }, [searchText, locationText]);

  // Keep the address bar shareable without triggering a server navigation.
  useEffect(() => {
    const query = studioListQuery(filters).toString();
    window.history.replaceState(null, "", `/studios${query ? `?${query}` : ""}`);
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();
    fetchStudios(filters, controller.signal)
      .then((next) => {
        if (controller.signal.aborted) return;
        setResult((previous) =>
          (filters.page ?? 1) > 1 && previous
            ? { ...next, studios: [...previous.studios, ...next.studios] }
            : next,
        );
        setError(null);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(caught instanceof Error ? caught.message : "Could not load studios.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [filters, retryKey]);

  function applyPatch(patch: Partial<StudioFilters>): void {
    setLoading(true);
    setResult(null);
    setFilters((prev) => ({ ...prev, ...patch, page: 1 }));
  }

  function clearAll(): void {
    appliedText.current = { q: "", location: "" };
    setSearchText("");
    setLocationText("");
    setLoading(true);
    setResult(null);
    setFilters({ sort: DEFAULT_SORT });
  }

  function loadMore(): void {
    setLoading(true);
    setFilters((prev) => ({ ...prev, page: (prev.page ?? 1) + 1 }));
  }

  function retry(): void {
    setLoading(true);
    setError(null);
    setRetryKey((key) => key + 1);
  }

  const activeFilterCount = [
    Boolean(filters.q),
    Boolean(filters.category),
    Boolean(filters.location),
    filters.minRate !== undefined,
    filters.maxRate !== undefined,
    filters.minCapacity !== undefined,
    (filters.sort ?? DEFAULT_SORT) !== DEFAULT_SORT,
  ].filter(Boolean).length;

  const filtersForm = (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="studio-search" className="eyebrow text-muted">
          Search
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
          />
          <Input
            id="studio-search"
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Name, city, feature…"
            className="pl-10"
            autoComplete="off"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="eyebrow text-muted">Discipline</span>
        <Select
          value={filters.category || ALL}
          onValueChange={(value) =>
            applyPatch({ category: value === ALL ? undefined : (value as StudioCategory) })
          }
        >
          <SelectTrigger aria-label="Discipline">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All disciplines</SelectItem>
            {STUDIO_CATEGORIES.map((option) => (
              <SelectItem key={option} value={option}>
                {STUDIO_CATEGORY_LABELS[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="studio-location" className="eyebrow text-muted">
          Location
        </label>
        <Input
          id="studio-location"
          value={locationText}
          onChange={(event) => setLocationText(event.target.value)}
          placeholder="City or country"
          autoComplete="off"
        />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="eyebrow text-muted">Hourly rate</legend>
        <div className="grid grid-cols-2 gap-3">
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            value={filters.minRate ?? ""}
            onChange={(event) =>
              applyPatch({ minRate: event.target.value === "" ? undefined : event.target.value })
            }
            placeholder="Min $"
            aria-label="Minimum hourly rate"
          />
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            value={filters.maxRate ?? ""}
            onChange={(event) =>
              applyPatch({ maxRate: event.target.value === "" ? undefined : event.target.value })
            }
            placeholder="Max $"
            aria-label="Maximum hourly rate"
          />
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <span className="eyebrow text-muted">Capacity</span>
        <Select
          value={filters.minCapacity ?? ANY_CAPACITY}
          onValueChange={(value) =>
            applyPatch({ minCapacity: value === ANY_CAPACITY ? undefined : value })
          }
        >
          <SelectTrigger aria-label="Minimum capacity">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CAPACITY_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <span className="eyebrow text-muted">Sort</span>
        <Select
          value={filters.sort ?? DEFAULT_SORT}
          onValueChange={(value) => applyPatch({ sort: value as StudioSortOption })}
        >
          <SelectTrigger aria-label="Sort studios">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STUDIO_SORT_OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {SORT_LABELS[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button type="button" variant="outline" onClick={clearAll} disabled={activeFilterCount === 0}>
        <RotateCcw aria-hidden="true" />
        Clear all filters
      </Button>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-10">
      <aside className="hidden lg:block" aria-label="Studio filters">
        <div className="sticky top-24 rounded-lg border border-line bg-paper p-5 shadow-card">
          <h2 className="mb-5 font-display text-2xl leading-none tracking-[-0.02em] text-ink">
            Filters
          </h2>
          {filtersForm}
        </div>
      </aside>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <p role="status" aria-live="polite" className="text-sm text-muted">
            <SlidersHorizontal className="mr-2 inline size-3.5 -translate-y-px" aria-hidden="true" />
            {loading && !result ? (
              "Searching the collection…"
            ) : (
              <>
                <span className="font-semibold text-ink">{result?.pagination.total ?? 0}</span>{" "}
                {result?.pagination.total === 1 ? "space" : "spaces"} match
              </>
            )}
          </p>

          <div className="flex items-center gap-2">
            <Dialog open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
              <DialogTrigger asChild>
                <Button type="button" variant="outline" size="sm" className="lg:hidden">
                  <SlidersHorizontal aria-hidden="true" />
                  Filters
                  {activeFilterCount > 0 ? (
                    <span className="ml-1 rounded-pill bg-ink px-1.5 text-[0.625rem] text-on-ink">
                      {activeFilterCount}
                    </span>
                  ) : null}
                </Button>
              </DialogTrigger>
              <DialogContent className="inset-x-0 bottom-0 top-auto left-0 max-h-[85vh] max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-b-none rounded-t-xl p-6 data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom sm:max-w-none">
                <DialogHeader>
                  <DialogTitle>Filters</DialogTitle>
                  <DialogDescription className="sr-only">
                    Narrow the studio list by search, discipline, location, rate and capacity.
                  </DialogDescription>
                </DialogHeader>
                {filtersForm}
              </DialogContent>
            </Dialog>

            {activeFilterCount > 0 ? (
              <Button type="button" variant="ghost" size="sm" onClick={clearAll}>
                <RotateCcw aria-hidden="true" />
                Clear
              </Button>
            ) : null}
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-8 flex flex-col items-start gap-4 rounded-lg border border-danger/25 bg-danger/[0.06] p-6"
          >
            <div>
              <p className="font-semibold text-ink">Studios could not load</p>
              <p className="mt-1 text-sm text-muted">{error}</p>
            </div>
            <Button type="button" variant="outline" onClick={retry}>
              <RotateCcw aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : loading && !result ? (
          <div className="mt-8">
            <SkeletonGrid />
          </div>
        ) : result && result.studios.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-lg border border-dashed border-line-strong px-6 py-16 text-center sm:py-20">
            <span
              aria-hidden="true"
              className="inline-grid size-12 place-items-center rounded-full border border-line bg-paper text-muted"
            >
              <Search className="size-5" />
            </span>
            <h2 className="mt-5 font-display text-3xl leading-none tracking-[-0.02em] text-ink">
              No studios match these filters
            </h2>
            <p className="mt-3 max-w-md text-[0.9375rem] leading-relaxed text-muted">
              Try a broader location, a lower capacity or a different discipline.
            </p>
            <Button type="button" variant="outline" className="mt-7" onClick={clearAll}>
              <RotateCcw aria-hidden="true" />
              Clear all filters
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-8 grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {result?.studios.map((studio) => (
                <StudioListingCard key={studio.id} studio={studio} />
              ))}
            </div>

            {loading ? (
              <p className="mt-8 text-center text-sm text-muted" role="status">
                Loading more studios…
              </p>
            ) : null}

            {result?.pagination.hasNext ? (
              <div className="mt-10 flex justify-center">
                <Button type="button" variant="outline" size="lg" onClick={loadMore} disabled={loading}>
                  Load more studios
                </Button>
              </div>
            ) : result && result.studios.length > 0 ? (
              <p className="mt-10 text-center text-sm text-muted">
                You&apos;ve reached the end of the collection.
              </p>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
