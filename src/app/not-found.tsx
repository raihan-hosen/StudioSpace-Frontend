import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

/**
 * Global 404. Self-contained (no site header/footer) so it reads correctly both
 * for an unmatched URL and when rendered inside a nested route layout.
 */
export default function NotFound() {
  return (
    <main className="container-page grid min-h-[80dvh] place-items-center py-16">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <Link
          href="/"
          className="font-display text-2xl tracking-[-0.02em] text-ink underline-offset-4 hover:underline"
        >
          StudioSpace
        </Link>

        <svg
          viewBox="0 0 320 220"
          role="img"
          aria-label="An illustration of a camera on a tripod in an empty studio, lit by a spotlight"
          className="mt-8 w-full max-w-sm text-ink"
        >
          <path
            d="M34 24 L146 96 L122 132 L22 66 Z"
            fill="var(--color-accent-soft)"
            opacity="0.65"
          />
          <rect
            x="18"
            y="18"
            width="284"
            height="184"
            rx="16"
            fill="var(--color-paper)"
            stroke="var(--color-line-strong)"
            strokeWidth="2"
          />
          <path d="M18 58 H302" stroke="var(--color-line)" strokeWidth="2" />
          <circle cx="38" cy="38" r="5" fill="var(--color-accent)" />
          <circle cx="56" cy="38" r="5" fill="var(--color-line-strong)" />
          <circle cx="74" cy="38" r="5" fill="var(--color-line-strong)" />

          <circle
            cx="164"
            cy="112"
            r="48"
            fill="var(--color-accent-soft)"
            stroke="var(--color-accent)"
            strokeWidth="2"
          />
          <circle cx="164" cy="112" r="28" fill="var(--color-canvas)" stroke="var(--color-ink)" strokeWidth="3" />
          <circle cx="164" cy="112" r="11" fill="var(--color-accent)" />

          <rect
            x="138"
            y="146"
            width="52"
            height="22"
            rx="5"
            fill="var(--color-ink)"
            stroke="var(--color-ink)"
            strokeWidth="2"
          />
          <path
            d="M164 168 L138 204 M164 168 L190 204 M164 168 L164 206"
            stroke="var(--color-ink)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M145 190 L138 198 M183 190 L190 198"
            stroke="var(--color-line-strong)"
            strokeWidth="3"
            strokeLinecap="round"
          />

          <path
            d="M262 78 v14 M255 85 h14"
            stroke="var(--color-accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M86 146 v10 M81 151 h10"
            stroke="var(--color-line-strong)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        <p className="eyebrow mt-8 text-muted">404 · Empty stage</p>
        <h1 className="mt-4 text-balance font-display text-display leading-[0.95] tracking-[-0.03em] text-ink">
          This room isn&apos;t in the building.
        </h1>
        <p className="mt-4 max-w-md text-[0.9375rem] leading-relaxed text-muted">
          The page you followed may have moved, wrapped, or never made it past pre-production.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/">
              <ArrowLeft aria-hidden="true" />
              Return to Home
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/studios">
              Explore studios
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
