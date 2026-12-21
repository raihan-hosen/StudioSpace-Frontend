/**
 * Central API configuration for the StudioSpace client.
 *
 * The base URL is read from NEXT_PUBLIC_API_BASE_URL — no production URLs are
 * hardcoded, so each environment (local, staging, prod) is configured with env
 * vars only. When nothing is set we fall back to the same-origin "/api" path.
 */

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

/** Resolve the API base URL from an env value, falling back to same-origin "/api". */
export function resolveApiBaseUrl(raw: string | undefined): string {
  const value = raw?.trim();
  return value && value.length > 0 ? trimTrailingSlash(value) : "/api";
}

/** Resolved API base URL (no trailing slash), e.g. "http://localhost:4000/api". */
export const API_BASE_URL: string = resolveApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL,
);

/** Public image/CDN base URL; empty string when not configured. */
export const IMAGE_HOST_BASE_URL: string = trimTrailingSlash(
  process.env.NEXT_PUBLIC_IMAGE_HOST_BASE_URL?.trim() ?? "",
);

/** Build a fully-qualified URL for an API path ("/health" -> "<base>/health"). */
export function apiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

/** Resolve a stored image path against the public image host (absolute URLs pass through). */
export function imageUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${IMAGE_HOST_BASE_URL}${normalized}`;
}

/** Shape returned by the Express `GET /api/health` endpoint. */
export interface HealthStatus {
  status: string;
  service: string;
  timestamp: string;
  uptimeSeconds: number;
  db: string;
}

/** Fetch the API health status (no caching — used for live status only). */
export async function fetchHealth(signal?: AbortSignal): Promise<HealthStatus> {
  const response = await fetch(apiUrl("/health"), { cache: "no-store", signal });
  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }
  return (await response.json()) as HealthStatus;
}
