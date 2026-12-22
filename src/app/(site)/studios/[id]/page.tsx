import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { StudioDetail } from "@/components/studio-detail";

export const metadata: Metadata = {
  title: "Studio details",
  description: "Photos, amenities, host information, reviews and booking details for a StudioSpace listing.",
};

function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default async function StudioDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  // A malformed ObjectId can never exist: answer with the designed 404 page
  // immediately instead of rendering a shell that fails after hydration.
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();

  return (
    <div className="container-page pt-8 sm:pt-10">
      <Link
        href="/studios"
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted underline-offset-4 hover:text-ink hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Explore
      </Link>
      <StudioDetail studioId={id} autoOpenBooking={firstParam(query.book) === "1"} />
    </div>
  );
}
