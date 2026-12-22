"use client";

import { CalendarDays, Clock, RotateCw, Ticket } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiRequestError } from "@/lib/api";
import {
  cancelBooking,
  confirmBooking,
  fetchHostBookings,
  fetchMyBookings,
  rejectBooking,
  type BookingListResult,
} from "@/lib/booking-api";
import { BOOKING_STATUSES, type Booking, type BookingStatus } from "@/shared";

type View = "guest" | "host";
type Action = "cancel" | "confirm" | "reject";

const ACTION_COPY: Record<Action, { title: string; description: string; submit: string }> = {
  cancel: {
    title: "Cancel this booking?",
    description: "The request will be withdrawn and the host will no longer see it as pending.",
    submit: "Cancel booking",
  },
  confirm: {
    title: "Confirm this booking?",
    description:
      "The slot is re-checked for overlaps before confirmation. If another confirmed booking covers it, you will get a conflict error.",
    submit: "Confirm booking",
  },
  reject: {
    title: "Reject this booking?",
    description: "The request is marked Cancelled and the guest will see that it was declined.",
    submit: "Reject booking",
  },
};

const STATUS_STYLES: Record<BookingStatus, string> = {
  Pending: "border-accent/30 bg-accent-soft text-accent-strong",
  Confirmed: "border-success/30 bg-success/10 text-success",
  Completed: "border-line bg-canvas text-muted",
  Cancelled: "border-danger/25 bg-danger/[0.06] text-danger",
};

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={`inline-flex rounded-pill border px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}

function BookingCard({
  booking,
  view,
  onAction,
}: {
  booking: Booking;
  view: View;
  onAction: (booking: Booking, action: Action) => void;
}) {
  return (
    <li className="rounded-lg border border-line bg-paper p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-display text-2xl leading-none tracking-[-0.02em] text-ink">
            {booking.studioTitle}
          </h3>
          <p className="mt-1.5 text-sm text-muted">
            {view === "guest" ? "Your reservation" : `Requested by ${booking.guestName}`}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <dl className="mt-5 grid gap-3 border-t border-line pt-4 text-sm sm:grid-cols-3">
        <div className="flex items-start gap-2">
          <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
          <div>
            <dt className="eyebrow text-muted">Date</dt>
            <dd className="mt-1 text-ink-soft">{formatDate(booking.bookingDate)}</dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Clock className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
          <div>
            <dt className="eyebrow text-muted">Time</dt>
            <dd className="mt-1 text-ink-soft">
              {booking.startTime}–{booking.endTime} · {booking.totalHours} h
            </dd>
          </div>
        </div>
        <div>
          <dt className="eyebrow text-muted">Total</dt>
          <dd className="mt-1 font-semibold text-ink">{formatMoney(booking.totalAmount)}</dd>
          <dd className="mt-0.5 text-xs text-muted">
            {formatMoney(booking.hourlyRate)}/hr + {formatMoney(booking.securityDeposit)} deposit
          </dd>
        </div>
      </dl>

      {booking.status === "Pending" ? (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
          {view === "guest" ? (
            <Button type="button" variant="outline" size="sm" onClick={() => onAction(booking, "cancel")}>
              Cancel Booking
            </Button>
          ) : (
            <>
              <Button type="button" size="sm" onClick={() => onAction(booking, "confirm")}>
                Confirm
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => onAction(booking, "reject")}>
                Reject
              </Button>
            </>
          )}
        </div>
      ) : null}
    </li>
  );
}

export function MyBookings() {
  const router = useRouter();
  const [view, setView] = useState<View>("guest");
  const [status, setStatus] = useState<BookingStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<BookingListResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [target, setTarget] = useState<{ booking: Booking; action: Action } | null>(null);
  const [actionPending, setActionPending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const filters = { ...(status !== "all" ? { status } : {}), page, limit: 20 };
    const load = view === "guest" ? fetchMyBookings : fetchHostBookings;
    load(filters, controller.signal)
      .then((next) => {
        if (controller.signal.aborted) return;
        setResult((previous) =>
          page > 1 && previous
            ? { ...next, bookings: [...previous.bookings, ...next.bookings] }
            : next,
        );
        setError(null);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        if (caught instanceof ApiRequestError && caught.status === 401) {
          router.push(`/login?redirect=${encodeURIComponent("/my-bookings")}`);
          return;
        }
        setError(caught instanceof Error ? caught.message : "Could not load bookings.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [view, status, page, retryKey, router]);

  function resetTo(nextView: View, nextStatus: BookingStatus | "all"): void {
    setView(nextView);
    setStatus(nextStatus);
    setPage(1);
    setResult(null);
    setLoading(true);
    setError(null);
  }

  const retry = useCallback(() => {
    setResult(null);
    setError(null);
    setLoading(true);
    setRetryKey((key) => key + 1);
  }, []);

  async function runAction(): Promise<void> {
    if (!target || actionPending) return;
    setActionPending(true);
    setActionError(null);
    try {
      const updated =
        target.action === "cancel"
          ? await cancelBooking(target.booking.id)
          : target.action === "confirm"
            ? await confirmBooking(target.booking.id)
            : await rejectBooking(target.booking.id);
      setResult((previous) =>
        previous
          ? {
              ...previous,
              bookings: previous.bookings.map((booking) =>
                booking.id === updated.id ? updated : booking,
              ),
            }
          : previous,
      );
      setNotice(
        target.action === "cancel"
          ? "Booking cancelled."
          : target.action === "confirm"
            ? "Booking confirmed."
            : "Booking rejected.",
      );
      setTarget(null);
    } catch (caught: unknown) {
      if (caught instanceof ApiRequestError) {
        if (caught.status === 401) {
          router.push(`/login?redirect=${encodeURIComponent("/my-bookings")}`);
          return;
        }
        setActionError(caught.message);
      } else {
        setActionError("Something went wrong. Please try again.");
      }
    } finally {
      setActionPending(false);
    }
  }

  const empty = result !== null && result.bookings.length === 0;
  const emptyTitle =
    view === "guest"
      ? status === "all"
        ? "No bookings yet."
        : `No ${status.toLowerCase()} bookings.`
      : status === "all"
        ? "No requests received yet."
        : `No ${status.toLowerCase()} requests received.`;

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex gap-1 rounded-md border border-line bg-paper p-1" role="tablist" aria-label="Booking view">
          {(["guest", "host"] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={view === option}
              onClick={() => resetTo(option, status)}
              className={
                view === option
                  ? "rounded px-3.5 py-1.5 text-sm font-semibold bg-ink text-cream"
                  : "rounded px-3.5 py-1.5 text-sm font-medium text-muted hover:text-ink"
              }
            >
              {option === "guest" ? "My bookings" : "Received"}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-52">
          <Select
            value={status}
            onValueChange={(value) =>
              resetTo(view, value === "all" ? "all" : (value as BookingStatus))
            }
          >
            <SelectTrigger aria-label="Filter by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {BOOKING_STATUSES.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {notice ? (
        <p role="status" className="mt-4 rounded-md border border-success/30 bg-success/[0.08] px-4 py-3 text-sm text-ink">
          {notice}
        </p>
      ) : null}

      {error ? (
        <div role="alert" className="mt-6 flex flex-col items-start gap-4 rounded-lg border border-danger/25 bg-danger/[0.06] p-6">
          <div>
            <p className="font-semibold text-ink">Bookings could not load</p>
            <p className="mt-1 text-sm text-muted">{error}</p>
          </div>
          <Button type="button" variant="outline" onClick={retry}>
            <RotateCw aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : loading && !result ? (
        <div className="mt-6 flex flex-col gap-4" aria-hidden="true">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-44 w-full rounded-lg" />
          ))}
        </div>
      ) : empty ? (
        <div className="mt-6">
          <EmptyState
            icon={Ticket}
            title={emptyTitle}
            description={
              view === "guest"
                ? "Book a studio and its request will show up here with its status and call time."
                : "When someone requests one of your studios it will appear here for you to confirm or reject."
            }
            action={
              view === "guest" ? (
                <Button asChild>
                  <Link href="/studios">Explore studios</Link>
                </Button>
              ) : (
                <Button asChild variant="outline">
                  <Link href="/my-listings">Manage listings</Link>
                </Button>
              )
            }
          />
        </div>
      ) : (
        <>
          <p className="mt-5 text-sm text-muted">
            Showing <span className="font-semibold text-ink">{result?.bookings.length ?? 0}</span> of{" "}
            {result?.pagination.total ?? 0}
          </p>
          <ul className="mt-4 flex flex-col gap-4">
            {result?.bookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} view={view} onAction={(booking, action) => {
                setActionError(null);
                setTarget({ booking, action });
              }} />
            ))}
          </ul>
          {result?.pagination.hasNext ? (
            <div className="mt-6 flex justify-center">
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => {
                  setLoading(true);
                  setPage((current) => current + 1);
                }}
              >
                {loading ? "Loading…" : "Load more"}
              </Button>
            </div>
          ) : null}
        </>
      )}

      <Dialog
        open={target !== null}
        onOpenChange={(open) => {
          if (!open && !actionPending) setTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {target ? ACTION_COPY[target.action].title : ""}
              {target ? ` “${target.booking.studioTitle}”` : ""}
            </DialogTitle>
            <DialogDescription>
              {target ? ACTION_COPY[target.action].description : ""}
            </DialogDescription>
          </DialogHeader>
          {target ? (
            <p className="rounded-md border border-line bg-canvas px-4 py-3 text-sm text-ink-soft">
              {formatDate(target.booking.bookingDate)} · {target.booking.startTime}–
              {target.booking.endTime} · {formatMoney(target.booking.totalAmount)}
            </p>
          ) : null}
          {actionError ? (
            <p role="alert" className="rounded-md border border-danger/25 bg-danger/[0.06] px-4 py-3 text-sm text-danger">
              {actionError}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="ghost" disabled={actionPending} onClick={() => setTarget(null)}>
              Close
            </Button>
            <Button type="button" disabled={actionPending} onClick={() => void runAction()}>
              {actionPending ? "Working…" : target ? ACTION_COPY[target.action].submit : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
