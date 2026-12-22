"use client";

import Link from "next/link";

import { useAuth } from "@/components/auth-provider";

/** Primary navigation with auth-aware links (never renders user data while loading). */
export function SiteNav() {
  const { status, user, logout } = useAuth();

  return (
    <nav className="nav" aria-label="Primary">
      <Link href="/#studios">Studios</Link>
      <Link href="/#studios">How it works</Link>
      {status === "loading" ? (
        <span className="nav__status" aria-live="polite">
          …
        </span>
      ) : status === "authenticated" && user ? (
        <>
          <Link href="/account" className="nav__account">
            {user.name}
          </Link>
          <button
            className="nav__button"
            type="button"
            onClick={() => {
              void logout().catch(() => undefined);
            }}
          >
            Sign out
          </button>
        </>
      ) : (
        <>
          <Link href="/login">Sign in</Link>
          <Link href="/register" className="nav__cta">
            Get started
          </Link>
        </>
      )}
    </nav>
  );
}
