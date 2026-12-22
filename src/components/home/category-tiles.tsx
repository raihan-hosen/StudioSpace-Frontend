import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { STUDIO_CATEGORY_CARDS } from "@/shared";

/**
 * Homepage category tiles. Values come from the canonical server enum
 * (`STUDIO_CATEGORY_CARDS`), so each link preselects the matching Explore
 * filter: `/studios?category=<canonical-value>`.
 */
export function CategoryTiles() {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {STUDIO_CATEGORY_CARDS.map((category) => (
        <Link
          key={category.value}
          href={`/studios?category=${encodeURIComponent(category.value)}`}
          className="group flex h-full flex-col justify-between rounded-lg border border-line bg-paper p-5 shadow-card transition-colors hover:border-ink focus-visible:outline-offset-4"
        >
          <div>
            <p className="font-display text-2xl leading-none tracking-[-0.02em] text-ink">
              {category.label}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">{category.description}</p>
          </div>
          <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
            Explore
            <ArrowUpRight
              className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>
      ))}
    </div>
  );
}
