import { ApiRequestError } from "./api";

export type FieldErrors = Record<string, string>;

/** Convert Zod issues (from the shared auth schemas) into `{ field: message }`. */
export function fieldErrorsFromIssues(
  issues: ReadonlyArray<{ path: ReadonlyArray<PropertyKey>; message: string }>,
): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join(".") || "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

/** Convert a failed API call into a human message plus per-field errors. */
export function describeAuthError(error: unknown): { message: string; fields: FieldErrors } {
  if (error instanceof ApiRequestError) {
    const fields: FieldErrors = {};
    for (const detail of error.details ?? []) {
      const key = detail.path || "form";
      if (!fields[key]) fields[key] = detail.message;
    }
    return { message: error.message, fields };
  }
  return { message: "Something went wrong. Please try again.", fields: {} };
}

/** Friendly copy for `?error=` codes from the Google OAuth callback. */
export function googleErrorMessage(code: string | undefined): string | null {
  if (!code) return null;
  const normalized = code.toLowerCase();
  if (normalized === "access_denied") {
    return "Google sign-in was cancelled. You can try again or use your email and password.";
  }
  if (normalized === "google_not_configured") {
    return "Google sign-in is not configured on this server yet.";
  }
  if (normalized === "google_unavailable") {
    return "Google sign-in is temporarily unavailable (the database is offline). Please try again shortly.";
  }
  if (
    normalized === "state_mismatch" ||
    normalized === "invalid_state" ||
    normalized === "state_not_found" ||
    normalized === "please_restart_the_process"
  ) {
    return "Your Google sign-in session expired or was invalid. Please start again.";
  }
  if (normalized === "redirect_uri_mismatch") {
    return "Google rejected this app's redirect URL. Make sure the Google OAuth client lists this server's /api/auth/callback/google URL.";
  }
  if (normalized === "invalid_client" || normalized === "unauthorized_client") {
    return "Google sign-in is misconfigured (invalid client). Check the Google client ID and secret on the server.";
  }
  if (normalized === "no_code" || normalized === "provider_not_found") {
    return "Google did not complete the sign-in. Please try again.";
  }
  if (normalized === "account_already_linked" || normalized === "unable_to_link_account") {
    return "That Google account could not be linked to a StudioSpace account.";
  }
  return "Google sign-in failed. Please try again.";
}
