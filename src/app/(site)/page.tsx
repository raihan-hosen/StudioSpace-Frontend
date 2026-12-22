import { ArrowRight, ArrowUpRight, Info } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { HeroCarousel } from "@/components/home/hero-carousel";
import { QuickDiscovery } from "@/components/home/quick-discovery";
import { StudioHighlightCard } from "@/components/home/studio-highlight-card";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { studioCategories, studios } from "@/lib/site";
import { cn } from "@/lib/utils";

const highlightCopyBySlug: Record<string, string> = {
  "northlight-loft":
    "North-facing glass and a 24 ft curved cyc wall make this Williamsburg loft a natural fit for editorial, lookbook and campaign days.",
  "reverb-hall":
    "A wood-lined live room, isolation booth and analog console give full-band tracking and late-night overdubs room to breathe.",
  "frame-24":
    "A true blackout stage with a 32 ft lighting grid and a 24-seat screening room — built for crew days that need space to move.",
};

const highlights = Object.entries(highlightCopyBySlug).flatMap(([slug, copy]) => {
  const studio = studios.find((item) => item.slug === slug);
  return studio ? [{ studio, copy }] : [];
});

const ownerBenefits = [
  {
    title: "A listing with a point of view",
    body: "Lead with the room itself — its light, scale and character — instead of a template of bullet points.",
  },
  {
    title: "Rates and rules in plain sight",
    body: "Show your hourly rate, capacity and house details upfront, so crews know what to expect before they reach out.",
  },
  {
    title: "Built for the right kind of discovery",
    body: "Sit alongside photo, film, music, post-production and set spaces in one considered collection that creators browse by discipline.",
  },
];

const demoCollectionStats = [
  {
    value: String(studios.length).padStart(2, "0"),
    label: "Curated studios",
    detail: "Listed in this demo collection",
  },
  {
    value: String(studioCategories.length).padStart(2, "0"),
    label: "Studio disciplines",
    detail: "Photo, film, music, post & sets",
  },
  {
    value: String(new Set(studios.map((studio) => `${studio.city}, ${studio.region}`)).size).padStart(2, "0"),
    label: "Cities represented",
    detail: "From Brooklyn to Los Angeles",
  },
];

