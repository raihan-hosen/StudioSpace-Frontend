import { ArrowLeft, CalendarClock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Book a studio",
  description: "Booking flow placeholder for a StudioSpace listing.",
};

/**
 * Placeholder for the booking flow (prompt 9). The detail page's CTA links here
 * through `lib/booking.ts`, so the real flow only needs to replace this page.
 */
export default async function BookStudioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="container-page py-16 lg:py-24">
      <div className="mx-auto max-w-xl rounded-lg border border-line bg-paper p-8 text-center shadow-card sm:p-10">
        <span
          aria-hidden="true"
          className="mx-auto inline-grid size-14 place-items-center rounded-full border border-line bg-canvas text-muted"
        >
          <CalendarClock className="size-6" />
        </span>
        <h1 className="mt-6 font-display text-4xl leading-none tracking-[-0.02em] text-ink">
          Booking is the next step.
        </h1>
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">
          This is the integration point for the booking flow. Studio{" "}
          <span className="font-mono text-xs text-ink-soft">{id}</span> is ready to be booked once
          the flow is connected.
        </p>
        <Button asChild variant="outline" className="mt-7">
          <Link href={`/studios/${encodeURIComponent(id)}`}>
            <ArrowLeft aria-hidden="true" />
            Back to studio
          </Link>
        </Button>
      </div>
    </div>
  );
}
