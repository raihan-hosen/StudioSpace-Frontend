import type {
  Booking,
  CreateBookingInput,
  CreateReviewResult,
  CreateStudioInput,
  PaginationMeta,
  PublicReview,
  PublicStudio,
  PublicStudioDetail,
  Studio,
  ReviewEligibility,
  ReviewInput,
  StudioAvailability,
  StudioCategory,
  StudioSortOption,
  UpdateStudioInput,
  UploadImageInput,
} from "@/shared";

import { apiDelete, apiGet, apiPatch, apiPost, apiRequestWithMeta } from "./api";

/**
 * Public studio browse endpoints. All request configuration (base URL,
 * credentials, envelope handling) lives in `./api.ts`.
 */

/** Discovery filters exactly as they appear in the URL query string. */
export interface StudioFilters {
  q?: string;
  category?: StudioCategory | "";
  minRate?: string;
  maxRate?: string;
  minCapacity?: string;
  location?: string;
  sort?: StudioSortOption;
  page?: number;
  limit?: number;
}

export interface StudioListResult {
  studios: PublicStudio[];
  pagination: PaginationMeta;
}

/** Build the `GET /api/studios` query, dropping empty values. */
export function studioListQuery(filters: StudioFilters): URLSearchParams {
  const params = new URLSearchParams();
  const append = (key: string, value: string | number | undefined) => {
    if (value === undefined) return;
    const text = String(value).trim();
    if (text === "") return;
    params.set(key, text);
  };
  append("q", filters.q);
  append("category", filters.category);
  append("minRate", filters.minRate);
  append("maxRate", filters.maxRate);
  append("minCapacity", filters.minCapacity);
  append("location", filters.location);
  // Keep URLs clean: defaults are omitted, but any active sort/page is kept.
  if (filters.sort && filters.sort !== "newest") append("sort", filters.sort);
  if (filters.page && filters.page > 1) append("page", filters.page);
  append("limit", filters.limit);
  return params;
}

export async function fetchFeaturedStudios(signal?: AbortSignal): Promise<PublicStudio[]> {
  return apiGet<PublicStudio[]>("/studios/featured", signal ? { signal } : undefined);
}

/** One studio's public detail payload (safe host display info included). */
export async function fetchStudio(
  studioId: string,
  signal?: AbortSignal,
): Promise<PublicStudioDetail> {
  return apiGet<PublicStudioDetail>(
    `/studios/${encodeURIComponent(studioId)}`,
    signal ? { signal } : undefined,
  );
}

export interface StudioReviewsResult {
  reviews: PublicReview[];
  pagination: PaginationMeta;
}

/**
 * Convenience availability for one date: confirmed windows only. The POST
 * response is authoritative because a confirmation can happen in between.
 */
export async function fetchStudioAvailability(
  studioId: string,
  date: string,
  signal?: AbortSignal,
): Promise<StudioAvailability> {
  return apiGet<StudioAvailability>(
    `/studios/${encodeURIComponent(studioId)}/availability?date=${encodeURIComponent(date)}`,
    signal ? { signal } : undefined,
  );
}

/** Create a Pending booking; the server computes identity and every price field. */
export async function createBookingRequest(input: CreateBookingInput): Promise<Booking> {
  return apiPost<Booking>("/bookings", input);
}

/** Whether the signed-in user may review this studio (server is authoritative). */
export async function fetchReviewEligibility(
  studioId: string,
  signal?: AbortSignal,
): Promise<ReviewEligibility> {
  return apiGet<ReviewEligibility>(
    `/studios/${encodeURIComponent(studioId)}/review-eligibility`,
    signal ? { signal } : undefined,
  );
}

/** Create a review; requires a completed booking, enforced server-side. */
export async function createReviewRequest(
  studioId: string,
  input: ReviewInput,
): Promise<CreateReviewResult> {
  return apiPost<CreateReviewResult>(
    `/studios/${encodeURIComponent(studioId)}/reviews`,
    input,
  );
}

/** Create a studio listing; ownership is derived from the session server-side. */
export async function createStudioRequest(input: CreateStudioInput): Promise<Studio> {
  return apiPost<Studio>("/studios", input);
}

/** Upload a base64 image through our API (provider key stays on the server). */
export async function uploadStudioImage(input: UploadImageInput): Promise<{ url: string }> {
  return apiPost<{ url: string }>("/uploads/image", input);
}

/** Owner's listings, including inactive ones. */
export async function fetchMyStudios(signal?: AbortSignal): Promise<Studio[]> {
  return apiGet<Studio[]>("/studios/mine", signal ? { signal } : undefined);
}

/** Owner-only record used to prefill the edit form. */
export async function fetchManagedStudio(
  studioId: string,
  signal?: AbortSignal,
): Promise<Studio> {
  return apiGet<Studio>(
    `/studios/${encodeURIComponent(studioId)}/manage`,
    signal ? { signal } : undefined,
  );
}

export async function updateStudioRequest(
  studioId: string,
  input: UpdateStudioInput,
): Promise<Studio> {
  return apiPatch<Studio>(`/studios/${encodeURIComponent(studioId)}`, input);
}

export interface DeleteStudioResult {
  deleted: boolean;
  deactivated: boolean;
  activeBookings: number;
  message: string;
}

export async function deleteStudioRequest(studioId: string): Promise<DeleteStudioResult> {
  return apiDelete<DeleteStudioResult>(`/studios/${encodeURIComponent(studioId)}`);
}

/** Paginated public reviews for a studio. */
export async function fetchStudioReviews(
  studioId: string,
  options: { page?: number; limit?: number } = {},
  signal?: AbortSignal,
): Promise<StudioReviewsResult> {
  const params = new URLSearchParams();
  params.set("page", String(options.page ?? 1));
  params.set("limit", String(options.limit ?? 5));
  const result = await apiRequestWithMeta<PublicReview[]>(
    `/studios/${encodeURIComponent(studioId)}/reviews?${params.toString()}`,
    signal ? { signal } : undefined,
  );
  const pagination = result.meta.pagination;
  if (!pagination) {
    throw new Error("The reviews response did not include pagination metadata.");
  }
  return { reviews: result.data, pagination };
}

/** Server-filtered, paginated studio discovery. */
export async function fetchStudios(
  filters: StudioFilters,
  signal?: AbortSignal,
): Promise<StudioListResult> {
  const query = studioListQuery(filters).toString();
  const result = await apiRequestWithMeta<PublicStudio[]>(
    `/studios${query ? `?${query}` : ""}`,
    signal ? { signal } : undefined,
  );
  const pagination = result.meta.pagination;
  if (!pagination) {
    throw new Error("The studios response did not include pagination metadata.");
  }
  return { studios: result.data, pagination };
}
