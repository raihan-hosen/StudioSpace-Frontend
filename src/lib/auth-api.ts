import type { LoginInput, RegisterInput, User } from "@studiospace/shared";

import { ApiRequestError, apiGet, apiPost, apiUrl } from "./api";

/**
 * Client-side auth API. Every call sends credentials so the HTTPOnly session
 * cookie issued by the Express API is attached; no token is ever read from or
 * written to localStorage/sessionStorage.
 */

export interface UserPayload {
  user: User;
}

export interface AuthProviders {
  emailPassword: boolean;
  google: boolean;
}

/** Fetch the currently authenticated user, or `null` when not signed in. */
export async function fetchMe(signal?: AbortSignal): Promise<User | null> {
  try {
    const data = await apiGet<UserPayload>("/auth/me", signal ? { signal } : undefined);
    return data.user;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401) return null;
    throw error;
  }
}

export async function loginRequest(input: LoginInput): Promise<User> {
  const data = await apiPost<UserPayload>("/auth/login", input);
  return data.user;
}

export async function registerRequest(input: RegisterInput): Promise<User> {
  const data = await apiPost<UserPayload>("/auth/register", input);
  return data.user;
}

export async function logoutRequest(): Promise<void> {
  await apiPost<{ success: boolean }>("/auth/logout");
}

export async function fetchAuthProviders(signal?: AbortSignal): Promise<AuthProviders> {
  return apiGet<AuthProviders>("/auth/providers", signal ? { signal } : undefined);
}

/**
 * Top-level navigation URL that starts Google OAuth. The API sets the OAuth
 * state cookie and 302-redirects to Google; Better Auth's callback then
 * redirects back to `redirect` on success or `/login?error=…` on failure.
 */
export function googleSignInUrl(redirect: string): string {
  return apiUrl(`/auth/google?redirect=${encodeURIComponent(redirect)}`);
}
