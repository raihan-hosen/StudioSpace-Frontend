import { ArrowLeft, ArrowUpRight, Camera, CircleDollarSign, ClipboardList, Mail } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { RequireAuth } from "@/components/require-auth";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Add new studio",
  description: "Put your studio in front of the creators looking for exactly what you have.",
};

const steps = [
  {
    icon: ClipboardList,
    number: "01",
    title: "The essentials",
    body: "What kind of work your space is built for, where it is, roughly how big, and what makes it different.",
  },
  {
    icon: Camera,
    number: "02",
    title: "We visit and photograph",
    body: "A curator walks the space with you, answers questions, and shoots it properly — you approve every image.",
  },
  {
    icon: CircleDollarSign,
    number: "03",
    title: "Rate, calendar, go live",
    body: "You set one clear hourly rate and decide which requests to accept. We handle the rest.",
  },
];

export default function AddStudioPage() {
  return (
    <RequireAuth>
      <div className="container-page py-12 lg:py-20">
        <SectionHeading
          as="h1"
          eyebrow="Add new studio"
          title={
            <>
              Put your space <em className="italic">on the map.</em>
            </>
          }
          description="A great listing starts with a conversation. Here is what listing a studio with StudioSpace involves."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {/* How listing works */}
          <ol className="flex flex-col gap-4 lg:col-span-7">
            {steps.map((step) => (
              <li
                key={step.number}
                className="flex gap-5 rounded-lg border border-line bg-paper p-6 shadow-card sm:p-7"
              >
                <span
                  aria-hidden="true"
                  className="inline-grid size-11 shrink-0 place-items-center rounded-full border border-line text-ink"
                >
                  <step.icon className="size-5" />
                </span>
                <div>
                  <p className="eyebrow text-muted">Step {step.number}</p>
                  <h2 className="mt-2 font-display text-2xl leading-none tracking-[-0.02em] text-ink sm:text-3xl">
                    {step.title}
                  </h2>
                  <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-muted">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          {/* Availability notice */}
          <aside className="flex flex-col rounded-lg bg-night p-7 text-cream sm:p-9 lg:col-span-5">
            <p className="eyebrow text-night-muted">Submissions</p>
            <h2 className="mt-4 font-display text-4xl leading-[1.02] tracking-[-0.02em] text-cream">
              The listing form is <em className="italic">almost ready.</em>
            </h2>
            <p className="mt-5 text-[0.9375rem] leading-relaxed text-night-muted">
              Online studio submissions are opening shortly. Until the form goes live, send us a
              few lines about your space and a curator will get back to you within two working
              days.
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-5 border-t border-night-line pt-6 text-sm">
              <div>
                <dt className="eyebrow text-night-muted">Listing fee</dt>
                <dd className="mt-2 font-display text-2xl text-cream">Flat, per booking</dd>
              </div>
              <div>
                <dt className="eyebrow text-night-muted">Reply time</dt>
                <dd className="mt-2 font-display text-2xl text-cream">Under 2 days</dd>
              </div>
            </dl>
            <div className="mt-auto flex flex-col gap-3 pt-9 sm:flex-row">
              <Button asChild variant="inverse" size="lg">
                <a
                  href={`mailto:${siteConfig.email}?subject=${encodeURIComponent("Listing my studio on StudioSpace")}`}
                >
                  <Mail aria-hidden="true" />
                  Email the curators
                </a>
              </Button>
              <Button asChild variant="inverse-outline" size="lg">
                <Link href="/dashboard">
                  <ArrowLeft aria-hidden="true" />
                  Back to dashboard
                </Link>
              </Button>
            </div>
            <p className="mt-6 text-xs text-night-muted">
              Prefer to look around first?{" "}
              <Link
                href="/how-it-works"
                className="inline-flex items-center gap-1 text-cream underline-offset-4 hover:underline"
              >
                Read how listing works
                <ArrowUpRight className="size-3" aria-hidden="true" />
              </Link>
            </p>
          </aside>
        </div>
      </div>
    </RequireAuth>
  );
}
