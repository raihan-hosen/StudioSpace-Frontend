import { ArrowUpRight, Check, CreditCard, MessageSquareText, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "How StudioSpace works for creators booking studios and for owners listing their spaces — from search to shoot day.",
};

const creatorSteps = [
  {
    number: "01",
    title: "Find the room that fits",
    body: "Search by discipline, city and budget, then compare real photography, square footage, capacity and house rules on one calm page. Every studio is visited by our curators before it is published.",
    detail: "Search, filter, shortlist — no account needed to browse.",
  },
  {
    number: "02",
    title: "Book with clarity",
    body: "See the hourly rate up front. Tell the owner what you are making, when you need the keys and whether you need gear or an engineer. Most requests get an answer the same day.",
    detail: "Transparent rates. No agency fees. No surprise line items.",
  },
  {
    number: "03",
    title: "Show up and make",
    body: "Once confirmed, load-in notes, parking, house rules and your owner contact arrive in one place. Bring your call sheet — we will make sure the coffee is sorted.",
    detail: "Everything you need for shoot day, before shoot day.",
  },
];

const ownerSteps = [
  {
    number: "01",
    title: "Tell us about your space",
    body: "The essentials first: what kind of work it is built for, where it is, and when it is available. You can save a draft and come back whenever you like.",
  },
  {
    number: "02",
    title: "We visit and photograph",
    body: "A curator visits your studio, answers your questions and shoots it properly. Your listing is written with you, in your voice, and you approve it before it goes live.",
  },
  {
    number: "03",
    title: "Approve requests, get paid",
    body: "You decide who books your space. Requests land with the full brief, and payouts are released after the session — one flat fee, no surprises.",
  },
];

const trustPoints = [
  {
    icon: ShieldCheck,
    title: "Visited, not just verified",
    body: "Every studio is seen in person. Photos are ours, details are checked, and listings are re-reviewed each year.",
  },
  {
    icon: CreditCard,
    title: "One clear price",
    body: "Owners set a single hourly rate. Creators pay that rate. No booking fee is bolted on at checkout.",
  },
  {
    icon: MessageSquareText,
    title: "People on both ends",
    body: "Creators talk directly with owners, and our team is one message away if anything needs untangling.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <section className="container-page pt-12 pb-10 sm:pt-16 lg:pt-20 lg:pb-14">
        <SectionHeading
          as="h1"
          eyebrow="How it works"
          title={
            <>
              Less admin. <em className="italic">More making.</em>
            </>
          }
          description="Booking a studio should feel like booking a great restaurant — a clear choice, a quick confirmation, and the confidence that the room will deliver. Here is how both sides of StudioSpace work."
          action={
            <Button asChild size="lg">
              <Link href="/studios">
                Explore studios
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
          }
        />
      </section>

      {/* Creator journey */}
      <section className="container-page" aria-labelledby="creators-heading">
        <div className="group relative aspect-[16/10] overflow-hidden rounded-md bg-night sm:aspect-[21/9]">
          <Image
            src="/images/about-studio.jpg"
            alt="A sunlit music room with guitars and a writing desk beside tall windows"
            fill
            priority
            sizes="(min-width: 1344px) 1248px, 100vw"
            className="media-zoom object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night/75 via-night/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-cream sm:p-8">
            <p className="eyebrow text-cream/70">For creators</p>
            <p className="mt-2 font-display text-3xl leading-none tracking-[-0.02em] sm:text-5xl">
              From idea to call sheet, in three steps.
            </p>
          </div>
        </div>

        <h2 id="creators-heading" className="sr-only">
          For creators
        </h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {creatorSteps.map((step) => (
            <li key={step.number} className="border-t border-ink pt-6">
              <div className="flex items-baseline justify-between">
                <span className="eyebrow text-muted">Step {step.number}</span>
                <span aria-hidden="true" className="font-display text-2xl italic text-accent">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-5 font-display text-3xl leading-[1.05] tracking-[-0.02em] text-ink">
                {step.title}
              </h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{step.body}</p>
              <p className="mt-5 flex items-start gap-2 border-t border-line pt-4 text-sm font-medium text-ink-soft">
                <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                {step.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Owner journey — dark panel */}
      <section className="container-page pt-section-sm lg:pt-section" aria-labelledby="owners-process-heading">
        <div className="rounded-lg bg-night px-6 py-12 text-cream sm:px-10 sm:py-16 lg:px-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-4">
              <p className="eyebrow flex items-center gap-3 text-night-muted">
                <span aria-hidden="true" className="h-px w-6 bg-current opacity-60" />
                For studio owners
              </p>
              <h2
                id="owners-process-heading"
                className="mt-5 font-display text-display font-normal text-cream"
              >
                Share your space <em className="italic">without the busywork.</em>
              </h2>
              <p className="mt-5 max-w-md text-lead text-night-muted">
                You keep control of your calendar, your rates and who walks through the door. We
                take care of the listing, the photography and the paperwork.
              </p>
              <Button asChild variant="inverse" size="lg" className="mt-8">
                <Link href="/studios/new">
                  Start a listing
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <ol className="flex flex-col lg:col-span-7 lg:col-start-6">
              {ownerSteps.map((step) => (
                <li
                  key={step.number}
                  className="grid gap-3 border-t border-night-line py-7 first:border-t-0 first:pt-0 sm:grid-cols-[4.5rem_1fr] sm:gap-6"
                >
                  <span aria-hidden="true" className="font-display text-4xl italic leading-none text-accent">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="font-display text-3xl leading-none tracking-[-0.02em] text-cream">
                      {step.title}
                    </h3>
                    <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-night-muted">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* What you can count on */}
      <section className="container-page pt-section-sm pb-section-sm lg:pt-section lg:pb-section" aria-labelledby="trust-heading">
        <SectionHeading
          id="trust-heading"
          eyebrow="What you can count on"
          title="Built on a few old-fashioned things."
          description="Care, clarity and follow-through — applied to the business of finding and sharing creative space."
        />
        <ul className="mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
          {trustPoints.map((point) => (
            <li key={point.title} className="flex flex-col bg-paper p-7 sm:p-8">
              <span
                aria-hidden="true"
                className="inline-grid size-11 place-items-center rounded-full border border-line text-ink"
              >
                <point.icon className="size-5" />
              </span>
              <h3 className="mt-6 font-display text-2xl leading-tight tracking-[-0.02em] text-ink">
                {point.title}
              </h3>
              <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-muted">{point.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
