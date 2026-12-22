import type { Metadata } from "next";

import { SectionHeading } from "@/components/section-heading";
import { StudioExplorer } from "@/components/studio-explorer";
import type { StudioFilters } from "@/lib/studio-api";
import {
  STUDIO_CATEGORIES,
  STUDIO_SORT_OPTIONS,
  type StudioCategory,
  type StudioSortOption,
} from "@/shared";

export const metadata: Metadata = {
  title: "Explore studios",
  description:
    "Browse photo, film, music, post-production and workshop spaces by discipline, location, hourly rate and capacity.",
};

function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function positiveInt(value: string, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function isCategory(value: string): value is StudioCategory {
  return (STUDIO_CATEGORIES as readonly string[]).includes(value);
}

function isSort(value: string): value is StudioSortOption {
  return (STUDIO_SORT_OPTIONS as readonly string[]).includes(value);
}

/** Rebuild the browser's initial state from the URL so refresh/share keeps filters. */
function filtersFromParams(params: Record<string, string | string[] | undefined>): StudioFilters {
  const category = firstParam(params.category);
  const sort = firstParam(params.sort);
  const minRate = firstParam(params.minRate);
  const maxRate = firstParam(params.maxRate);
  const minCapacity = firstParam(params.minCapacity);

  return {
    q: firstParam(params.q).slice(0, 100) || undefined,
    category: isCategory(category) ? category : undefined,
    location: firstParam(params.location).slice(0, 100) || undefined,
    minRate: minRate || undefined,
    maxRate: maxRate || undefined,
    minCapacity: minCapacity || undefined,
    sort: isSort(sort) ? sort : "newest",
    page: positiveInt(firstParam(params.page), 1),
  };
}

export default async function StudiosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;

  return (
    <>
      <section className="container-page pt-12 pb-10 sm:pt-16 lg:pt-20 lg:pb-14">
        <SectionHeading
          as="h1"
          eyebrow="Explore studios"
          title={
            <>
              The collection, <em className="italic">open for browsing.</em>
            </>
          }
          description="Filter by discipline, location, hourly rate and capacity. Every result comes straight from the StudioSpace API."
        />
      </section>

      <section className="container-page pb-section-sm lg:pb-section" aria-label="Studio search results">
        <StudioExplorer initialFilters={filtersFromParams(params)} />
      </section>
    </>
  );
}
