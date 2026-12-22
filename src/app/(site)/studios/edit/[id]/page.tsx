import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EditStudio } from "@/components/edit-studio";
import { RequireAuth } from "@/components/require-auth";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "Edit studio",
  description: "Update your StudioSpace listing details, images, amenities and pricing.",
};

export default async function EditStudioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();

  return (
    <RequireAuth>
      <div className="container-page py-12 lg:py-20">
        <SectionHeading
          as="h1"
          eyebrow="Edit listing"
          title={
            <>
              Keep the room <em className="italic">up to date.</em>
            </>
          }
          description="Update pricing, photos, amenities or visibility. Your host identity stays tied to your account."
        />
        <EditStudio studioId={id} />
      </div>
    </RequireAuth>
  );
}
