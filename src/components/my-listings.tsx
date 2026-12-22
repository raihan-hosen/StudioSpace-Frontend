"use client";

import { Building2, Pencil, RotateCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiRequestError } from "@/lib/api";
import { deleteStudioRequest, fetchMyStudios } from "@/lib/studio-api";
import { STUDIO_CATEGORY_LABELS, type Studio } from "@/shared";

function formatRate(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <Badge variant={active ? "outline" : "glass"}>
      {active ? "Active" : "Inactive"}
    </Badge>
  );
}

function ListingImage({ studio, className }: { studio: Studio; className?: string }) {
  if (!studio.imageUrl) {
    return (
      <span className={`grid place-items-center bg-canvas text-muted ${className ?? ""}`}>
        <Building2 className="size-5" aria-hidden="true" />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- listings may point at any configured CDN host
    <img src={studio.imageUrl} alt="" className={`object-cover ${className ?? ""}`} loading="lazy" />
  );
}

function ListingsSkeleton() {
  return (
    <div className="mt-8 flex flex-col gap-3" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <Skeleton key={index} className="h-24 w-full rounded-lg" />
      ))}
    </div>
  );
}

export function MyListings() {
  const router = useRouter();
  const [listings, setListings] = useState<Studio[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [target, setTarget] = useState<Studio | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchMyStudios(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setListings(result);
        setError(null);
      })
      .catch(async (caught: unknown) => {
        if (controller.signal.aborted) return;
        if (caught instanceof ApiRequestError && caught.status === 401) {
          router.push(`/login?redirect=${encodeURIComponent("/my-listings")}`);
          return;
        }
        setError(caught instanceof Error ? caught.message : "Could not load your listings.");
      });
    return () => controller.abort();
  }, [router, retryKey]);

  const retry = useCallback(() => {
    setListings(null);
    setError(null);
    setRetryKey((key) => key + 1);
  }, []);

  async function confirmDelete(): Promise<void> {
    if (!target || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const result = await deleteStudioRequest(target.id);
      setListings((previous) =>
        previous
          ? result.deleted
            ? previous.filter((studio) => studio.id !== target.id)
            : previous.map((studio) =>
                studio.id === target.id ? { ...studio, isActive: false } : studio,
              )
          : previous,
      );
      setNotice(result.message);
      setTarget(null);
    } catch (caught: unknown) {
      if (caught instanceof ApiRequestError) {
        if (caught.status === 401) {
          router.push(`/login?redirect=${encodeURIComponent("/my-listings")}`);
          return;
        }
        setDeleteError(caught.message);
      } else {
        setDeleteError("Could not delete this listing. Please try again.");
      }
    } finally {
      setDeleting(false);
    }
  }

  if (error) {
    return (
      <div role="alert" className="mt-8 flex flex-col items-start gap-4 rounded-lg border border-danger/25 bg-danger/[0.06] p-6">
        <div>
          <p className="font-semibold text-ink">Your listings could not load</p>
          <p className="mt-1 text-sm text-muted">{error}</p>
        </div>
        <Button type="button" variant="outline" onClick={retry}>
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  }

  if (listings === null) return <ListingsSkeleton />;

  if (listings.length === 0) {
    return (
      <div className="mt-8">
        <EmptyState
          icon={Building2}
          title="No spaces listed yet."
          description="When you list a studio it will appear here so you can update its rate, images and availability at any time."
          action={
            <Button asChild>
              <Link href="/add-studio">Add New Studio</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mt-8">
      {notice ? (
        <p role="status" className="mb-4 rounded-md border border-success/30 bg-success/[0.08] px-4 py-3 text-sm text-ink">
          {notice}
        </p>
      ) : null}

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-lg border border-line bg-paper shadow-card lg:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-canvas text-xs uppercase tracking-[0.08em] text-muted">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">Listing</th>
              <th scope="col" className="px-5 py-3 font-semibold">Category</th>
              <th scope="col" className="px-5 py-3 font-semibold">Rate</th>
              <th scope="col" className="px-5 py-3 font-semibold">Status</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {listings.map((studio) => (
              <tr key={studio.id} className="border-b border-line last:border-b-0">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-4">
                    <ListingImage studio={studio} className="h-14 w-20 shrink-0 rounded-md" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{studio.title}</p>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {studio.location.city}, {studio.location.country}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 text-ink-soft">
                  {STUDIO_CATEGORY_LABELS[studio.category]}
                </td>
                <td className="px-5 py-4 font-semibold text-ink">
                  {formatRate(studio.hourlyRate)}
                  <span className="text-xs font-normal text-muted">/hr</span>
                </td>
                <td className="px-5 py-4">
                  <StatusBadge active={studio.isActive} />
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/studios/edit/${studio.id}`}>
                        <Pencil aria-hidden="true" />
                        Edit
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setDeleteError(null);
                        setTarget(studio);
                      }}
                    >
                      <Trash2 aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="flex flex-col gap-4 lg:hidden">
        {listings.map((studio) => (
          <li key={studio.id} className="overflow-hidden rounded-lg border border-line bg-paper shadow-card">
            <ListingImage studio={studio} className="aspect-[16/9] w-full" />
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-2xl leading-none tracking-[-0.02em] text-ink">
                    {studio.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-muted">
                    {studio.location.city}, {studio.location.country}
                  </p>
                </div>
                <StatusBadge active={studio.isActive} />
              </div>
              <dl className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-4 text-sm">
                <div>
                  <dt className="eyebrow text-muted">Category</dt>
                  <dd className="mt-1 text-ink-soft">{STUDIO_CATEGORY_LABELS[studio.category]}</dd>
                </div>
                <div className="text-right">
                  <dt className="eyebrow text-muted">Rate</dt>
                  <dd className="mt-1 font-semibold text-ink">{formatRate(studio.hourlyRate)}/hr</dd>
                </div>
              </dl>
              <div className="mt-4 flex gap-2">
                <Button asChild variant="outline" size="sm" className="flex-1">
                  <Link href={`/studios/edit/${studio.id}`}>
                    <Pencil aria-hidden="true" />
                    Edit
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    setDeleteError(null);
                    setTarget(studio);
                  }}
                >
                  <Trash2 aria-hidden="true" />
                  Delete
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Dialog
        open={target !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete “{target?.title}”?</DialogTitle>
            <DialogDescription>
              This removes the listing from your account. If it has upcoming Pending or Confirmed
              bookings it will be hidden (marked inactive) instead of permanently deleted, so those
              bookings stay valid. This cannot be undone from the list.
            </DialogDescription>
          </DialogHeader>
          {deleteError ? (
            <p role="alert" className="rounded-md border border-danger/25 bg-danger/[0.06] px-4 py-3 text-sm text-danger">
              {deleteError}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setTarget(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button type="button" onClick={() => void confirmDelete()} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete listing"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
