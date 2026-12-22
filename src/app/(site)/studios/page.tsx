import type { Metadata } from "next";

import { SectionHeading } from "@/components/section-heading";
import { StudioExplorer } from "@/components/studio-explorer";
import {
  normalizeIsoDate,
  parseVisitorCapacity,
  studioCategories,
  studios,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "Explore studios",
  description:
    "Browse curated photo, film, music, post-production and set studios by discipline, city and hourly rate.",
};

function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default async function StudiosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const initialQuery = firstParam(params.q).slice(0, 80);
  const rawCategory = firstParam(params.category);
  const initialCategory = (studioCategories as readonly string[]).includes(rawCategory)
    ? (rawCategory as (typeof studioCategories)[number])
    : "all";
  const initialCapacity = parseVisitorCapacity(firstParam(params.capacity));
  const initialDate = normalizeIsoDate(firstParam(params.date));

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
          description={`${studios.length} distinct spaces across photo, film, music, post and set design. Every listing is visited before it is published.`}
        />
      </section>

      <section className="container-page pb-section-sm lg:pb-section" aria-label="Studio search results">
        <StudioExplorer
          initialCategory={initialCategory === "all" ? "all" : initialCategory}
          initialQuery={initialQuery}
          initialCapacity={initialCapacity}
          initialDate={initialDate}
        />
      </section>
    </>
  );
}
