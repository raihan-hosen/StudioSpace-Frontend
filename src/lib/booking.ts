/**
 * Prompt 9 integration point.
 *
 * The booking flow has not been built yet. When it lands, keep this function as
 * the single place the detail page links into it (or replace it with the real
 * route/handler).
 */
export function bookingHref(studioId: string): string {
  return `/studios/${encodeURIComponent(studioId)}/book`;
}
