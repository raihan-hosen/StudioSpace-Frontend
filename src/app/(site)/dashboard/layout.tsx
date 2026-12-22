import type { ReactNode } from "react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";

/** Protected shell shared by every `/dashboard` route. */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
