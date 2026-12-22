import { redirect } from "next/navigation";

/** Listings management now lives at /my-listings. */
export default function DashboardStudiosPage() {
  redirect("/my-listings");
}
