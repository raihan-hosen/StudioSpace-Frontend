import type { DashboardSummary } from "@/shared";

import { apiGet } from "./api";

/** Aggregated dashboard payload for the authenticated user. */
export async function fetchDashboardSummary(signal?: AbortSignal): Promise<DashboardSummary> {
  return apiGet<DashboardSummary>("/dashboard/summary", signal ? { signal } : undefined);
}
