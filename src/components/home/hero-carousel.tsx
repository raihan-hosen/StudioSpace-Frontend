"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FocusEvent } from "react";
import { A11y, Autoplay, EffectFade, Keyboard } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperClass } from "swiper/types";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import "swiper/css";
import "swiper/css/effect-fade";

interface HeroScene {
  image: string;
  alt: string;
  studio: string;
  meta: string;
  imageClassName: string;
}

const scenes: HeroScene[] = [
  {
    image: "/images/hero-studio.jpg",
    alt: "Sunlit creative studio with a concrete ceiling, floor-to-ceiling windows and a long communal table",
    studio: "Northlight Loft",
    meta: "Photography · Williamsburg, Brooklyn",
    imageClassName: "object-[56%_55%] sm:object-center",
  },
  {
    image: "/images/studio-frame24.jpg",
    alt: "Rows of red velvet seats facing a dark screen inside a blackout screening room",
    studio: "Frame 24",
    meta: "Film & Video · West End, Atlanta",
    imageClassName: "object-[50%_62%] sm:object-center",
  },
  {
    image: "/images/studio-reverb.jpg",
    alt: "Recording studio control room with an analog console, studio monitors and guitars mounted on the wall",
    studio: "Reverb Hall",
    meta: "Music & Audio · Highland Park, Los Angeles",
    imageClassName: "object-[60%_55%] sm:object-center",
  },
];

type PlayIntent = "auto" | "playing" | "paused";

const AUTOPLAY_DELAY_MS = 6500;

/**
 * Cinematic hero card. Swiper fades between three studio scenes while the
 * headline, value proposition and discovery strip stay anchored and stable.
 *
 * Autoplay is opt-in after mount and only runs while the card is not hovered
 * or focused and the tab is visible. `prefers-reduced-motion` disables it
 * entirely and removes the slide transition; visitors can always step through
 * scenes with the previous, next and scene buttons.
 */
