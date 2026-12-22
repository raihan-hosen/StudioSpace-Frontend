"use client";

import { CheckCircle2, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ApiRequestError } from "@/lib/api";
import { createBookingRequest, fetchStudioAvailability } from "@/lib/studio-api";
import {
  STUDIO_OPERATING_HOURS,
  type Booking,
  type PublicStudioDetail,
  type StudioAvailability,
} from "@/shared";

interface BookingDialogProps {
  studio: PublicStudioDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function toMinutes(hhmm: string): number {
  const [hours, minutes] = hhmm.split(":").map(Number);
  return hours * 60 + minutes;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

function overlaps(start: string, end: string, windows: { startTime: string; endTime: string }[]): boolean {
  return windows.some((window) => start < window.endTime && end > window.startTime);
}

/**
 * Booking modal for one studio. The client previews availability and prices,
 * but the POST response is authoritative: identity, duration and totals are
 * recomputed by the server, and a 409 means the slot was taken in between.
 */
export function BookingDialog({ studio, open, onOpenChange }: BookingDialogProps) {
  const router = useRouter();
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [availability, setAvailability] = useState<StudioAvailability | null>(null);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<Booking | null>(null);

  useEffect(() => {
    if (!open || !date) return;
    const controller = new AbortController();
    fetchStudioAvailability(studio.id, date, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setAvailability(result);
          setAvailabilityError(null);
        }
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setAvailability(null);
        setAvailabilityError(
          caught instanceof Error ? caught.message : "Could not check availability.",
        );
      });
    return () => controller.abort();
  }, [open, date, studio.id]);

  const hours = availability?.operatingHours ?? STUDIO_OPERATING_HOURS;

  const breakdown = useMemo(() => {
    if (!startTime || !endTime) return null;
    const minutes = toMinutes(endTime) - toMinutes(startTime);
    if (minutes <= 0) return null;
    const totalHours = minutes / 60;
    const hourlySubtotal = roundMoney(totalHours * studio.hourlyRate);
    return {
      totalHours,
      hourlySubtotal,
      securityDeposit: studio.securityDeposit,
      totalAmount: roundMoney(hourlySubtotal + studio.securityDeposit),
    };
  }, [startTime, endTime, studio.hourlyRate, studio.securityDeposit]);

  const convenienceConflict =
    date && startTime && endTime && availability
      ? overlaps(startTime, endTime, availability.confirmed)
      : false;

