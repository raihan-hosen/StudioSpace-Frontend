"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { useAuth } from "@/components/auth-provider";
import { addToWishlist, fetchWishlist, removeFromWishlist } from "@/lib/wishlist-api";
import type { SavedStudio } from "@/shared";

interface WishlistContextValue {
  entries: SavedStudio[];
  loading: boolean;
  error: string | null;
  isSaved: (studioId: string) => boolean;
  isPending: (studioId: string) => boolean;
  toggle: (studioId: string) => Promise<void>;
  refresh: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

/**
 * One client-side wishlist store shared by cards, the detail page and the saved
 * page, so a heart toggled anywhere updates everywhere without a reload.
 */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  const [entries, setEntries] = useState<SavedStudio[]>([]);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [pending, setPending] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (status !== "authenticated" || !user) return;
    const controller = new AbortController();
    fetchWishlist(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setEntries(result);
        setLoadedFor(user.id);
        setError(null);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        // 401 is an expired session, not a wishlist failure; other errors surface.
        setError(caught instanceof Error ? caught.message : "Could not load saved studios.");
      });
    return () => controller.abort();
  }, [status, user, retryKey]);

  const visibleEntries = useMemo(
    () => (user && loadedFor === user.id ? entries : []),
    [user, loadedFor, entries],
  );
  const savedIds = useMemo(
    () => new Set(visibleEntries.map((entry) => entry.studioId)),
    [visibleEntries],
  );

  const toggle = useCallback(
    async (studioId: string) => {
      if (pending.includes(studioId)) return;
      setPending((previous) => [...previous, studioId]);
      setError(null);
      try {
        if (savedIds.has(studioId)) {
          await removeFromWishlist(studioId);
          setEntries((previous) => previous.filter((entry) => entry.studioId !== studioId));
        } else {
          const entry = await addToWishlist(studioId);
          setEntries((previous) => [entry, ...previous.filter((item) => item.studioId !== studioId)]);
        }
      } catch (caught: unknown) {
        setError(caught instanceof Error ? caught.message : "Could not update saved studios.");
        throw caught;
      } finally {
        setPending((previous) => previous.filter((id) => id !== studioId));
      }
    },
    [pending, savedIds],
  );

  const refresh = useCallback(() => {
    setError(null);
    setRetryKey((key) => key + 1);
  }, []);

  const value = useMemo<WishlistContextValue>(
    () => ({
      entries: visibleEntries,
      loading: status === "authenticated" && Boolean(user) && loadedFor !== user?.id,
      error,
      isSaved: (studioId: string) => savedIds.has(studioId),
      isPending: (studioId: string) => pending.includes(studioId),
      toggle,
      refresh,
    }),
    [visibleEntries, status, user, loadedFor, error, savedIds, pending, toggle, refresh],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return context;
}
