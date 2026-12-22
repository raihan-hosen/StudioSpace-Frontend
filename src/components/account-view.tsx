"use client";

import { ArrowUpRight, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { accountMenu } from "@/lib/account-menu";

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

  const memberSince = new Date(user.createdAt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="container-page py-12 lg:py-20">
      <p className="eyebrow flex items-center gap-3 text-muted">
        <span aria-hidden="true" className="h-px w-6 bg-current opacity-60" />
        My account
      </p>
      <h1 className="mt-5 font-display text-title font-normal text-ink sm:text-display">
        Welcome, <em className="italic">{user.name}.</em>
      </h1>
      <p className="mt-4 max-w-xl text-lead text-muted">
        Your StudioSpace profile. This page is only rendered for signed-in members — reloading keeps
        you here because the session is restored from the server before anything is shown.
      </p>

      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        {/* Profile */}
        <section
          aria-labelledby="profile-heading"
          className="rounded-lg border border-line bg-paper p-6 shadow-card sm:p-8 lg:col-span-7"
        >
          <h2 id="profile-heading" className="eyebrow text-muted">
            Profile
          </h2>
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
            <UserAvatar
              name={user.name}
              src={user.avatarUrl}
              className="size-20 border border-line bg-accent-soft text-3xl sm:size-24 sm:text-4xl"
            />
            <dl className="grid flex-1 gap-x-8 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="eyebrow text-muted">Name</dt>
                <dd className="mt-2 break-words text-base font-semibold text-ink">{user.name}</dd>
              </div>
              <div>
                <dt className="eyebrow text-muted">Email</dt>
                <dd className="mt-2 break-all text-base text-ink-soft">{user.email}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="eyebrow text-muted">Member since</dt>
                <dd className="mt-2 text-base text-ink-soft">{memberSince}</dd>
              </div>
            </dl>
          </div>

          {error ? (
            <p
              role="alert"
              className="mt-6 rounded-md border border-danger/25 bg-danger/[0.06] px-4 py-3 text-sm text-danger"
            >
              {error}
            </p>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-6">
            <Button asChild>
              <Link href="/studios">
                Explore studios
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
            <Button variant="outline" type="button" disabled={pending} onClick={() => void handleLogout()}>
              <LogOut aria-hidden="true" />
              {pending ? "Signing out…" : "Sign out"}
            </Button>
          </div>
        </section>

        {/* Quick links */}
        <nav
          aria-labelledby="account-links-heading"
          className="rounded-lg border border-line bg-paper p-6 shadow-card sm:p-8 lg:col-span-5"
        >
          <h2 id="account-links-heading" className="eyebrow text-muted">
            Your workspace
          </h2>
          <ul className="mt-4 flex flex-col">
            {[
              { label: "Account overview", href: "/account", icon: UserRound },
              ...accountMenu,
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group flex items-center justify-between gap-4 border-b border-line py-4 last:border-b-0"
                >
                  <span className="flex items-center gap-3 text-[0.9375rem] font-medium text-ink">
                    <item.icon className="size-4 text-muted" aria-hidden="true" />
                    {item.label}
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
