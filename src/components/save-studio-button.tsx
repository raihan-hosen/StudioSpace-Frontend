"use client";

import { Heart, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/auth-provider";
import { toast } from "sonner";
import { useWishlist } from "@/components/wishlist-provider";
import { cn } from "@/lib/utils";

/**
 * Heart/save control. Logged-out users are sent to login with the current page
 * preserved; saved state is shared through {@link useWishlist}.
 */
export function SaveStudioButton({
  studioId,
  className,
}: {
  studioId: string;
  className?: string;
}) {
  const { status } = useAuth();
  const { isSaved, isPending, toggle } = useWishlist();
  const router = useRouter();

  const saved = isSaved(studioId);
  const pending = isPending(studioId);

  async function handleClick(): Promise<void> {
    if (status === "loading" || pending) return;
    if (status !== "authenticated") {
      const redirect = `${window.location.pathname}${window.location.search}`;
      router.push(`/login?redirect=${encodeURIComponent(redirect)}`);
      return;
    }
    try {
      await toggle(studioId);
    } catch (caught: unknown) {
      toast.error(caught instanceof Error ? caught.message : "Could not update saved studios.");
    }
  }

  return (
    <span className={cn("inline-flex", className)}>
      <button
        type="button"
        aria-pressed={saved}
        aria-label={saved ? "Remove from saved studios" : "Save studio"}
        disabled={status === "loading" || pending}
        onClick={() => void handleClick()}
        className={cn(
          "inline-grid size-9 place-items-center rounded-full border shadow-card backdrop-blur transition-colors focus-visible:outline-offset-4 disabled:opacity-60",
          saved
            ? "border-ink bg-ink text-on-ink"
            : "border-line bg-cream/90 text-night hover:border-ink",
        )}
      >
        {pending ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Heart className={cn("size-4", saved && "fill-current")} aria-hidden="true" />
        )}
      </button>
    </span>
  );
}
