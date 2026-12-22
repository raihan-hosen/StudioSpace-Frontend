import { ArrowRight, ArrowUpRight, Check, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { SectionHeading } from "@/components/section-heading";
import { StudioCard } from "@/components/studio-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { featuredStudios, footerCategories, siteConfig, studios } from "@/lib/site";

const stats = [
  { value: "250+", label: "Vetted studios" },
  { value: "18", label: "Cities and counting" },
  { value: "4.9", label: "Average member rating" },
  { value: "< 24h", label: "Typical owner reply" },
];

const steps = [
  {
    number: "01",
    title: "Find the room that fits",
    body: "Filter by discipline, city and budget. Every listing is reviewed in person, so what you see is what you book.",
  },
  {
    number: "02",
    title: "Book with clarity",
    body: "Hourly rates, house rules and availability sit in plain view. No agency fees, no surprise line items.",
  },
  {
    number: "03",
    title: "Show up and make",
    body: "Load-in notes, parking and gear lists arrive the moment you confirm. The room is ready before you are.",
  },
];

const ownerPerks = [
  "A listing page that reads like a feature, not a form",
  "Transparent hourly rates you control",
  "Booking requests that respect your calendar",
  "One flat fee — no surprise deductions",
];

export default function HomePage() {
  return (
    <>
      {/* ------------------------------------------------------------------ */}
      {/* Hero — oversized serif headline + one quiet entrance                */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page pt-10 pb-10 sm:pt-16 lg:pt-20 lg:pb-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-9">
            <p className="eyebrow rise flex items-center gap-3 text-muted">
              <span aria-hidden="true" className="h-px w-8 bg-current opacity-60" />
              Curated creative &amp; production studios
            </p>
            <h1 className="rise mt-6 font-display text-hero font-normal text-ink [animation-delay:80ms]">
              <span className="block">Find the space</span>
              <span className="block">
                your work <em className="italic">deserves.</em>
              </span>
            </h1>
          </div>
          <div className="rise lg:col-span-3 lg:pb-2 [animation-delay:160ms]">
            <p className="max-w-sm text-lead text-muted">
              A considered marketplace for photo, film, music and post studios — vetted spaces,
              transparent pricing, and booking that stays out of your way.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link href="/studios">
                  Explore studios
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/studios/new">List your studio</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Cinematic hero image                                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page" aria-label="Featured space">
        <figure className="group relative aspect-[4/5] overflow-hidden rounded-md bg-night sm:aspect-[16/10] lg:aspect-[21/9]">
          <Image
            src="/images/hero-studio.jpg"
            alt="A sunlit loft studio with exposed concrete ceilings and tall industrial windows"
            fill
            priority
            sizes="(min-width: 1344px) 1248px, 100vw"
            className="media-zoom object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-night/80 via-night/15 to-night/20"
          />
          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-5 sm:p-7">
            <Badge variant="glass">Now booking · Fall 2026</Badge>
            <p className="hidden text-right text-xs tracking-[0.14em] text-cream/75 uppercase sm:block">
              {siteConfig.name} · Field notes 01
            </p>
          </div>
          <figcaption className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5 text-cream sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:p-8">
            <div>
              <p className="eyebrow text-cream/70">Featured space</p>
              <p className="mt-2 font-display text-4xl leading-[0.95] tracking-[-0.02em] sm:text-6xl">
                Northlight Loft, Brooklyn
              </p>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-cream/80 sm:text-right">
              North-facing glass, a 24 ft cyc wall and room to move a full crew.
            </p>
          </figcaption>
        </figure>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Quiet stat strip on hairline rules                                  */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page" aria-label="StudioSpace in numbers">
        <dl className="mt-10 grid grid-cols-2 border-t border-line sm:mt-14 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={[
                "flex flex-col-reverse gap-1.5 py-6 sm:py-7",
                index % 2 === 1 ? "border-l border-line pl-5 sm:pl-8" : "sm:pr-6",
                index >= 2 ? "border-t border-line lg:border-t-0" : "",
                "lg:border-l lg:border-line lg:px-8 lg:first:border-l-0 lg:first:pl-0",
              ].join(" ")}
            >
              <dt className="text-sm text-muted">{stat.label}</dt>
              <dd className="font-display text-4xl leading-none tracking-[-0.02em] text-ink sm:text-5xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Disciplines                                                         */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page mt-10 sm:mt-12" aria-label="Browse by discipline">
        <div className="flex flex-col gap-4 rounded-md border border-line bg-paper px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p className="text-sm font-semibold text-ink">Browse by discipline</p>
          <ul className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-2">
            {footerCategories.map((category, index) => (
              <li key={category.href} className="flex items-center gap-2">
                {index > 0 ? (
                  <span aria-hidden="true" className="hidden size-1 rounded-full bg-line-strong sm:block" />
                ) : null}
                <Link
                  href={category.href}
                  className="rounded-sm px-1 py-0.5 text-sm text-ink-soft underline-offset-4 transition-colors hover:text-ink hover:underline"
                >
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Featured studios                                                    */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page pt-section-sm lg:pt-section" aria-labelledby="featured-heading">
        <SectionHeading
          id="featured-heading"
          eyebrow="Featured studios"
          title={
            <>
              Rooms with a <em className="italic">point of view.</em>
            </>
          }
          description="A short list of spaces our curators keep coming back to — each one visited, photographed and priced without surprises."
          action={
            <Button asChild variant="outline">
              <Link href="/studios">
                View all {studios.length} spaces
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
          {featuredStudios.map((studio, index) => (
            <StudioCard key={studio.slug} studio={studio} priority={index < 3} />
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Dark feature panel — for studio owners                              */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page pt-section-sm lg:pt-section" aria-labelledby="owners-heading">
        <div className="overflow-hidden rounded-lg bg-night text-cream">
          <div className="grid gap-0 lg:grid-cols-12">
            <div className="relative min-h-[22rem] lg:col-span-5 lg:min-h-[40rem]">
              <Image
                src="/images/feature-cinema.jpg"
                alt="A beam of projector light cutting through haze above empty cinema seats"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-night/60"
              />
              <div className="absolute bottom-5 left-5 lg:bottom-8 lg:left-8">
                <Badge variant="glass">Owner story · Frame 24, Atlanta</Badge>
              </div>
            </div>

            <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:col-start-7 lg:py-20 lg:pr-16">
              <p className="eyebrow flex items-center gap-3 text-night-muted">
                <span aria-hidden="true" className="h-px w-6 bg-current opacity-60" />
                For studio owners
              </p>
              <h2
                id="owners-heading"
                className="mt-5 font-display text-display font-normal text-cream"
              >
                Your space is a body of work. <em className="italic">Present it that way.</em>
              </h2>
              <p className="mt-6 max-w-lg text-lead text-night-muted">
                We photograph every studio ourselves and write its listing with you — so the right
                crews arrive already understanding the room.
              </p>

              <ul className="mt-8 flex flex-col gap-3.5">
                {ownerPerks.map((perk) => (
                  <li key={perk} className="flex items-start gap-3 text-[0.9375rem] text-cream/90">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-grid size-5 shrink-0 place-items-center rounded-full border border-cream/25"
                    >
                      <Check className="size-3" />
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>

              <div className="mt-10 flex flex-wrap items-center gap-3">
                <Button asChild variant="inverse" size="lg">
                  <Link href="/studios/new">
                    List your studio
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="inverse-outline" size="lg">
                  <Link href="/how-it-works">How it works</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* How it works                                                        */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page pt-section-sm lg:pt-section" aria-labelledby="process-heading">
        <SectionHeading
          id="process-heading"
          eyebrow="How it works"
          title="From idea to call sheet in three steps."
          action={
            <Button asChild variant="link">
              <Link href="/how-it-works">
                Read the full process
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          }
        />
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step) => (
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
              <p className="mt-3 max-w-sm text-[0.9375rem] leading-relaxed text-muted">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Closing invitation                                                  */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page pt-section-sm pb-section-sm lg:pt-section lg:pb-section" aria-labelledby="closing-heading">
        <div className="relative overflow-hidden rounded-lg bg-canvas-deep px-6 py-14 text-center sm:px-12 sm:py-20 lg:py-24">
          <p className="eyebrow text-muted">The right room changes the work</p>
          <h2
            id="closing-heading"
            className="mx-auto mt-6 max-w-4xl font-display text-display font-normal text-ink"
          >
            Stop settling for “good enough.” <em className="italic">Book the room you imagined.</em>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lead text-muted">
            Browse curated studios by the hour, or put your own space in front of the crews who
            are looking for exactly what you have.
          </p>
          <form
            action="/studios"
            method="get"
            role="search"
            className="mx-auto mt-9 flex max-w-xl flex-col gap-2 sm:flex-row"
          >
            <label htmlFor="home-studio-search" className="sr-only">
              Search studios by name, city or feature
            </label>
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
              />
              <input
                id="home-studio-search"
                type="search"
                name="q"
                placeholder="Try “Brooklyn”, “cyc wall” or “mix room”"
                className="h-12 w-full rounded-md border border-line-strong/70 bg-paper pl-10 pr-4 text-sm text-ink placeholder:text-muted/65 transition-colors hover:border-line-strong focus-visible:border-ink"
              />
            </div>
            <Button type="submit" size="lg" className="h-12">
              Search studios
              <ArrowRight aria-hidden="true" />
            </Button>
          </form>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted">
            <Link href="/register" className="font-semibold text-ink underline-offset-4 hover:underline">
              Create a free account
            </Link>
            <span aria-hidden="true" className="hidden size-1 rounded-full bg-line-strong sm:block" />
            <Link href="/studios/new" className="font-semibold text-ink underline-offset-4 hover:underline">
              List your studio
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
