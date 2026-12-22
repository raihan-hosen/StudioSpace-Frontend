import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "About us",
  description:
    "StudioSpace is a curated marketplace for creative and production studios, built for the people who make things and the people who make room for them.",
};

const principles = [
  {
    number: "01",
    title: "Curation is a service",
    body: "A short, trustworthy list beats an endless one. We visit every studio and turn away far more spaces than we accept, so a search on StudioSpace starts from a higher floor.",
  },
  {
    number: "02",
    title: "Clarity is a courtesy",
    body: "Rates, rules, square footage and load-in notes belong in plain sight. Both sides should know exactly what they are agreeing to before anyone says yes.",
  },
  {
    number: "03",
    title: "Rooms are for making",
    body: "A studio is not just square footage. It is where a record gets finished, a film finds its look, a campaign takes shape. We design everything around protecting that work.",
  },
];

const numbers = [
  { value: "250+", label: "Studios in the collection" },
  { value: "18", label: "Cities across the US" },
  { value: "6,400", label: "Sessions booked by members" },
  { value: "92%", label: "Owners who list a second space" },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-page pt-12 pb-10 sm:pt-16 lg:pt-20 lg:pb-14">
        <SectionHeading
          as="h1"
          eyebrow="About us"
          title={
            <>
              We make room for <em className="italic">the work.</em>
            </>
          }
          description={siteConfig.mission}
        />
      </section>

      <section className="container-page" aria-label="Our studio">
        <figure className="group relative aspect-[4/3] overflow-hidden rounded-md bg-night sm:aspect-[16/7]">
          <Image
            src="/images/studio-session.jpg"
            alt="A black-framed glass corridor leading into a bright creative studio"
            fill
            priority
            sizes="(min-width: 1344px) 1248px, 100vw"
            className="media-zoom object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night/65 via-transparent to-transparent" />
          <figcaption className="absolute inset-x-0 bottom-0 p-5 text-cream sm:p-8">
            <p className="max-w-xl font-display text-2xl leading-[1.1] tracking-[-0.015em] sm:text-4xl">
              “A good room does not interrupt. It quietly gives you permission to do your best work.”
            </p>
            <p className="eyebrow mt-4 text-cream/70">The StudioSpace field note</p>
          </figcaption>
        </figure>
      </section>

      {/* Story */}
      <section className="container-page pt-section-sm lg:pt-section" aria-labelledby="story-heading">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="eyebrow flex items-center gap-3 text-muted">
              <span aria-hidden="true" className="h-px w-6 bg-current opacity-60" />
              Our story
            </p>
            <h2 id="story-heading" className="mt-5 font-display text-display font-normal text-ink">
              Built by people who have <em className="italic">booked the wrong room.</em>
            </h2>
          </div>
          <div className="flex flex-col gap-5 text-lead text-muted lg:col-span-6 lg:col-start-7">
            <p>
              StudioSpace began with a familiar story: a photographer friend driving two hours to a
              “daylight studio” that turned out to have one small window and a very large sofa. The
              listing looked fine. The room did not.
            </p>
            <p>
              We thought the problem was not a lack of studios — it was a lack of trustworthy ways
              to find them. So we started visiting spaces ourselves, photographing them honestly and
              writing listings that tell you what a room is actually good for.
            </p>
            <p className="text-ink-soft">
              Today StudioSpace is a curated collection of photo, film, music, post-production and
              set studios across the country, and a small team of curators, photographers and
              engineers who care about both sides of the booking.
            </p>
          </div>
        </div>
      </section>

      {/* Numbers */}
      <section className="container-page pt-section-sm lg:pt-section" aria-label="StudioSpace by the numbers">
        <dl className="grid grid-cols-2 border-y border-line lg:grid-cols-4">
          {numbers.map((item, index) => (
            <div
              key={item.label}
              className={[
                "flex flex-col-reverse gap-1.5 py-7 sm:py-9",
                index % 2 === 1 ? "border-l border-line pl-5 sm:pl-8" : "sm:pr-6",
                index >= 2 ? "border-t border-line lg:border-t-0" : "",
                "lg:border-l lg:border-line lg:px-8 lg:first:border-l-0 lg:first:pl-0",
              ].join(" ")}
            >
              <dt className="max-w-[12rem] text-sm text-muted">{item.label}</dt>
              <dd className="font-display text-5xl leading-none tracking-[-0.025em] text-ink sm:text-6xl">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Principles */}
      <section className="container-page pt-section-sm pb-section-sm lg:pt-section lg:pb-section" aria-labelledby="principles-heading">
        <SectionHeading
          id="principles-heading"
          eyebrow="What we believe"
          title="Three principles, kept deliberately simple."
        />
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {principles.map((principle) => (
            <li key={principle.number} className="border-t border-ink pt-6">
              <span className="eyebrow text-muted">Principle {principle.number}</span>
              <h3 className="mt-5 font-display text-3xl leading-[1.05] tracking-[-0.02em] text-ink">
                {principle.title}
              </h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{principle.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-14 flex flex-col items-start gap-6 rounded-lg bg-night px-6 py-10 text-cream sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:px-14">
          <div>
            <p className="eyebrow text-night-muted">Say hello</p>
            <p className="mt-3 max-w-2xl font-display text-3xl leading-[1.08] tracking-[-0.02em] sm:text-4xl">
              Have a space we should see, or a question we should answer? We read every note.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Button asChild variant="inverse" size="lg">
              <Link href="/studios/new">
                List your studio
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="inverse-outline" size="lg">
              <a href={`mailto:${siteConfig.email}`}>Email us</a>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
