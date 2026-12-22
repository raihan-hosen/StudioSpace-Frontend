import type { SavedStudio } from "@/shared";

import { apiDelete, apiGet, apiPost } from "./api";

export function fetchWishlist(signal?: AbortSignal): Promise<SavedStudio[]> {
  return apiGet<SavedStudio[]>("/wishlist", signal ? { signal } : undefined);
}

export function addToWishlist(studioId: string): Promise<SavedStudio> {
  return apiPost<SavedStudio>("/wishlist", { studioId });
}

export function removeFromWishlist(
  studioId: string,
): Promise<{ studioId: string; removed: boolean }> {
  return apiDelete<{ studioId: string; removed: boolean }>(
    `/wishlist/${encodeURIComponent(studioId)}`,
  );
}
