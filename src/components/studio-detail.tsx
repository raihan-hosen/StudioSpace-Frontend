"use client";

import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  RotateCw,
  SearchX,
  Star,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { useAuth } from "@/components/auth-provider";
import { BookingDialog } from "@/components/booking-dialog";
import { SaveStudioButton } from "@/components/save-studio-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/user-avatar";
import { ApiRequestError, imageUrl } from "@/lib/api";
import {
  createReviewRequest,
  fetchReviewEligibility,
  fetchStudio,
  fetchStudioReviews,
} from "@/lib/studio-api";
import {
  STUDIO_CATEGORY_LABELS,
  type PublicReview,
  type PublicStudioDetail,
  type ReviewEligibility,
} from "@/shared";

type LoadState = "loading" | "ready" | "not-found" | "error";

/** Local `/images/...` assets stay relative; other stored paths use the image host. */
function resolveImage(src: string): string {
  if (/^https?:\/\//i.test(src) || src.startsWith("/images/")) return src;
  return imageUrl(src);
}

function formatRate(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={
            index < Math.round(rating)
              ? "inline size-3.5 fill-current text-accent"
              : "inline size-3.5 text-line-strong"
          }
        />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Gallery                                                             */
/* ------------------------------------------------------------------ */

function Gallery({ title, images }: { title: string; images: string[] }) {
  const [index, setIndex] = useState(0);
  const count = images.length;
  const active = images[index];

  function step(direction: -1 | 1): void {
    setIndex((current) => (current + direction + count) % count);
  }

  return (
    <figure>
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-canvas-deep">
        {active ? (
          // eslint-disable-next-line @next/next/no-img-element -- listings may point at any configured CDN host
          <img
            src={resolveImage(active)}
            alt={`${title} — photo ${index + 1} of ${count}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-sm text-muted">No photos yet</div>
        )}

        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 inline-grid size-10 -translate-y-1/2 place-items-center rounded-full bg-night/55 text-cream backdrop-blur transition-colors hover:bg-night/75 focus-visible:outline-offset-4"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 inline-grid size-10 -translate-y-1/2 place-items-center rounded-full bg-night/55 text-cream backdrop-blur transition-colors hover:bg-night/75 focus-visible:outline-offset-4"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            <p aria-live="polite" className="sr-only">
              Photo {index + 1} of {count}
            </p>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1" aria-label="Studio photos">
          {images.map((src, photoIndex) => (
            <button
              key={`${src}-${photoIndex}`}
              type="button"
              onClick={() => setIndex(photoIndex)}
              aria-label={`Show photo ${photoIndex + 1}`}
              aria-current={photoIndex === index ? "true" : undefined}
              className={
                photoIndex === index
                  ? "relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-md ring-2 ring-ink ring-offset-2 ring-offset-paper"
                  : "relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-md opacity-70 transition-opacity hover:opacity-100"
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- listings may point at any configured CDN host */}
              <img
                src={resolveImage(src)}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Booking summary                                                     */
/* ------------------------------------------------------------------ */

function BookingSummary({
  studio,
  onBook,
}: {
  studio: PublicStudioDetail;
  onBook: () => void;
}) {
  return (
    <div className="rounded-lg border border-line bg-paper p-6 shadow-card">
      <p className="flex items-baseline gap-2">
        <span className="font-display text-4xl leading-none tracking-[-0.03em] text-ink">
          {formatRate(studio.hourlyRate)}
        </span>
        <span className="text-sm text-muted">/ hour</span>
      </p>
      <dl className="mt-5 flex flex-col gap-3 border-t border-line pt-5 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Security deposit</dt>
          <dd className="font-semibold text-ink">{formatRate(studio.securityDeposit)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-muted">Capacity</dt>
          <dd className="font-semibold text-ink">Up to {studio.maxCapacity}</dd>
        </div>
      </dl>
      <Button type="button" size="lg" className="mt-6 w-full" onClick={onBook}>
        Book Workspace Now
      </Button>
      <p className="mt-3 text-center text-xs leading-relaxed text-muted">
        You won&apos;t be charged until the host confirms your request.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reviews                                                             */
/* ------------------------------------------------------------------ */

function StudioReviews({
  studioId,
  onAggregateChange,
}: {
  studioId: string;
  onAggregateChange?: (aggregate: { rating: number; totalReviews: number }) => void;
}) {
  const router = useRouter();
  const { status } = useAuth();
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [hasNext, setHasNext] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(null);
  const [eligibilityError, setEligibilityError] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchStudioReviews(studioId, { page, limit: 5 }, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setReviews((previous) =>
          page > 1 ? [...previous, ...result.reviews] : result.reviews,
        );
        setTotal(result.pagination.total);
        setHasNext(result.pagination.hasNext);
        setError(null);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setError(caught instanceof Error ? caught.message : "Could not load reviews.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [studioId, page, retryKey]);

  useEffect(() => {
    if (status !== "authenticated") return;
    const controller = new AbortController();
    fetchReviewEligibility(studioId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setEligibility(result);
          setEligibilityError(null);
        }
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setEligibilityError(
          caught instanceof Error ? caught.message : "Could not check review eligibility.",
        );
      });
    return () => controller.abort();
  }, [studioId, status]);

  function loadMore(): void {
    setLoading(true);
    setPage((current) => current + 1);
  }

  function retry(): void {
    setLoading(true);
    setError(null);
    setReviews([]);
    setTotal(null);
    setHasNext(false);
    setPage(1);
    setRetryKey((key) => key + 1);
  }

  async function submitReview(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setReviewError(null);
    setReviewNotice(null);
    try {
      const result = await createReviewRequest(studioId, {
        rating,
        ...(comment.trim() ? { comment: comment.trim() } : {}),
      });
      setReviews((previous) => [result.review, ...previous]);
      setTotal((current) => (current ?? 0) + 1);
      setEligibility({
        eligible: false,
        reason: "already-reviewed",
        message: "You already reviewed this studio.",
        hasReview: true,
      });
      setReviewNotice("Your review was published.");
      setComment("");
      onAggregateChange?.(result.studio);
    } catch (caught: unknown) {
      if (caught instanceof ApiRequestError) {
        if (caught.status === 401) {
          router.push(`/login?redirect=${encodeURIComponent(`/studios/${studioId}`)}`);
          return;
        }
        setReviewError(caught.message);
      } else {
        setReviewError("Could not publish your review. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="reviews-heading" className="mt-12 border-t border-line pt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="reviews-heading" className="font-display text-3xl leading-none tracking-[-0.02em] text-ink">
          Reviews
        </h2>
        {total !== null ? (
          <p className="text-sm text-muted">
            {total} {total === 1 ? "review" : "reviews"}
          </p>
        ) : null}
      </div>

      {/* Review eligibility + form */}
      <div className="mt-6 rounded-lg border border-line bg-paper p-5 shadow-card">
        {status === "loading" ? (
          <p className="text-sm text-muted">Checking your review eligibility…</p>
        ) : status !== "authenticated" ? (
          <p className="text-sm text-muted">
            <Link
              href={`/login?redirect=${encodeURIComponent(`/studios/${studioId}`)}`}
              className="font-semibold text-ink underline-offset-4 hover:underline"
            >
              Sign in
            </Link>{" "}
            to leave a review. Reviews are open to guests with a completed booking.
          </p>
        ) : eligibilityError ? (
          <p className="text-sm text-muted">{eligibilityError}</p>
        ) : eligibility === null ? (
          <p className="text-sm text-muted">Checking your review eligibility…</p>
        ) : !eligibility.eligible ? (
          <p className="text-sm text-muted">{eligibility.message}</p>
        ) : (
          <form onSubmit={(event) => void submitReview(event)} className="flex flex-col gap-4">
            <div>
              <p className="text-sm font-semibold text-ink">Share your experience</p>
              <p className="mt-1 text-xs text-muted">{eligibility.message}</p>
            </div>
            <fieldset>
              <legend className="eyebrow text-muted">Rating</legend>
              <div className="mt-2 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} star${value === 1 ? "" : "s"}`}
                    aria-pressed={rating === value}
                    onClick={() => setRating(value)}
                    className="rounded p-0.5 focus-visible:outline-offset-2"
                  >
                    <Star
                      className={
                        value <= rating
                          ? "size-6 fill-current text-accent"
                          : "size-6 text-line-strong"
                      }
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-col gap-2">
              <label htmlFor="review-comment" className="eyebrow text-muted">
                Comment (optional)
              </label>
              <textarea
                id="review-comment"
                rows={3}
                maxLength={2000}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="What was the light, the room, the crew experience like?"
                className="w-full rounded-md border border-line-strong/70 bg-paper px-3.5 py-3 text-sm text-ink transition-colors placeholder:text-muted/65 hover:border-line-strong focus-visible:border-ink"
              />
            </div>
            {reviewError ? (
              <p role="alert" className="rounded-md border border-danger/25 bg-danger/[0.06] px-4 py-3 text-sm text-danger">
                {reviewError}
              </p>
            ) : null}
            {reviewNotice ? (
              <p role="status" className="rounded-md border border-success/30 bg-success/[0.08] px-4 py-3 text-sm text-ink">
                {reviewNotice}
              </p>
            ) : null}
            <Button type="submit" disabled={submitting} className="self-start">
              {submitting ? "Publishing…" : "Publish review"}
            </Button>
          </form>
        )}
      </div>

      {error ? (
        <div role="alert" className="mt-6 flex flex-col items-start gap-4 rounded-lg border border-danger/25 bg-danger/[0.06] p-5">
          <p className="text-sm text-muted">{error}</p>
          <Button type="button" variant="outline" size="sm" onClick={retry}>
            <RotateCw aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : loading && reviews.length === 0 ? (
        <div className="mt-6 flex flex-col gap-4" aria-hidden="true">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-line-strong px-6 py-10 text-center">
          <p className="font-display text-2xl text-ink">No reviews yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Be the first to book this space and share how the shoot went.
          </p>
        </div>
      ) : (
        <>
          <ul className="mt-6 flex flex-col">
            {reviews.map((review) => (
              <li key={review.id} className="border-b border-line py-6 first:pt-0">
                <div className="flex flex-wrap items-center gap-3">
                  <UserAvatar name={review.guestName} />
                  <div>
                    <p className="text-sm font-semibold text-ink">{review.guestName}</p>
                    <p className="text-xs text-muted">
                      {new Date(review.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <Stars rating={review.rating} className="ml-auto" />
                  <span className="sr-only">{review.rating} out of 5</span>
                </div>
                {review.comment ? (
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">
                    {review.comment}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
          {hasNext ? (
            <div className="mt-6 flex justify-center">
              <Button type="button" variant="outline" onClick={loadMore} disabled={loading}>
                {loading ? "Loading…" : "Load more reviews"}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* States                                                              */
/* ------------------------------------------------------------------ */

function DetailSkeleton() {
  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]" aria-hidden="true">
      <div className="flex flex-col gap-4">
        <Skeleton className="aspect-[16/10] w-full rounded-lg" />
        <Skeleton className="mt-4 h-10 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <Skeleton className="h-72 w-full rounded-lg" />
    </div>
  );
}

function NotFoundState() {
  return (
    <div className="mx-auto mt-12 flex max-w-lg flex-col items-center rounded-lg border border-dashed border-line-strong px-6 py-16 text-center">
      <span
        aria-hidden="true"
        className="inline-grid size-14 place-items-center rounded-full border border-line bg-paper text-muted"
      >
        <SearchX className="size-6" />
      </span>
      <h1 className="mt-5 font-display text-4xl leading-none tracking-[-0.02em] text-ink">
        This studio isn&apos;t here.
      </h1>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
        The listing may have been removed, or the link is not quite right.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/studios">Explore studios</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

export function StudioDetail({
  studioId,
  autoOpenBooking = false,
}: {
  studioId: string;
  autoOpenBooking?: boolean;
}) {
  const { status } = useAuth();
  const router = useRouter();
  const [studio, setStudio] = useState<PublicStudioDetail | null>(null);
  const [state, setState] = useState<LoadState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(autoOpenBooking);

  useEffect(() => {
    const controller = new AbortController();
    fetchStudio(studioId, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setStudio(result);
        setState("ready");
        setError(null);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        if (caught instanceof ApiRequestError && caught.status === 404) {
          setState("not-found");
          return;
        }
        setError(caught instanceof Error ? caught.message : "Could not load this studio.");
        setState("error");
      });
    return () => controller.abort();
  }, [studioId, retryKey]);

  const retry = useCallback(() => {
    setState("loading");
    setError(null);
    setRetryKey((key) => key + 1);
  }, []);

  if (state === "loading") return <DetailSkeleton />;
  if (state === "not-found") return <NotFoundState />;
  if (state === "error" || !studio) {
    return (
      <div
        role="alert"
        className="mx-auto mt-12 flex max-w-lg flex-col items-start gap-4 rounded-lg border border-danger/25 bg-danger/[0.06] p-6"
      >
        <div>
          <p className="font-semibold text-ink">This studio could not load</p>
          <p className="mt-1 text-sm text-muted">{error ?? "Something went wrong."}</p>
        </div>
        <Button type="button" variant="outline" onClick={retry}>
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  }

  const images = Array.from(
    new Set([studio.imageUrl, ...studio.gallery].filter((value): value is string => Boolean(value))),
  );

  function startBooking(id: string): void {
    if (status !== "authenticated") {
      // Preserve the studio and the booking intent through the login flow.
      router.push(`/login?redirect=${encodeURIComponent(`/studios/${id}?book=1`)}`);
      return;
    }
    setBookingOpen(true);
  }

  return (
    <>
      <div className="mt-6 grid gap-10 pb-28 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:pb-0">
        <div>
          <Gallery title={studio.title} images={images} />

          <header className="mt-8">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="outline">{STUDIO_CATEGORY_LABELS[studio.category]}</Badge>
              {studio.totalReviews > 0 ? (
                <span className="flex items-center gap-2 text-sm text-ink-soft">
                  <Stars rating={studio.rating} />
                  <span className="font-semibold">{studio.rating.toFixed(1)}</span>
                  <span className="text-muted">({studio.totalReviews})</span>
                </span>
              ) : (
                <span className="text-sm text-muted">New listing · no reviews yet</span>
              )}
              <SaveStudioButton studioId={studio.id} className="ml-auto" />
            </div>

            <h1 className="mt-4 text-balance font-display text-title leading-[0.95] tracking-[-0.03em] text-ink sm:text-display">
              {studio.title}
            </h1>

            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              <span>
                {studio.location.address}, {studio.location.city}, {studio.location.country}
                {studio.location.postalCode ? ` ${studio.location.postalCode}` : ""}
              </span>
            </p>
          </header>

          <section aria-labelledby="overview-heading" className="mt-10 border-t border-line pt-8">
            <h2 id="overview-heading" className="font-display text-3xl leading-none tracking-[-0.02em] text-ink">
              About this space
            </h2>
            <p className="mt-4 whitespace-pre-line text-[0.9375rem] leading-relaxed text-ink-soft">
              {studio.overview}
            </p>
          </section>

          <section aria-labelledby="amenities-heading" className="mt-10 border-t border-line pt-8">
            <h2 id="amenities-heading" className="font-display text-3xl leading-none tracking-[-0.02em] text-ink">
              Amenities
            </h2>
            {studio.amenities.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {studio.amenities.map((amenity) => (
                  <li
                    key={amenity}
                    className="rounded-pill border border-line bg-paper px-3.5 py-1.5 text-sm text-ink-soft"
                  >
                    {amenity}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">The host has not listed amenities yet.</p>
            )}
            <p className="mt-4 flex items-center gap-2 text-sm text-muted">
              <Users className="size-4" aria-hidden="true" />
              Fits up to {studio.maxCapacity} visitors
            </p>
          </section>

          <section aria-labelledby="host-heading" className="mt-10 border-t border-line pt-8">
            <h2 id="host-heading" className="eyebrow text-muted">
              Hosted by
            </h2>
            <div className="mt-4 flex items-center gap-4">
              <UserAvatar name={studio.host.name} src={studio.host.avatarUrl} className="size-12 text-base" />
              <div>
                <p className="font-display text-2xl leading-none tracking-[-0.02em] text-ink">
                  {studio.host.name}
                </p>
                <p className="mt-1.5 text-sm text-muted">Studio host</p>
              </div>
            </div>
          </section>

          <StudioReviews
            studioId={studio.id}
            onAggregateChange={(aggregate) =>
              setStudio((previous) => (previous ? { ...previous, ...aggregate } : previous))
            }
          />
        </div>

        <aside className="hidden lg:sticky lg:top-24 lg:block" aria-label="Booking summary">
          <BookingSummary studio={studio} onBook={() => startBooking(studio.id)} />
        </aside>
      </div>

      {/* Mobile booking CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <p className="font-display text-2xl leading-none text-ink">
              {formatRate(studio.hourlyRate)}
              <span className="ml-1 font-sans text-xs font-medium text-muted">/hr</span>
            </p>
            <p className="mt-1 text-xs text-muted">
              {formatRate(studio.securityDeposit)} deposit
            </p>
          </div>
          <Button type="button" size="lg" onClick={() => startBooking(studio.id)}>
            Book Workspace
          </Button>
        </div>
      </div>

      <BookingDialog
        studio={studio}
        open={bookingOpen && status === "authenticated"}
        onOpenChange={setBookingOpen}
      />
    </>
  );
}
