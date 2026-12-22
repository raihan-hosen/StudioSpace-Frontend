import { ArrowUpRight, Building2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { RequireAuth } from "@/components/require-auth";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "My studio listings",
  description: "Manage the spaces you have listed on StudioSpace.",
};

export default function MyStudioListingsPage() {
  return (
    <RequireAuth>
      <div className="container-page py-12 lg:py-20">
        <SectionHeading
          as="h1"
          eyebrow="My studio listings"
          title={
            <>
              Your spaces, <em className="italic">on your terms.</em>
            </>
          }
          description="Listings you publish will live here, with their status, rate and next available dates."
          action={
            <Button asChild>
              <Link href="/studios/new">
                Add new studio
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
          }
        />

        <div className="mt-12">
          <EmptyState
            icon={Building2}
            title="No spaces listed yet."
            description="When you list a studio it will appear here so you can update its rate, availability and house rules at any time."
            action={
              <>
                <Button asChild>
                  <Link href="/studios/new">Start a listing</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/dashboard">Back to dashboard</Link>
                </Button>
              </>
            }
          />
        </div>
      </div>
    </RequireAuth>
  );
}
