import type { Metadata } from "next";

import { MyListings } from "@/components/my-listings";
import { RequireAuth } from "@/components/require-auth";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "My listings",
  description: "Manage the studios you have listed on StudioSpace.",
};

export default function MyListingsPage() {
  return (
    <RequireAuth>
      <div className="container-page py-12 lg:py-20">
        <SectionHeading
          as="h1"
          eyebrow="My listings"
          title={
            <>
              Your spaces, <em className="italic">in one place.</em>
            </>
          }
          description="Edit rates and details, hide a listing, or remove it entirely. Only you can manage these spaces."
        />
        <MyListings />
      </div>
    </RequireAuth>
  );
}
