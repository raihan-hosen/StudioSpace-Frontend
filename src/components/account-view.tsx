"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/components/auth-provider";

/** Rendered only inside <RequireAuth>, so `user` is guaranteed non-null here. */
export function AccountView() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  async function handleLogout(): Promise<void> {
    setPending(true);
    setError(null);
    try {
      await logout();
      router.replace("/login");
    } catch {
      setError("Could not sign you out. Please try again.");
      setPending(false);
    }
  }

  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link className="brand" href="/">
            studiospace
          </Link>
          <nav className="nav" aria-label="Primary">
            <Link href="/">Browse studios</Link>
            <Link href="/account">My account</Link>
          </nav>
        </div>
      </header>

      <main className="auth-shell">
        <section className="auth-card auth-card--wide">
          <p className="auth-eyebrow">Private area</p>
          <h1 className="auth-title">Welcome, {user.name}</h1>
          <p className="auth-muted">
            This page is only rendered for signed-in members. Reloading it keeps you here because the
            session is restored from the server before anything is shown.
          </p>

          <div className="account-profile">
            {user.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- user-provided remote URL; no Next image host allowlist needed
              <img className="account-avatar" src={user.avatarUrl} alt="" width={64} height={64} />
            ) : (
              <span className="account-avatar account-avatar--initials" aria-hidden="true">
                {initials || "SS"}
              </span>
            )}
            <dl className="account-details">
              <div>
                <dt>Name</dt>
                <dd>{user.name}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>Member since</dt>
                <dd>{new Date(user.createdAt).toLocaleDateString()}</dd>
              </div>
            </dl>
          </div>

          {error ? (
            <p className="auth-alert" role="alert">
              {error}
            </p>
          ) : null}

          <div className="account-actions">
            <Link className="btn btn--ghost" href="/">
              Browse studios
            </Link>
            <button className="btn btn--primary" type="button" disabled={pending} onClick={() => void handleLogout()}>
              {pending ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </section>
      </main>
    </>
  );
}
