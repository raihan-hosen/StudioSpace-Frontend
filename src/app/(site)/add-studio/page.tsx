import type { Metadata } from "next";

import { AddStudioForm } from "@/components/add-studio-form";
import { RequireAuth } from "@/components/require-auth";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "Add a studio",
  description: "List your space on StudioSpace with photos, amenities, capacity and pricing.",
};

export default function AddStudioPage() {
  return (
    <RequireAuth>
      <div className="container-page py-12 lg:py-20">
        <SectionHeading
          as="h1"
          eyebrow="Add a studio"
          title={
            <>
              Put your space <em className="italic">on the map.</em>
            </>
          }
          description="Tell creators what the room is like, where it is and how to book it. You can edit everything later from My Listings."
        />
        <AddStudioForm />
      </div>
    </RequireAuth>
  );
}
