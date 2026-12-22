"use client";

import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { useId, useMemo, useState } from "react";

import { StudioCard } from "@/components/studio-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  isStudioCategory,
  studioCategories,
  studioCities,
  studios,
  type Studio,
  type StudioCategory,
} from "@/lib/site";

type CategoryFilter = StudioCategory | "all";
type CityFilter = string; // "all" or "City, ST"
type SortOption = "featured" | "price-asc" | "price-desc" | "size-desc";

const ALL = "all";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Curator's pick" },
  { value: "price-asc", label: "Rate: low to high" },
  { value: "price-desc", label: "Rate: high to low" },
  { value: "size-desc", label: "Largest first" },
];

interface StudioExplorerProps {
  /** Validated from `?category=` on the server. */
  initialCategory?: CategoryFilter;
  /** Seeded from `?q=` on the server. */
  initialQuery?: string;
}

function matchesQuery(studio: Studio, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [
    studio.name,
    studio.category,
    studio.city,
    studio.region,
    studio.neighborhood,
    studio.highlight,
    studio.description,
    ...studio.amenities,
  ]
    .join(" ")
    .toLowerCase();
  return needle
    .split(/\s+/)
    .every((term) => haystack.includes(term));
}

function sortStudios(list: Studio[], sort: SortOption): Studio[] {
  if (sort === "featured") return list;
  const sorted = [...list];
  switch (sort) {
    case "price-asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "size-desc":
      sorted.sort((a, b) => b.sqft - a.sqft);
      break;
  }
  return sorted;
}

/**
 * Client-side filter over the seeded studio list: free-text search plus
 * discipline, city and sort controls. State lives in the URL seed
 * (`?category=`/`?q=`) only on first render; the controls then respond
 * instantly without a round trip. The result count is announced politely.
 */
export function StudioExplorer({ initialCategory = ALL, initialQuery = "" }: StudioExplorerProps) {
  const id = useId();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<CategoryFilter>(
    isStudioCategory(initialCategory) ? initialCategory : ALL,
  );
  const [city, setCity] = useState<CityFilter>(ALL);
  const [sort, setSort] = useState<SortOption>("featured");

  const results = useMemo(() => {
    const filtered = studios.filter(
      (studio) =>
        (category === ALL || studio.category === category) &&
        (city === ALL || `${studio.city}, ${studio.region}` === city) &&
        matchesQuery(studio, query),
    );
    return sortStudios(filtered, sort);
  }, [category, city, query, sort]);

  const hasActiveFilters = query.trim() !== "" || category !== ALL || city !== ALL || sort !== "featured";

  function resetFilters(): void {
    setQuery("");
    setCategory(ALL);
    setCity(ALL);
    setSort("featured");
  }

  return (
    <div>
      {/* Filter bar */}
      <div className="rounded-lg border border-line bg-paper p-4 shadow-card sm:p-5">
        <div className="grid gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label htmlFor={`${id}-search`} className="eyebrow text-muted">
              Search
            </label>
            <div className="relative mt-2.5">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
              />
              <Input
                id={`${id}-search`}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Name, city, feature…"
                className="pl-10"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <span id={`${id}-category-label`} className="eyebrow text-muted">
              Discipline
            </span>
            <Select
              value={category}
              onValueChange={(value) => setCategory(isStudioCategory(value) ? value : ALL)}
            >
              <SelectTrigger aria-labelledby={`${id}-category-label`} className="mt-2.5">
                <SelectValue placeholder="All disciplines" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All disciplines</SelectItem>
                {studioCategories.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-3">
            <span id={`${id}-city-label`} className="eyebrow text-muted">
              City
            </span>
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger aria-labelledby={`${id}-city-label`} className="mt-2.5">
                <SelectValue placeholder="Everywhere" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Everywhere</SelectItem>
                {studioCities.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-2">
            <span id={`${id}-sort-label`} className="eyebrow text-muted">
              Sort
            </span>
            <Select value={sort} onValueChange={(value) => setSort(value as SortOption)}>
              <SelectTrigger aria-labelledby={`${id}-sort-label`} className="mt-2.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Result summary */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <p role="status" aria-live="polite" className="text-sm text-muted">
          <SlidersHorizontal className="mr-2 inline size-3.5 -translate-y-px" aria-hidden="true" />
          Showing <span className="font-semibold text-ink">{results.length}</span> of {studios.length}{" "}
          {studios.length === 1 ? "space" : "spaces"}
          {category !== ALL ? (
            <>
              {" "}
              in <span className="font-semibold text-ink">{category}</span>
            </>
          ) : null}
          {city !== ALL ? (
            <>
              {" "}
              near <span className="font-semibold text-ink">{city}</span>
            </>
          ) : null}
        </p>
        {hasActiveFilters ? (
          <Button type="button" variant="ghost" size="sm" onClick={resetFilters} className="-mr-2">
            <RotateCcw aria-hidden="true" />
            Clear filters
          </Button>
        ) : null}
      </div>

      {/* Results */}
      {results.length > 0 ? (
        <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
          {results.map((studio) => (
            <StudioCard key={studio.slug} studio={studio} href={`/studios#studio-${studio.slug}`} />
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center rounded-lg border border-dashed border-line-strong px-6 py-16 text-center sm:py-20">
          <span
            aria-hidden="true"
            className="inline-grid size-12 place-items-center rounded-full border border-line bg-paper text-muted"
          >
            <Search className="size-5" />
          </span>
          <h2 className="mt-5 font-display text-3xl leading-none tracking-[-0.02em] text-ink">
            Nothing in the collection matches — yet.
          </h2>
          <p className="mt-3 max-w-md text-[0.9375rem] leading-relaxed text-muted">
            Try a broader city, a different discipline, or clear the search text. New spaces are
            added every week.
          </p>
          <Button type="button" variant="outline" className="mt-7" onClick={resetFilters}>
            <RotateCcw aria-hidden="true" />
            Reset all filters
          </Button>
        </div>
      )}
    </div>
  );
}
