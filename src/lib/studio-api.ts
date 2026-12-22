import type {
  PaginationMeta,
  PublicReview,
  PublicStudio,
  PublicStudioDetail,
  StudioCategory,
  StudioSortOption,
} from "@/shared";

import { apiGet, apiRequestWithMeta } from "./api";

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
