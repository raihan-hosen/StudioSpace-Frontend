import { redirect } from "next/navigation";

/** Alias used after creating a listing; the listings live in the dashboard. */
export default function MyListingsPage() {
  redirect("/dashboard/studios");
}
