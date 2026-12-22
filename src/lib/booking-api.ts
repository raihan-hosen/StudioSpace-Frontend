import type { Booking, BookingStatus, PaginationMeta } from "@/shared";

import { apiPatch, apiRequestWithMeta } from "./api";

export interface BookingListFilters {
  status?: BookingStatus;
  page?: number;
  limit?: number;
}

export interface BookingListResult {
  bookings: Booking[];
  pagination: PaginationMeta;
}

function queryString(filters: BookingListFilters): string {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  const query = params.toString();
  return query ? `?${query}` : "";
}

async function listBookings(
  path: string,
  filters: BookingListFilters,
  signal?: AbortSignal,
): Promise<BookingListResult> {
  const result = await apiRequestWithMeta<Booking[]>(`${path}${queryString(filters)}`, {
    ...(signal ? { signal } : {}),
  });
  const pagination = result.meta.pagination;
  if (!pagination) throw new Error("The bookings response did not include pagination metadata.");
  return { bookings: result.data, pagination };
}

/** Bookings made by the signed-in guest. */
export function fetchMyBookings(
  filters: BookingListFilters = {},
  signal?: AbortSignal,
): Promise<BookingListResult> {
  return listBookings("/bookings/my", filters, signal);
}

/** Bookings received on studios owned by the signed-in host. */
export function fetchHostBookings(
  filters: BookingListFilters = {},
  signal?: AbortSignal,
): Promise<BookingListResult> {
  return listBookings("/host/bookings", filters, signal);
}

export function cancelBooking(bookingId: string): Promise<Booking> {
  return apiPatch<Booking>(`/bookings/${encodeURIComponent(bookingId)}/cancel`);
}

export function confirmBooking(bookingId: string): Promise<Booking> {
  return apiPatch<Booking>(`/bookings/${encodeURIComponent(bookingId)}/confirm`);
}

export function rejectBooking(bookingId: string): Promise<Booking> {
  return apiPatch<Booking>(`/bookings/${encodeURIComponent(bookingId)}/reject`);
}
