"use client";

import { ArrowUpRight, CalendarCheck, Building2, PlusCircle, Search } from "lucide-react";
import Link from "next/link";

import { useAuth } from "@/components/auth-provider";
import { EmptyState } from "@/components/empty-state";
import { SectionHeading } from "@/components/section-heading";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { accountMenu } from "@/lib/account-menu";

const quickActions = [
  {
    label: "Explore studios",
    href: "/studios",
    icon: Search,
    description: "Browse the curated collection by discipline, city and rate.",
  },
  ...accountMenu.map((item) => ({
    label: item.label,
    href: item.href,
    icon: item.icon,
    description:
      item.href === "/studios/new"
        ? "Tell us about your space and start a listing."
        : item.href === "/dashboard/studios"
          ? "See and manage the spaces you have listed."
          : item.href === "/dashboard/bookings"
            ? "Track requests, confirmations and past sessions."
            : "Your studio activity at a glance.",
  })),
];

/** Signed-in landing area. Only rendered inside <RequireAuth>. */
export function DashboardOverview() {
  const { user } = useAuth();
  if (!user) return null;

  const firstName = user.name.split(/\s+/)[0] || user.name;
  const memberSince = new Date(user.createdAt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
  });

  return (
    <div className="container-page py-12 lg:py-20">
      <SectionHeading
        as="h1"
        eyebrow="Dashboard"
        title={
          <>
            Good to see you, <em className="italic">{firstName}.</em>
          </>
        }
        description="Everything you need to book a room, list a space and keep track of both — in one quiet place."
      />

      {/* Quick actions */}
      <section className="mt-12" aria-label="Quick actions">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {quickActions.map((action) => (
            <li key={action.href}>
              <Link
                href={action.href}
                className="group flex h-full flex-col rounded-lg border border-line bg-paper p-5 shadow-card transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift"
              >
                <div className="flex items-start justify-between">
                  <span
                    aria-hidden="true"
                    className="inline-grid size-10 place-items-center rounded-full border border-line text-ink transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-cream"
                  >
                    <action.icon className="size-4" />
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                  />
                </div>
                <h2 className="mt-6 font-display text-2xl leading-none tracking-[-0.02em] text-ink">
                  {action.label}
                </h2>
                <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted">{action.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Bookings + profile */}
      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <section aria-labelledby="upcoming-heading" className="lg:col-span-7">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 id="upcoming-heading" className="font-display text-3xl leading-none tracking-[-0.02em] text-ink">
              Upcoming bookings
            </h2>
            <Link
              href="/dashboard/bookings"
              className="text-sm font-semibold text-ink underline-offset-4 hover:underline"
            >
              View all
            </Link>
          </div>
          <EmptyState
            icon={CalendarCheck}
            title="No sessions on the calendar — yet."
            description="When you request a studio, it will appear here with its status, call time and load-in notes."
            action={
              <Button asChild>
                <Link href="/studios">
                  Find a studio
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
            }
          />
        </section>

        <section
          aria-labelledby="profile-card-heading"
          className="flex flex-col rounded-lg border border-line bg-paper p-6 shadow-card sm:p-8 lg:col-span-5"
        >
          <h2 id="profile-card-heading" className="eyebrow text-muted">
            Your profile
          </h2>
          <div className="mt-6 flex items-center gap-4">
            <UserAvatar
              name={user.name}
              src={user.avatarUrl}
              className="size-14 bg-accent-soft text-xl"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-2xl leading-none tracking-[-0.02em] text-ink">
                {user.name}
              </p>
              <p className="mt-1.5 truncate text-sm text-muted">{user.email}</p>
            </div>
          </div>
          <dl className="mt-7 grid grid-cols-2 gap-4 border-t border-line pt-6 text-sm">
            <div>
              <dt className="eyebrow text-muted">Member since</dt>
              <dd className="mt-2 text-ink-soft">{memberSince}</dd>
            </div>
            <div>
              <dt className="eyebrow text-muted">Listings</dt>
              <dd className="mt-2 flex items-center gap-1.5 text-ink-soft">
                <Building2 className="size-3.5 text-muted" aria-hidden="true" />
                None yet
              </dd>
            </div>
          </dl>
          <div className="mt-auto flex flex-wrap gap-3 pt-8">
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
    </div>
  );
}
