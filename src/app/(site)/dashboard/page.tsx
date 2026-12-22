import type { Metadata } from "next";

import { DashboardOverview } from "@/components/dashboard-overview";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Book studios, manage listings and keep track of your sessions.",
};

export default function DashboardPage() {
  return <DashboardOverview />;
}
