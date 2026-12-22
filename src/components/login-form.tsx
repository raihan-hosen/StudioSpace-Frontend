"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { useAuth } from "@/components/auth-provider";
import { fieldErrorsFromIssues, describeAuthError, googleErrorMessage, type FieldErrors } from "@/lib/auth-errors";
import { fetchAuthProviders, googleSignInUrl } from "@/lib/auth-api";
import { loginSchema } from "@studiospace/shared";

export function LoginForm({ redirect, initialError }: { redirect: string; initialError?: string }) {
  const { status, login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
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

  // Already signed in (e.g. returning to /login with a live cookie): continue
  // to the preserved destination instead of asking for credentials again.
  useEffect(() => {
    if (status === "authenticated" && !submitting) {
      router.replace(redirect);
    }
  }, [status, submitting, redirect, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(fieldErrorsFromIssues(parsed.error.issues));
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      // The effect above redirects once the provider has settled as authenticated.
      await login(parsed.data);
    } catch (error: unknown) {
      const described = describeAuthError(error);
      setFormError(described.message);
      setFieldErrors(described.fields);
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
        <p className="auth-eyebrow">Welcome back</p>
        <h1 className="auth-title">Sign in to StudioSpace</h1>
        <p className="auth-muted">Book studios, manage listings and keep your saved spaces in one place.</p>

        {formError ? (
          <p className="auth-alert" role="alert">
            {formError}
          </p>
        ) : null}

        <form className="auth-form" onSubmit={(event) => void handleSubmit(event)} noValidate>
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
              aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
              placeholder="you@example.com"
            />
            {fieldErrors.email ? (
              <span className="field__error" id="login-email-error">
                {fieldErrors.email}
              </span>
            ) : null}
          </label>

          <label className="field">
            <span className="field__label">Password</span>
            <input
              className="field__input"
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
              placeholder="Your password"
            />
            {fieldErrors.password ? (
              <span className="field__error" id="login-password-error">
                {fieldErrors.password}
              </span>
            ) : null}
          </label>

          <button className="btn btn--primary" type="submit" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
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
              ? "Continue with Google"
              : "Google sign-in is not configured"}
        </button>

        <p className="auth-switch">
          New to StudioSpace?{" "}
          <Link href={`/register?redirect=${encodeURIComponent(redirect)}`}>Create an account</Link>
        </p>
      </div>
    </main>
  );
}
