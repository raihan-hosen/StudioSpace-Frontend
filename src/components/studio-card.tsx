import { ArrowUpRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { formatRate, type Studio } from "@/lib/site";
import { STUDIO_CATEGORY_LABELS } from "@/shared";

interface StudioCardProps {
  studio: Studio;
  /** Where the card leads. Defaults to an anchor on the studios explorer. */
  href?: string;
  /** Anchor id so `/studios#studio-<slug>` can scroll straight to this card. */
  anchor?: boolean;
  priority?: boolean;
}

/**
 * Editorial studio card: cinematic 4:3 photography, a glass category chip, a
 * serif title and a single line of practical detail (where, how big, how much).
 * The whole card is one link for a generous hit area on touch devices.
 */
export function StudioCard({ studio, href, anchor = true, priority = false }: StudioCardProps) {
  const link = href ?? `/studios#studio-${studio.slug}`;

  return (
    <article
      id={anchor ? `studio-${studio.slug}` : undefined}
      className="group scroll-mt-28"
    >
      <Link
        href={link}
        className="flex h-full flex-col rounded-md focus-visible:outline-offset-4"
        aria-label={`${studio.name} — ${STUDIO_CATEGORY_LABELS[studio.category]} in ${studio.city}, ${studio.region}, from ${formatRate(studio.price)} per hour`}
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-canvas-deep">
          <Image
            src={studio.image}
            alt={`${studio.name} — ${studio.highlight}`}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 30rem, (min-width: 640px) 46vw, 100vw"
            className="media-zoom object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night/45 via-transparent to-transparent" />
          <Badge variant="glass" className="absolute left-3 top-3">
            {STUDIO_CATEGORY_LABELS[studio.category]}
          </Badge>
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-pill bg-cream px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink">
            {formatRate(studio.price)}
            <span className="font-medium normal-case tracking-normal text-muted">/hr</span>
          </span>
        </div>

        <div className="flex flex-1 flex-col pt-4">
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-display text-[1.75rem] leading-none tracking-[-0.02em] text-ink">
              {studio.name}
            </h3>
            <span
              aria-hidden="true"
              className="mt-0.5 inline-grid size-8 shrink-0 place-items-center rounded-full border border-line text-ink transition-[background-color,border-color,transform] duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-on-ink"
            >
              <ArrowUpRight className="size-3.5" />
            </span>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {studio.neighborhood}, {studio.city}, {studio.region}
          </p>
          <p className="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-ink-soft">
            {studio.highlight}
          </p>
        </div>
      </Link>
    </article>
  );
}
