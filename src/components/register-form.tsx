"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { useAuth } from "@/components/auth-provider";
import { ApiRequestError } from "@/lib/api";
import { fetchAuthProviders, googleSignInUrl } from "@/lib/auth-api";
import { describeAuthError, fieldErrorsFromIssues, googleErrorMessage, type FieldErrors } from "@/lib/auth-errors";
import { registerSchema } from "@studiospace/shared";

export function RegisterForm({ redirect, initialError }: { redirect: string; initialError?: string }) {
  const { status, register } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(googleErrorMessage(initialError));
  const [submitting, setSubmitting] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchAuthProviders(controller.signal)
      .then((providers) => setGoogleEnabled(providers.google))
      .catch(() => {
        if (!controller.signal.aborted) setGoogleEnabled(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (status === "authenticated" && !submitting) {
      router.replace(redirect);
    }
  }, [status, submitting, redirect, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const parsed = registerSchema.safeParse({ name, email, photoUrl, password });
    if (!parsed.success) {
      setFieldErrors(fieldErrorsFromIssues(parsed.error.issues));
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      // The effect above redirects once the provider has settled as authenticated.
      await register(parsed.data);
    } catch (error: unknown) {
      const described = describeAuthError(error);
      setFormError(described.message);
      setFieldErrors(
        error instanceof ApiRequestError && error.status === 409
          ? { ...described.fields, email: described.message }
          : described.fields,
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "loading") {
    return (
      <main className="auth-shell">
        <div className="auth-card" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <p className="auth-muted">Checking your session…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <p className="auth-eyebrow">Join StudioSpace</p>
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-muted">Set up your profile to book spaces and list your own studio.</p>

        {formError ? (
          <p className="auth-alert" role="alert">
            {formError}
          </p>
        ) : null}

        <form className="auth-form" onSubmit={(event) => void handleSubmit(event)} noValidate>
          <label className="field">
            <span className="field__label">Name</span>
            <input
              className="field__input"
              type="text"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "register-name-error" : undefined}
              placeholder="Ada Lovelace"
            />
            {fieldErrors.name ? (
              <span className="field__error" id="register-name-error">
                {fieldErrors.name}
              </span>
            ) : null}
          </label>

          <label className="field">
            <span className="field__label">Email</span>
            <input
              className="field__input"
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "register-email-error" : undefined}
              placeholder="you@example.com"
            />
            {fieldErrors.email ? (
              <span className="field__error" id="register-email-error">
                {fieldErrors.email}
              </span>
            ) : null}
          </label>

          <label className="field">
            <span className="field__label">
              Photo URL <span className="field__optional">(optional)</span>
            </span>
            <input
              className="field__input"
              type="url"
              name="photoUrl"
              autoComplete="photo"
              value={photoUrl}
              onChange={(event) => setPhotoUrl(event.target.value)}
              aria-invalid={Boolean(fieldErrors.photoUrl)}
              aria-describedby={fieldErrors.photoUrl ? "register-photo-error" : undefined}
              placeholder="https://example.com/avatar.jpg"
            />
            {fieldErrors.photoUrl ? (
              <span className="field__error" id="register-photo-error">
                {fieldErrors.photoUrl}
              </span>
            ) : null}
          </label>

          <label className="field">
            <span className="field__label">Password</span>
            <input
              className="field__input"
              type="password"
              name="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "register-password-error" : "register-password-hint"}
              placeholder="At least 6 characters"
            />
            {fieldErrors.password ? (
              <span className="field__error" id="register-password-error">
                {fieldErrors.password}
              </span>
            ) : (
              <span className="field__hint" id="register-password-hint">
                At least 6 characters, including one uppercase and one lowercase letter.
              </span>
            )}
          </label>

          <button className="btn btn--primary" type="submit" disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <button
          className="btn btn--google"
          type="button"
          disabled={googleEnabled !== true || submitting}
          onClick={() => window.location.assign(googleSignInUrl(redirect))}
        >
          <span aria-hidden="true" className="google-mark">
            G
          </span>
          {googleEnabled === null
            ? "Checking Google sign-in…"
            : googleEnabled
              ? "Sign up with Google"
              : "Google sign-in is not configured"}
        </button>

        <p className="auth-switch">
          Already have an account?{" "}
          <Link href={`/login?redirect=${encodeURIComponent(redirect)}`}>Sign in</Link>
        </p>
      </div>
    </main>
  );
}
