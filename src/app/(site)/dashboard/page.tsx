import type { Metadata } from "next";

import { DashboardOverview } from "@/components/dashboard-overview";
import { RequireAuth } from "@/components/require-auth";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Book studios, manage listings and keep track of your sessions.",
};

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardOverview />
    </RequireAuth>
  );
}
