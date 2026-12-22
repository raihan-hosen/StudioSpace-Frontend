import type { Metadata } from "next";

import { RequireAuth } from "@/components/require-auth";
import { SavedStudios } from "@/components/saved-studios";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "Saved studios",
  description: "Studios you saved for later on StudioSpace.",
};

export default function SavedStudiosPage() {
  return (
    <RequireAuth>
      <div className="container-page py-12 lg:py-20">
        <SectionHeading
          as="h1"
          eyebrow="Saved studios"
          title={
            <>
              The shortlist, <em className="italic">kept close.</em>
            </>
          }
          description="Everything you hearted, in one private place. Only you can see this list."
        />
        <SavedStudios />
      </div>
    </RequireAuth>
  );
}
