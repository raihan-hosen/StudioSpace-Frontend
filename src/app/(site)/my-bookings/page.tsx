import type { Metadata } from "next";

import { MyBookings } from "@/components/my-bookings";
import { RequireAuth } from "@/components/require-auth";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "My bookings",
  description: "Track the studio sessions you booked and the requests received on your listings.",
};

export default function MyBookingsPage() {
  return (
    <RequireAuth>
      <div className="container-page py-12 lg:py-20">
        <SectionHeading
          as="h1"
          eyebrow="Bookings"
          title={
            <>
              Every session, <em className="italic">both sides of it.</em>
            </>
          }
          description="Your reservations as a guest, and the requests waiting on your studios as a host."
        />
        <MyBookings />
      </div>
    </RequireAuth>
  );
}