  function handleOpenChange(next: boolean): void {
    if (!next) {
      setSuccess(null);
      setFormError(null);
      setFieldErrors({});
      setStartTime("");
      setEndTime("");
      setAvailability(null);
      setAvailabilityError(null);
      // Drop the deep-link flag so a refresh does not reopen the modal.
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (url.searchParams.get("book") === "1") {
          url.searchParams.delete("book");
          window.history.replaceState(null, "", url);
        }
      }
    }
    onOpenChange(next);
  }

  function handleDateChange(value: string): void {
    setDate(value);
    setAvailability(null);
    setAvailabilityError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const booking = await createBookingRequest({
        studioId: studio.id,
        bookingDate: date,
        startTime,
        endTime,
      });
      setSuccess(booking);
      toast.success("Booking request sent.");
    } catch (error: unknown) {
      if (error instanceof ApiRequestError) {
        if (error.status === 401) {
          // Preserve the studio + booking intent through login.
          router.push(
            `/login?redirect=${encodeURIComponent(`/studios/${studio.id}?book=1`)}`,
          );
          return;
        }
        setFormError(error.message);
        if (error.details) {
          const next: Record<string, string> = {};
          for (const detail of error.details) {
            if (detail.path && !next[detail.path]) next[detail.path] = detail.message;
          }
          setFieldErrors(next);
        }
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Book {studio.title}</DialogTitle>
          <DialogDescription>
            Choose a date and time window. Your request stays Pending until the host confirms.
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div role="status" className="flex flex-col gap-4">
            <div className="flex items-start gap-3 rounded-md border border-success/30 bg-success/[0.08] p-4">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
              <div>
                <p className="font-semibold text-ink">Booking request sent</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {success.studioTitle} · {success.bookingDate}, {success.startTime}–
                  {success.endTime} · {formatMoney(success.totalAmount)}
                </p>
                <p className="mt-1 text-xs text-muted">Status: {success.status}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/my-bookings">Go to My Bookings</Link>
              </Button>
              <Button type="button" variant="ghost" onClick={() => handleOpenChange(false)}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form className="flex flex-col gap-5" onSubmit={(event) => void handleSubmit(event)} noValidate>
            <div className="flex flex-col gap-2">
              <label htmlFor="booking-date" className="eyebrow text-muted">
                Date
              </label>
              <Input
                id="booking-date"
                type="date"
                min={todayIso()}
                value={date}
                onChange={(event) => handleDateChange(event.target.value)}
                aria-invalid={Boolean(fieldErrors.bookingDate)}
              />
              {fieldErrors.bookingDate ? (
                <p className="text-xs text-danger">{fieldErrors.bookingDate}</p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <label htmlFor="booking-start" className="eyebrow text-muted">
                  Start
                </label>
                <Input
                  id="booking-start"
                  type="time"
                  step={900}
                  min={hours.open}
                  max={hours.close}
                  value={startTime}
                  onChange={(event) => setStartTime(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.startTime)}
                />
                {fieldErrors.startTime ? (
                  <p className="text-xs text-danger">{fieldErrors.startTime}</p>
                ) : null}
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="booking-end" className="eyebrow text-muted">
                  End
                </label>
                <Input
                  id="booking-end"
                  type="time"
                  step={900}
                  min={hours.open}
                  max={hours.close}
                  value={endTime}
                  onChange={(event) => setEndTime(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.endTime)}
                />
                {fieldErrors.endTime ? (
                  <p className="text-xs text-danger">{fieldErrors.endTime}</p>
                ) : null}
              </div>
            </div>

            <p className="text-xs text-muted">
              Operating hours: {hours.open}–{hours.close}.
            </p>

            {date ? (
              <div className="rounded-md border border-line bg-canvas p-4 text-sm">
                {availabilityError ? (
                  <p className="text-muted">
                    Availability check unavailable ({availabilityError}). You can still submit.
                  </p>
                ) : availability === null ? (
                  <p className="text-muted">Checking availability…</p>
                ) : availability.confirmed.length === 0 ? (
                  <p className="text-muted">No confirmed bookings on this date yet.</p>
                ) : (
                  <div>
                    <p className="font-semibold text-ink">Already confirmed</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {availability.confirmed.map((window) => (
                        <li
                          key={`${window.startTime}-${window.endTime}`}
                          className="rounded-pill border border-line bg-paper px-3 py-1 text-xs text-ink-soft"
                        >
                          {window.startTime}–{window.endTime}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {convenienceConflict ? (
                  <p className="mt-3 text-xs font-semibold text-danger">
                    This window overlaps a confirmed booking. The server will reject it.
                  </p>
                ) : null}
              </div>
            ) : null}

            <dl className="flex flex-col gap-2 border-t border-line pt-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">
                  Duration{breakdown ? ` (${breakdown.totalHours} h)` : ""}
                </dt>
                <dd className="font-semibold text-ink">
                  {breakdown ? `${breakdown.totalHours} h` : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Hourly subtotal</dt>
                <dd className="font-semibold text-ink">
                  {breakdown ? formatMoney(breakdown.hourlySubtotal) : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Security deposit</dt>
                <dd className="font-semibold text-ink">{formatMoney(studio.securityDeposit)}</dd>
              </div>
              <div className="mt-1 flex items-center justify-between gap-4 border-t border-line pt-3">
                <dt className="font-semibold text-ink">Total</dt>
                <dd className="font-display text-2xl leading-none text-ink">
                  {breakdown ? formatMoney(breakdown.totalAmount) : "—"}
                </dd>
              </div>
            </dl>

            {formError ? (
              <p
                role="alert"
                className="rounded-md border border-danger/25 bg-danger/[0.06] px-4 py-3 text-sm leading-relaxed text-danger"
              >
                {formError}
              </p>
            ) : null}

            <Button type="submit" size="lg" disabled={submitting || !breakdown}>
              {submitting ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                  Sending request…
                </>
              ) : (
                "Request booking"
              )}
            </Button>
            <p className="text-center text-xs leading-relaxed text-muted">
              The server recalculates the duration and price. You won&apos;t be charged until the
              host confirms.
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
