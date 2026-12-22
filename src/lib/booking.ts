/**
 * Booking entry point.
 *
 * The booking modal lives on the studio detail page; this helper builds the
 * deep link that opens it (`?book=1`), preserving the studio context.
 */
export function bookingHref(studioId: string): string {
  return `/studios/${encodeURIComponent(studioId)}?book=1`;
}