export function HeroCarousel() {
  const swiperRef = useRef<SwiperClass | null>(null);
  const [swiperReady, setSwiperReady] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [playIntent, setPlayIntent] = useState<PlayIntent>("auto");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);

  const activeScene = scenes[activeIndex] ?? scenes[0];

  const shouldAutoplay =
    !reducedMotion &&
    !pageHidden &&
    (playIntent === "playing" || (playIntent === "auto" && !hovered && !focused));

  const handleSwiper = useCallback((swiper: SwiperClass) => {
    swiperRef.current = swiper;
    setSwiperReady(true);
  }, []);

  // Track the visitor's motion preference, including live OS-level changes.
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener("change", syncPreference);
    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

  // Pause autoplay while the tab is in the background.
  useEffect(() => {
    const syncVisibility = () => setPageHidden(document.hidden);
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  // Swiper's autoplay module is controlled manually so reduced-motion users
  // never get a single automatic advance, even for a fraction of a second.
  useEffect(() => {
    const swiper = swiperRef.current;
    if (!swiperReady || !swiper) return;

    if (typeof swiper.params.autoplay === "object") {
      swiper.params.autoplay.delay = AUTOPLAY_DELAY_MS;
    }

    if (shouldAutoplay) {
      swiper.autoplay.start();
    } else {
      swiper.autoplay.stop();
    }
  }, [shouldAutoplay, swiperReady]);

  function step(direction: "prev" | "next"): void {
    const swiper = swiperRef.current;
    if (!swiper) return;

    if (direction === "prev") {
      swiper.slidePrev();
    } else {
      swiper.slideNext();
    }

    // Restart the countdown after a manual step if autoplay is currently allowed.
    if (shouldAutoplay) {
      swiper.autoplay.stop();
      swiper.autoplay.start();
    }
  }

  function goToScene(index: number): void {
    const swiper = swiperRef.current;
    if (!swiper) return;

    swiper.slideToLoop(index);

    if (shouldAutoplay) {
      swiper.autoplay.stop();
      swiper.autoplay.start();
    }
  }

  function toggleAutoplay(): void {
    setPlayIntent(shouldAutoplay ? "paused" : "playing");
  }

  function handleMouseEnter(): void {
    setHovered(true);
  }

  function handleMouseLeave(): void {
    setHovered(false);
  }

  function handleFocus(): void {
    setFocused(true);
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>): void {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocused(false);
    }
  }

  return (
    <div
      className="relative isolate overflow-hidden rounded-xl bg-night text-cream shadow-float"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocusCapture={handleFocus}
      onBlurCapture={handleBlur}
    >
      {/* Scene layer */}
      <div className="absolute inset-0">
        <Swiper
          modules={[A11y, Autoplay, EffectFade, Keyboard]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          loop
          speed={reducedMotion ? 0 : 1100}
          autoplay={false}
          keyboard={{ enabled: true, onlyInViewport: true }}
          a11y={{
            enabled: true,
            containerMessage: "Featured studio scenes",
            containerRoleDescriptionMessage: "carousel",
            itemRoleDescriptionMessage: "studio scene",
          }}
          onSwiper={handleSwiper}
          onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
          className="absolute inset-0 h-full w-full"
        >
          {scenes.map((scene, index) => (
            <SwiperSlide key={scene.image} className="h-full w-full">
              <div className="relative h-full w-full">
                <Image
                  src={scene.image}
                  alt={scene.alt}
                  fill
                  priority={index === 0}
                  draggable={false}
                  sizes="(min-width: 1344px) 1248px, 100vw"
                  className={cn("select-none object-cover", scene.imageClassName)}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Darkening layers keep the serif headline and controls legible over every scene. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-[linear-gradient(180deg,rgba(12,11,9,0.58)_0%,rgba(12,11,9,0.18)_28%,rgba(12,11,9,0.38)_54%,rgba(12,11,9,0.94)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-[linear-gradient(100deg,rgba(12,11,9,0.62)_0%,rgba(12,11,9,0.1)_58%,rgba(12,11,9,0)_100%)]"
      />

      {/* Foreground content — pointer events pass through non-interactive areas so
          visitors can also swipe or drag the scenes directly. */}
      <div className="pointer-events-none relative z-10 flex min-h-[37rem] flex-col sm:min-h-[41rem] lg:min-h-[38rem] xl:min-h-[42rem]">
        <div className="flex items-center justify-between gap-4 px-5 pt-5 sm:px-8 sm:pt-7 lg:px-12 lg:pt-9">
          <p className="eyebrow flex items-center gap-3 text-cream/85">
            <span aria-hidden="true" className="h-px w-6 bg-current opacity-60" />
            Curated creative &amp; production studios
          </p>
          <p className="eyebrow hidden text-cream/60 sm:block">Photo · Film · Music · Post</p>
        </div>

        <div className="flex flex-1 flex-col justify-end px-5 pb-6 pt-16 sm:px-8 sm:pb-9 lg:px-12 lg:pb-10">
          <div className="max-w-5xl">
            <h1
              id="hero-heading"
              className="text-balance font-display text-hero font-normal text-cream"
            >
              Find your <em className="italic">StudioSpace.</em>
            </h1>
            <p className="mt-6 max-w-xl text-[0.975rem] leading-relaxed text-cream/80 sm:text-lead">
              From daylight lofts to blackout stages and recording rooms, discover creative
              studios with clear hourly rates and the details you need to plan the day.
            </p>
            <div className="pointer-events-auto mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
              <Button asChild variant="inverse" size="lg">
                <Link href="/studios">
                  Explore studios
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="inverse-outline" size="lg">
                <Link href="/studios/new">List your studio</Link>
              </Button>
            </div>
          </div>

          {/* Active scene caption + controls */}
          <div className="pointer-events-auto mt-9 flex flex-col gap-5 border-t border-cream/15 pt-5 sm:mt-10 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
            <div className="min-w-0" aria-live="polite" aria-atomic="true">
              <p className="eyebrow text-cream/55">
                Scene {String(activeIndex + 1).padStart(2, "0")} / {String(scenes.length).padStart(2, "0")}
              </p>
              <p className="mt-2 truncate font-display text-[1.75rem] leading-none tracking-[-0.02em] text-cream sm:text-3xl">
                {activeScene.studio}
              </p>
              <p className="mt-1.5 truncate text-sm text-cream/65">{activeScene.meta}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
              {/* Scene picker */}
              <div className="mr-1 flex items-center" role="group" aria-label="Choose a studio scene">
                {scenes.map((scene, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={scene.image}
                      type="button"
                      onClick={() => goToScene(index)}
                      aria-label={`Show scene ${index + 1}: ${scene.studio}, ${scene.meta}`}
                      aria-current={isActive ? "true" : undefined}
                      className="group grid h-11 w-7 place-items-center rounded-sm"
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "block h-0.5 rounded-pill transition-[width,background-color] duration-300",
                          isActive
                            ? "w-5 bg-cream"
                            : "w-2.5 bg-cream/35 group-hover:bg-cream/75",
                        )}
                      />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => step("prev")}
                aria-label="Previous studio scene"
                className="inline-grid size-10 place-items-center rounded-full border border-cream/25 text-cream transition-colors duration-200 hover:border-cream/70 hover:bg-cream/10"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => step("next")}
                aria-label="Next studio scene"
                className="inline-grid size-10 place-items-center rounded-full border border-cream/25 text-cream transition-colors duration-200 hover:border-cream/70 hover:bg-cream/10"
              >
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>

              {reducedMotion ? (
                <span className="ml-1 inline-flex h-10 items-center gap-2 rounded-pill px-2 text-xs font-medium text-cream/65">
                  <Pause className="size-3.5" aria-hidden="true" />
                  Autoplay off
                </span>
              ) : (
                <button
                  type="button"
                  onClick={toggleAutoplay}
                  aria-label={shouldAutoplay ? "Pause slideshow" : "Play slideshow"}
                  className="ml-1 inline-grid size-10 place-items-center rounded-full bg-cream text-night transition-colors duration-200 hover:bg-white"
                >
                  {shouldAutoplay ? (
                    <Pause className="size-3.5 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="size-3.5 translate-x-px fill-current" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
