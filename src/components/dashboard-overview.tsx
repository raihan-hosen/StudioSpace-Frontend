"use client";

import {
  ArrowUpRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Inbox,
  PlusCircle,
  RotateCw,
  Search,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { SectionHeading } from "@/components/section-heading";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiRequestError } from "@/lib/api";
import { fetchDashboardSummary } from "@/lib/dashboard-api";
import type { DashboardActivity, DashboardSummary } from "@/shared";

const quickActions: { label: string; href: string; icon: LucideIcon; description: string }[] = [
  {
    label: "Add New Studio",
    href: "/studios/new",
    icon: PlusCircle,
    description: "Start a listing for a space you own.",
  },
  {
    label: "Explore Studios",
    href: "/studios",
    icon: Search,
    description: "Browse photo, film, audio and workshop spaces.",
  },
  {
    label: "My Listings",
    href: "/dashboard/studios",
    icon: Building2,
    description: "Manage the studios you have published.",
  },
  {
    label: "My Bookings",
    href: "/dashboard/bookings",
    icon: CalendarCheck,
    description: "Track requests, confirmations and past sessions.",
  },
];

const activityIcons: Record<DashboardActivity["kind"], LucideIcon> = {
  "booking-requested": CalendarCheck,
  "booking-received": Inbox,
  "studio-listed": Building2,
};

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  href,
}: {
  label: string;
  value: number;
  detail: string;
  icon: LucideIcon;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-lg border border-line bg-paper p-5 shadow-card transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-lift"
    >
      <span className="flex items-center justify-between gap-3">
        <span className="eyebrow text-muted">{label}</span>
        <Icon className="size-4 text-muted" aria-hidden="true" />
      </span>
      <span className="mt-4 font-display text-5xl leading-none tracking-[-0.03em] text-ink">
        {value}
      </span>
      <span className="mt-2 text-xs leading-relaxed text-muted">{detail}</span>
    </Link>
  );
}

