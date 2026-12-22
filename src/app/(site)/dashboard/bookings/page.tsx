import { redirect } from "next/navigation";

/** Booking management now lives at /my-bookings. */
export default function DashboardBookingsPage() {
  redirect("/my-bookings");
}
