"use client";

import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { useAuth } from "@/components/auth-provider";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { fieldErrorsFromIssues, describeAuthError, googleErrorMessage, type FieldErrors } from "@/lib/auth-errors";
import { fetchAuthProviders, googleSignInUrl } from "@/lib/auth-api";
import { loginSchema } from "@/shared";

function AuthLoading() {
  return (
    <div className="container-page py-10 sm:py-14 lg:py-20">
      <div
        className="mx-auto grid max-w-md gap-5 rounded-lg border border-line bg-paper p-8 shadow-card"
        role="status"
        aria-live="polite"
      >
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <span className="sr-only">Checking your session…</span>
      </div>
    </div>
  );
}

export function LoginForm({ redirect, initialError }: { redirect: string; initialError?: string }) {
  const { status, login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(googleErrorMessage(initialError));
  const [submitting, setSubmitting] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(null);
  const [providersError, setProvidersError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchAuthProviders(controller.signal)
      .then((providers) => {
        setGoogleEnabled(providers.google);
        setProvidersError(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setGoogleEnabled(false);
        setProvidersError(true);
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
    return <AuthLoading />;
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title={
        <>
          Sign in to <em className="italic">StudioSpace.</em>
        </>
      }
      description="Book studios, manage listings and keep your saved spaces in one place."
    >
      {formError ? (
        <p
          role="alert"
          className="mb-5 rounded-md border border-danger/25 bg-danger/[0.06] px-4 py-3 text-sm leading-relaxed text-danger"
        >
          {formError}
        </p>
      ) : null}

      <form className="flex flex-col gap-5" onSubmit={(event) => void handleSubmit(event)} noValidate>
        <div className="flex flex-col gap-2">
          <label htmlFor="login-email" className="text-sm font-semibold text-ink">
            Email
          </label>
          <Input
            id="login-email"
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
            <p className="text-xs text-danger" id="login-email-error">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="login-password" className="text-sm font-semibold text-ink">
            Password
          </label>
          <Input
            id="login-password"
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
            <p className="text-xs text-danger" id="login-password-error">
              {fieldErrors.password}
            </p>
          ) : null}
        </div>

        <Button className="mt-1 w-full" size="lg" type="submit" disabled={submitting}>
          {submitting ? (
            <>
              <LoaderCircle className="animate-spin" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-4" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />
        <span className="eyebrow text-muted">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      {providersError ? (
        <p role="alert" className="mb-3 text-xs leading-relaxed text-danger">
          Could not reach the sign-in service. Check your connection, then try again.
        </p>
      ) : null}

      <Button
        variant="google"
        size="lg"
        className="w-full"
        type="button"
        disabled={googleEnabled !== true || submitting}
        onClick={() => window.location.assign(googleSignInUrl(redirect))}
      >
        <span aria-hidden="true" className="font-display text-base leading-none">
          G
        </span>
        {googleEnabled === null
          ? "Checking Google sign-in…"
          : googleEnabled
            ? "Continue with Google"
            : providersError
              ? "Google sign-in unavailable"
              : "Google sign-in is not configured"}
      </Button>

      <p className="mt-7 text-sm text-muted">
        New to StudioSpace?{" "}
        <Link
          href={`/register?redirect=${encodeURIComponent(redirect)}`}
          className="font-semibold text-ink underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
