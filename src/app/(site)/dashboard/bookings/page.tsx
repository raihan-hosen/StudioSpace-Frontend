import { ArrowUpRight, CalendarCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { RequireAuth } from "@/components/require-auth";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "My bookings",
  description: "Track your upcoming and past studio sessions.",
};

export default function MyBookingsPage() {
  return (
    <RequireAuth>
      <div className="container-page py-12 lg:py-20">
        <SectionHeading
          as="h1"
          eyebrow="My bookings"
          title={
            <>
              Every session, <em className="italic">in one place.</em>
            </>
          }
          description="Requests, confirmed dates and past sessions will be collected here — with the load-in details you need for each one."
          action={
            <Button asChild>
              <Link href="/studios">
                Explore studios
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
          }
        />

        <div className="mt-12">
          <EmptyState
            icon={CalendarCheck}
            title="A clear calendar, for now."
            description="Once booking requests go live, each studio you ask for will show up here with its status and call time."
            action={
              <>
                <Button asChild>
                  <Link href="/studios">Find your first studio</Link>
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