function ActivityRow({ item }: { item: DashboardActivity }) {
  const Icon = activityIcons[item.kind];
  return (
    <li className="border-b border-line last:border-b-0">
      <Link href={item.href} className="group flex gap-4 py-4">
        <span
          aria-hidden="true"
          className="mt-0.5 inline-grid size-9 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors group-hover:border-ink group-hover:text-ink"
        >
          <Icon className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-sm font-semibold text-ink">{item.title}</span>
            {item.status ? (
              <span className="rounded-pill border border-line px-2 py-0.5 text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-muted">
                {item.status}
              </span>
            ) : null}
          </span>
          <span className="mt-1 block truncate text-xs text-muted">{item.description}</span>
        </span>
        <time
          dateTime={item.createdAt}
          className="shrink-0 text-[0.6875rem] text-muted"
        >
          {new Date(item.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </time>
      </Link>
    </li>
  );
}

function OverviewSkeleton() {
  return (
    <div className="mt-8 flex flex-col gap-6" aria-hidden="true">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-40 w-full rounded-lg" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-80 rounded-lg lg:col-span-7" />
        <Skeleton className="h-80 rounded-lg lg:col-span-5" />
      </div>
    </div>
  );
}

/** Signed-in dashboard overview backed by `GET /api/dashboard/summary`. */
export function DashboardOverview() {
  const { user, refresh } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchDashboardSummary(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setSummary(data);
        setError(null);
      })
      .catch(async (caught: unknown) => {
        if (controller.signal.aborted) return;
        if (caught instanceof ApiRequestError && caught.status === 401) {
          // Session expired: re-check once so RequireAuth can redirect cleanly.
          await refresh();
          return;
        }
        setError(caught instanceof Error ? caught.message : "Could not load your dashboard.");
      });
    return () => controller.abort();
  }, [refresh, retryKey]);

  const retry = useCallback(() => {
    setSummary(null);
    setError(null);
    setRetryKey((key) => key + 1);
  }, []);

  if (!user) return null;

  const firstName = user.name.split(/\s+/)[0] || user.name;
  const profile = summary?.user ?? user;
  const memberSince = new Date(profile.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  });

  return (
    <div>
      <SectionHeading
        as="h1"
        eyebrow="Dashboard"
        title={
          <>
            Good to see you, <em className="italic">{firstName}.</em>
          </>
        }
        description="Your listings, bookings and studio activity at a glance."
      />

      {error ? (
        <div
          role="alert"
          className="mt-8 flex flex-col items-start gap-4 rounded-lg border border-danger/25 bg-danger/[0.06] p-6"
        >
          <div>
            <p className="font-semibold text-ink">Dashboard could not load</p>
            <p className="mt-1 text-sm text-muted">{error}</p>
          </div>
          <Button type="button" variant="outline" onClick={retry}>
            <RotateCw aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : summary === null ? (
        <OverviewSkeleton />
      ) : (
        <>
          <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Overview counts">
            <StatCard
              label="Studio listings"
              value={summary.studios.total}
              detail="Spaces you own"
              icon={Building2}
              href="/dashboard/studios"
            />
            <StatCard
              label="Upcoming bookings"
              value={summary.bookings.asGuest.upcoming + summary.bookings.asHost.upcoming}
              detail="Pending or confirmed from today"
              icon={CalendarCheck}
              href="/dashboard/bookings"
            />
            <StatCard
              label="Pending requests"
              value={summary.bookings.asGuest.pending + summary.bookings.asHost.pending}
              detail="Waiting on a host or you"
              icon={Inbox}
              href="/dashboard/bookings"
            />
            <StatCard
              label="Confirmed sessions"
              value={summary.bookings.asGuest.confirmed + summary.bookings.asHost.confirmed}
              detail="Locked in on both sides"
              icon={CheckCircle2}
              href="/dashboard/bookings"
            />
          </section>

          {summary.isHost ? (
            <section
              aria-labelledby="host-activity-heading"
              className="mt-6 overflow-hidden rounded-lg border border-line bg-night text-cream shadow-card"
            >
              <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="eyebrow text-night-muted">Host activity</p>
                  <h2
                    id="host-activity-heading"
                    className="mt-2 font-display text-2xl leading-none tracking-[-0.02em]"
                  >
                    Bookings received for your studios
                  </h2>
                </div>
                <dl className="grid grid-cols-3 gap-6 text-center sm:text-right">
                  <div>
                    <dt className="text-[0.625rem] uppercase tracking-[0.12em] text-night-muted">Total</dt>
                    <dd className="mt-1 font-display text-3xl leading-none">{summary.bookings.asHost.total}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.625rem] uppercase tracking-[0.12em] text-night-muted">Pending</dt>
                    <dd className="mt-1 font-display text-3xl leading-none">{summary.bookings.asHost.pending}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.625rem] uppercase tracking-[0.12em] text-night-muted">Upcoming</dt>
                    <dd className="mt-1 font-display text-3xl leading-none">{summary.bookings.asHost.upcoming}</dd>
                  </div>
                </dl>
              </div>
              <p className="border-t border-night-line px-6 py-3 text-xs text-night-muted">
                You have sent {summary.bookings.asGuest.total} booking
                {summary.bookings.asGuest.total === 1 ? "" : "s"} as a guest.
              </p>
            </section>
          ) : null}

          <section className="mt-10" aria-labelledby="quick-actions-heading">
            <h2 id="quick-actions-heading" className="eyebrow text-muted">
              Quick actions
            </h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {quickActions.map((action) => (
                <li key={action.href}>
                  <Link
                    href={action.href}
                    className="group flex h-full flex-col rounded-lg border border-line bg-paper p-5 shadow-card transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift"
                  >
                    <span className="flex items-start justify-between">
                      <span
                        aria-hidden="true"
                        className="inline-grid size-10 place-items-center rounded-full border border-line text-ink transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-cream"
                      >
                        <action.icon className="size-4" />
                      </span>
                      <ArrowUpRight className="size-4 text-muted" aria-hidden="true" />
                    </span>
                    <span className="mt-5 font-display text-xl leading-none tracking-[-0.02em] text-ink">
                      {action.label}
                    </span>
                    <span className="mt-2 text-[0.8125rem] leading-relaxed text-muted">
                      {action.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <section
              aria-labelledby="activity-heading"
              className="rounded-lg border border-line bg-paper p-6 shadow-card lg:col-span-7"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h2
                  id="activity-heading"
                  className="font-display text-2xl leading-none tracking-[-0.02em] text-ink"
                >
                  Recent activity
                </h2>
                <Link
                  href="/dashboard/bookings"
                  className="text-xs font-semibold text-ink underline-offset-4 hover:underline"
                >
                  View bookings
                </Link>
              </div>
              {summary.recentActivity.length > 0 ? (
                <ul className="mt-3">
                  {summary.recentActivity.map((item) => (
                    <ActivityRow key={item.id} item={item} />
                  ))}
                </ul>
              ) : (
                <div className="mt-6 flex flex-col items-center rounded-md border border-dashed border-line px-5 py-10 text-center">
                  <Inbox className="size-6 text-muted" aria-hidden="true" />
                  <p className="mt-3 font-display text-xl text-ink">Nothing here yet</p>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
                    Booking requests and new listings will show up here as you use StudioSpace.
                  </p>
                  <Button asChild size="sm" className="mt-5">
                    <Link href="/studios">Explore studios</Link>
                  </Button>
                </div>
              )}
            </section>

            <section
              aria-labelledby="profile-heading"
              className="flex flex-col rounded-lg border border-line bg-paper p-6 shadow-card lg:col-span-5"
            >
              <h2 id="profile-heading" className="eyebrow text-muted">
                Your profile
              </h2>
              <div className="mt-5 flex items-center gap-4">
                <UserAvatar
                  name={profile.name}
                  src={profile.avatarUrl}
                  className="size-14 bg-accent-soft text-xl"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-2xl leading-none tracking-[-0.02em] text-ink">
                    {profile.name}
                  </p>
                  <p className="mt-1.5 truncate text-sm text-muted">{profile.email}</p>
                </div>
              </div>
              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
                <div>
                  <dt className="eyebrow text-muted">Member since</dt>
                  <dd className="mt-2 text-ink-soft">{memberSince}</dd>
                </div>
                <div>
                  <dt className="eyebrow text-muted">Role</dt>
                  <dd className="mt-2 text-ink-soft">{summary.isHost ? "Guest & host" : "Guest"}</dd>
                </div>
              </dl>
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                <Button asChild variant="outline" size="sm">
                  <Link href="/account">Account details</Link>
                </Button>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/studios/new">
                    <PlusCircle aria-hidden="true" />
                    Add a studio
                  </Link>
                </Button>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
