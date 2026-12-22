import type { PublicStudio } from "@/shared";

import { apiGet } from "./api";

/**
 * Public studio browse endpoints. All request configuration (base URL,
 * credentials, envelope handling) lives in `./api.ts`.
 */

export async function fetchFeaturedStudios(signal?: AbortSignal): Promise<PublicStudio[]> {
  return apiGet<PublicStudio[]>("/studios/featured", signal ? { signal } : undefined);
}
