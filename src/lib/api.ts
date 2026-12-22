/**
 * Central API configuration for the StudioSpace client.
 *
 * The base URL is read from NEXT_PUBLIC_API_BASE_URL — no production URLs are
 * hardcoded, so each environment (local, staging, prod) is configured with env
 * vars only. When nothing is set we fall back to the same-origin "/api" path.
 *
 * Response handling follows the shared contract in `@/shared`
 * (`docs/API.md`): every endpoint returns `{ data, meta }` or
 * `{ error, meta }`, and {@link apiGet} unwraps the former / throws on the
 * latter.
 */

import {
  isApiFailure,
  isApiSuccess,
  type ApiErrorBody,
  type ApiResponse,
  type HealthPayload,
  type ResponseMeta,
} from "@/shared";

/** Shape returned by the Express `GET /api/health` endpoint. */
export type { HealthPayload as HealthStatus };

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

/**
 * Error thrown when an API call fails — carries the machine-readable code
 * and, for validation failures, the per-field details, so callers can render
 * them without re-parsing the response.
 */
export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: ApiErrorBody["code"] | "HTTP_ERROR";
  readonly details: ApiErrorBody["details"];

  constructor(
    message: string,
    options: { status: number; code?: ApiErrorBody["code"]; details?: ApiErrorBody["details"] },
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.status = options.status;
    this.code = options.code ?? "HTTP_ERROR";
    this.details = options.details;
  }
}

/**
 * Perform a request against the API, sending cookies (the HTTPOnly session
 * cookie) and unwrapping the standard envelope (`{ data, meta }` /
 * `{ error, meta }` — see `docs/API.md`).
 *
 * `credentials: "include"` is always set so cross-origin dev (client :3000 →
 * API :4000) and cross-site production deployments both forward the session
 * cookie. The client never reads or stores the cookie/token itself.
 *
 * Non-2xx responses throw {@link ApiRequestError} with the server's error
 * code, so route components only handle the success path.
 */
export interface ApiResult<T> {
  data: T;
  meta: ResponseMeta;
}

/**
 * Like {@link apiRequest} but keeps the envelope metadata (pagination,
 * request id) instead of discarding it.
 */
export async function apiRequestWithMeta<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResult<T>> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(apiUrl(path), {
    cache: "no-store",
    credentials: "include",
    ...init,
    headers,
  });

  let body: ApiResponse<T>;
  try {
    body = (await response.json()) as ApiResponse<T>;
  } catch {
    // A non-JSON body (proxy error page, Vercel auth wall, gateway timeout) is
    // not the API's envelope — surface it as a plain HTTP failure with a hint.
    const hint =
      response.status === 401 || response.status === 403
        ? " The API may be protected or the URL may be wrong."
        : "";
    throw new ApiRequestError(`Request failed with status ${response.status}.${hint}`, {
      status: response.status,
    });
  }

  if (isApiSuccess(body)) return { data: body.data, meta: body.meta };

  if (isApiFailure(body)) {
    throw new ApiRequestError(body.error.message, {
      status: response.status,
      code: body.error.code,
      details: body.error.details,
    });
  }

  // Neither shape: response is not from this API.
  throw new ApiRequestError(`Unexpected response from ${path}`, { status: response.status });
}

/** Perform a request and unwrap the `data` slot of the standard envelope. */
export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  return (await apiRequestWithMeta<T>(path, init)).data;
}

/** Perform a GET against the API and unwrap the standard envelope. */
export async function apiGet<T>(path: string, init?: RequestInit): Promise<T> {
  return apiRequest<T>(path, { ...init, method: "GET" });
}

/** Perform a JSON POST against the API and unwrap the standard envelope. */
export async function apiPost<T>(path: string, body?: unknown, init?: RequestInit): Promise<T> {
  return apiRequest<T>(path, {
    ...init,
    method: "POST",
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

/** Perform a JSON PATCH against the API and unwrap the standard envelope. */
export async function apiPatch<T>(path: string, body?: unknown, init?: RequestInit): Promise<T> {
  return apiRequest<T>(path, {
    ...init,
    method: "PATCH",
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

/** Perform a DELETE against the API and unwrap the standard envelope. */
export async function apiDelete<T>(path: string, init?: RequestInit): Promise<T> {
  return apiRequest<T>(path, { ...init, method: "DELETE" });
}

/** Fetch the API health status (no caching — used for live status only). */
export async function fetchHealth(signal?: AbortSignal): Promise<HealthPayload> {
  return apiGet<HealthPayload>("/health", { signal });
}
