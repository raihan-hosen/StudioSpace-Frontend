import { ArrowUpRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { formatRate, type Studio } from "@/lib/site";

interface StudioHighlightCardProps {
  studio: Studio;
  /** Original editorial copy written for the homepage highlight. */
  copy: string;
  priority?: boolean;
}

/**
 * Image-led editorial card for the homepage highlights. Every card uses the
 * same 4:3 photograph ratio and stretches to the tallest sibling so titles,
 * copy and the capacity/floor meta row line up across the row.
 */
export function StudioHighlightCard({ studio, copy, priority = false }: StudioHighlightCardProps) {
  return (
    <article className="group h-full">
      <Link
        href={`/studios#studio-${studio.slug}`}
        aria-label={`${studio.name} — ${studio.category} studio in ${studio.city}, ${studio.region}, from ${formatRate(studio.price)} per hour`}
        className="flex h-full flex-col rounded-md focus-visible:outline-offset-4"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-canvas-deep">
          <Image
            src={studio.image}
            alt={`${studio.name} — ${studio.highlight}`}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 26rem, (min-width: 768px) 46vw, 100vw"
            className="media-zoom object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-night/50 via-transparent to-night/10"
          />
          <Badge variant="glass" className="absolute left-4 top-4">
            {studio.category}
          </Badge>
          <span className="absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-pill bg-cream px-3 py-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink shadow-card">
            {formatRate(studio.price)}
            <span className="font-medium normal-case tracking-normal text-muted">/hr</span>
          </span>
        </div>

        <div className="flex flex-1 flex-col pt-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="font-display text-[2rem] leading-[0.95] tracking-[-0.025em] text-ink sm:text-[2.125rem]">
                {studio.name}
              </h3>
              <p className="mt-2.5 flex items-center gap-1.5 text-sm text-muted">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                {studio.neighborhood}, {studio.city}, {studio.region}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="mt-1 inline-grid size-9 shrink-0 place-items-center rounded-full border border-line text-ink transition-[background-color,border-color,color,transform] duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-on-ink"
            >
              <ArrowUpRight className="size-4" />
            </span>
          </div>

          <p className="mt-4 flex-1 text-[0.9375rem] leading-relaxed text-ink-soft">{copy}</p>

          <dl className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2 border-t border-line pt-4 text-sm">
            <div className="flex items-baseline gap-2">
              <dt className="eyebrow text-muted">Capacity</dt>
              <dd className="font-semibold text-ink-soft">Up to {studio.capacity}</dd>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="eyebrow text-muted">Floor</dt>
              <dd className="font-semibold text-ink-soft">{studio.sqft.toLocaleString("en-US")} sq ft</dd>
            </div>
          </dl>
        </div>
      </Link>
    </article>
  );
}