export default function HomePage() {
  return (
    <>
      {/* ------------------------------------------------------------------ */}
      {/* Hero — cinematic Swiper card + planning strip                       */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page pt-5 sm:pt-8 lg:pt-10" aria-labelledby="hero-heading">
        <HeroCarousel />
        <QuickDiscovery />
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Editorial intro — small side copy, oversized statement              */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page pt-section-sm lg:pt-section" aria-labelledby="intro-heading">
        <div className="grid gap-8 border-t border-line pt-8 lg:grid-cols-12 lg:gap-10 lg:pt-10">
          <div className="lg:col-span-4 xl:col-span-3">
            <p className="eyebrow flex items-center gap-3 text-muted">
              <span aria-hidden="true" className="h-px w-6 bg-current opacity-60" />
              The StudioSpace idea
            </p>
            <p className="mt-5 max-w-sm text-[0.9375rem] leading-relaxed text-muted">
              The right room changes how a day feels. It shapes what a crew can try, where the light
              falls and how quickly an idea becomes real. StudioSpace brings photo, film, music,
              post-production and set studios into one considered collection, with the practical
              details upfront so you can choose with confidence.
            </p>
            <Link
              href="/about"
              className="mt-6 inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-ink underline-offset-4 transition-colors hover:text-ink-soft hover:underline"
            >
              Why we built StudioSpace
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="lg:col-span-8 lg:col-start-5">
            <h2
              id="intro-heading"
              className="text-balance font-display text-display font-normal text-ink"
            >
              A good studio does more than hold your crew.{" "}
              <em className="italic">It sets the tone for everything you make.</em>
            </h2>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Studio highlights — three image-led cards + centered CTA            */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page pt-section-sm lg:pt-section" aria-labelledby="highlights-heading">
        <SectionHeading
          id="highlights-heading"
          eyebrow="Studio highlights"
          title={
            <>
              Three rooms, <em className="italic">three ways of making.</em>
            </>
          }
          description="A daylight loft, a recording room with analog warmth and a blackout stage — each one chosen for a different kind of work."
        />

        <div className="mt-10 grid items-stretch gap-x-6 gap-y-12 md:grid-cols-3 lg:mt-12 lg:gap-x-8">
          {highlights.map(({ studio, copy }, index) => (
            <StudioHighlightCard
              key={studio.slug}
              studio={studio}
              copy={copy}
              priority={index === 0}
            />
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center text-center sm:mt-16">
          <Button asChild size="lg" className="h-12 px-7">
            <Link href="/studios">
              View More Studios
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <p className="mt-3 text-sm text-muted">
            Browse all {studios.length} spaces in the demo collection.
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Collection counts — derived from seeded data, clearly labelled      */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-page pt-section-sm lg:pt-section" aria-labelledby="collection-heading">
        <div className="overflow-hidden rounded-lg border border-line bg-paper shadow-card">
          <div className="flex flex-col gap-4 px-6 pt-8 sm:flex-row sm:items-end sm:justify-between sm:px-10 sm:pt-10 lg:px-12">
            <div>
              <p className="eyebrow flex items-center gap-3 text-muted">
                <span aria-hidden="true" className="h-px w-6 bg-current opacity-60" />
                The collection at a glance
              </p>
              <h2
                id="collection-heading"
                className="mt-4 font-display text-title font-normal text-ink"
              >
                A small collection, <em className="italic">deliberately edited.</em>
              </h2>
            </div>
            <Badge variant="outline" className="shrink-0">
              Demo collection counts
            </Badge>
          </div>

          <dl className="mx-6 mt-8 grid grid-cols-1 border-t border-line sm:mx-10 sm:grid-cols-3 lg:mx-12">
            {demoCollectionStats.map((stat, index) => (
              <div
                key={stat.label}
                className={cn(
                  "flex flex-col py-7 sm:py-9",
                  index > 0 &&
                    "border-t border-line sm:border-l sm:border-t-0 sm:pl-8 lg:pl-10",
                )}
              >
                <dt className="eyebrow text-muted">{stat.label}</dt>
                <dd className="mt-3 font-display text-5xl leading-none tracking-[-0.03em] text-ink lg:text-6xl">
                  {stat.value}
                </dd>
                <dd className="mt-2.5 text-sm leading-relaxed text-muted">{stat.detail}</dd>
              </div>
            ))}
          </dl>

          <p className="mx-6 mb-6 mt-1 flex items-start gap-2 border-t border-line pt-5 text-xs leading-relaxed text-muted sm:mx-10 lg:mx-12">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>
              These figures count the seeded demo listings used across this site. They illustrate
              the demo collection only and are not live marketplace totals.
            </span>
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Dark feature panel — for studio owners                              */}
      {/* ------------------------------------------------------------------ */}
      <section
        className="container-page pt-section-sm pb-section-sm lg:pt-section lg:pb-section"
        aria-labelledby="owners-heading"
      >
        <div className="overflow-hidden rounded-xl bg-night text-cream">
          <div className="grid lg:grid-cols-12">
            <div className="flex flex-col justify-center px-6 py-12 sm:px-10 sm:py-14 lg:col-span-6 lg:py-16 lg:pl-12 lg:pr-12 xl:pl-16 xl:pr-16">
              <p className="eyebrow flex items-center gap-3 text-night-muted">
                <span aria-hidden="true" className="h-px w-6 bg-current opacity-60" />
                For studio owners
              </p>
              <h2
                id="owners-heading"
                className="mt-5 max-w-xl text-balance font-display text-display font-normal text-cream"
              >
                Your space is a body of work.{" "}
                <em className="italic">Present it that way.</em>
              </h2>
              <p className="mt-6 max-w-lg text-lead text-night-muted">
                StudioSpace gives owners a considered place to show the room — its light, its scale,
                its character — and the practical details crews need before they get in touch.
              </p>

              <ul className="mt-9 border-t border-night-line">
                {ownerBenefits.map((benefit, index) => (
                  <li
                    key={benefit.title}
                    className="flex gap-4 border-b border-night-line py-5 sm:gap-6 sm:py-6"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 font-display text-2xl italic leading-none text-accent"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="font-display text-2xl leading-none tracking-[-0.02em] text-cream sm:text-[1.75rem]">
                        {benefit.title}
                      </h3>
                      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-night-muted">
                        {benefit.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Button asChild variant="inverse" size="lg">
                  <Link href="/studios/new">
                    List your studio
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="inverse-outline" size="lg">
                  <Link href="/how-it-works">
                    How it works
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="relative min-h-[22rem] sm:min-h-[28rem] lg:col-span-6 lg:min-h-[48rem]">
              <Image
                src="/images/feature-cinema.jpg"
                alt="A film projector cutting a bright beam of light through haze in a dark room"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-night via-night/60 to-night/10 lg:bg-gradient-to-r lg:from-night lg:via-night/5 lg:to-night/10"
              />
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-5 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8 lg:p-10">
                <div>
                  <p className="eyebrow text-cream/65">On the stage · Frame 24, Atlanta</p>
                  <p className="mt-3 max-w-md font-display text-3xl leading-[0.98] tracking-[-0.02em] text-cream sm:text-4xl">
                    Show the room. <em className="italic">Let it do the talking.</em>
                  </p>
                </div>
                <Link
                  href="/studios#studio-frame-24"
                  className="inline-flex shrink-0 items-center gap-2 self-start rounded-pill border border-cream/25 bg-night/35 px-4 py-2 text-xs font-semibold text-cream backdrop-blur-md transition-colors duration-200 hover:border-cream/60 hover:bg-cream/10 sm:self-auto"
                >
                  See Frame 24
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
