import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { bookingHref } from "@/lib/booking";

export const metadata: Metadata = {
  title: "Book a studio",
  description: "Open the booking form for a StudioSpace listing.",
};

/** Deep-link alias: the booking modal lives on the studio detail page. */
export default async function BookStudioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(bookingHref(id));
}
