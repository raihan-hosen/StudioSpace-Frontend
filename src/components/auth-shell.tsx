import Image from "next/image";
import type { ReactNode } from "react";

interface AuthShellProps {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  children: ReactNode;
}

/**
 * Shared frame for Login and Register: the form sits on a paper panel beside a
 * cinematic studio photograph with a short member quote (hidden on small
 * screens so the form gets the full width). Rendered inside the site layout, so
 * it uses a `<div>`/`<section>` rather than a second `<main>`.
 */
export function AuthShell({ eyebrow, title, description, children }: AuthShellProps) {
  return (
    <div className="container-page py-10 sm:py-14 lg:py-20">
      <section className="grid overflow-hidden rounded-lg border border-line bg-paper shadow-card lg:grid-cols-12">
        <div className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:col-span-7 lg:px-16 lg:py-16">
          <p className="eyebrow flex items-center gap-3 text-muted">
            <span aria-hidden="true" className="h-px w-6 bg-current opacity-60" />
            {eyebrow}
          </p>
          <h1 className="mt-5 font-display text-title font-normal text-ink sm:text-display">{title}</h1>
          <p className="mt-4 max-w-md text-[1.0625rem] leading-relaxed text-muted">{description}</p>
          <div className="mt-8 max-w-md">{children}</div>
        </div>

        <div className="relative hidden lg:col-span-5 lg:block">
          <Image
            src="/images/feature-cinema.jpg"
            alt=""
            fill
            sizes="(min-width: 1024px) 34rem, 0px"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/35 to-night/20"
          />
          <figure className="absolute inset-x-0 bottom-0 p-10 text-cream">
            <p className="eyebrow text-cream/65">From the field notes</p>
            <blockquote className="mt-4 font-display text-[2.25rem] leading-[1.05] tracking-[-0.02em]">
              “The room was ready before we were. <em className="italic">That never happens.</em>”
            </blockquote>
            <figcaption className="mt-5 text-sm text-cream/75">
              Maya R. — Director, Northlight campaign
            </figcaption>
          </figure>
        </div>
      </section>
    </div>
  );
}
