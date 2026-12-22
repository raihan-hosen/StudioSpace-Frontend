import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  /** Small uppercase kicker above the title. */
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Optional trailing element (usually a link or button) aligned to the baseline. */
  action?: ReactNode;
  align?: "left" | "center";
  size?: "display" | "title";
  tone?: "light" | "dark";
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
}

/**
 * Reusable editorial section header: kicker with a hairline, oversized serif
 * title, muted lead paragraph and an optional baseline-aligned action.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  size = "display",
  tone = "light",
  as: Heading = "h2",
  id,
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        centered && "md:flex-col md:items-center",
        className,
      )}
    >
      <div className={cn("max-w-3xl", centered && "flex flex-col items-center text-center")}>
        {eyebrow ? (
          <p
            className={cn(
              "eyebrow flex items-center gap-3",
              tone === "dark" ? "text-night-muted" : "text-muted",
            )}
          >
            <span aria-hidden="true" className="h-px w-6 bg-current opacity-60" />
            {eyebrow}
            {centered ? <span aria-hidden="true" className="h-px w-6 bg-current opacity-60" /> : null}
          </p>
        ) : null}
        <Heading
          id={id}
          className={cn(
            "mt-4 font-display font-normal",
            size === "display" ? "text-display" : "text-title",
            tone === "dark" ? "text-cream" : "text-ink",
          )}
        >
          {title}
        </Heading>
        {description ? (
          <p
            className={cn(
              "mt-5 max-w-xl text-lead",
              centered && "mx-auto",
              tone === "dark" ? "text-night-muted" : "text-muted",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="flex shrink-0 flex-wrap items-center gap-3">{action}</div> : null}
    </div>
  );
}
