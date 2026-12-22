import { ArrowRight, MapPin, Star } from "lucide-react";
import Link from "next/link";

import { SaveStudioButton } from "@/components/save-studio-button";
import { Badge } from "@/components/ui/badge";
import { STUDIO_CATEGORY_LABELS, type PublicStudio } from "@/shared";

function formatRate(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

/**
 * The one studio card used by both the homepage and Explore. The whole card is
 * one link to the dynamic detail route (`/studios/[id]`). The media box has a
 * fixed 4:3 ratio and the article stretches to its grid row, so cards are equal
 * height regardless of title/overview length.
 */
export function StudioListingCard({ studio }: { studio: PublicStudio }) {
  const location = [studio.location.city, studio.location.country].filter(Boolean).join(", ");

  return (
    <article className="group relative h-full">
      <Link
        href={`/studios/${encodeURIComponent(studio.id)}`}
        aria-label={`View details for ${studio.title}`}
        className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-paper shadow-card focus-visible:outline-offset-4"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-canvas-deep">
          {studio.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- listings may point at any configured CDN host
            <img
              src={studio.imageUrl}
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

          <p className="mt-3 line-clamp-3 flex-1 border-t border-line pt-3 text-sm leading-relaxed text-ink-soft">
            {studio.overview}
          </p>

          <span className="mt-4 inline-flex items-center justify-between text-sm font-semibold text-ink-soft">
            View Details
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </Link>
      <SaveStudioButton studioId={studio.id} className="absolute right-3 top-3 z-10" />
    </article>
  );
}
