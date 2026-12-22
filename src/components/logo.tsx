import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * StudioSpace brand mark: an aperture built from six shutter blades around a
 * small terracotta "spotlight" core. Used at identical dimensions in the
 * header and footer (mark 32px, wordmark 22px) so the brand reads consistently.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className={cn("size-8 shrink-0", className)}
      fill="none"
    >
      <circle cx="16" cy="16" r="10.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M24 16l-1.54 8.27M20 22.93l-7.93 2.81M12 22.93l-6.4-5.47M8 16l1.54-8.27M12 9.07l7.93-2.81M20 9.07l6.4 5.47"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="2.2" fill="#c2552d" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "font-display text-[1.375rem] leading-none tracking-[-0.02em] whitespace-nowrap",
        className,
      )}
    >
      Studio<span className="italic">Space</span>
    </span>
  );
}

interface LogoProps {
  href?: string;
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
  /** Hide the text (e.g. tight spaces) while keeping the accessible name. */
  showWordmark?: boolean;
}

/** Linked wordmark. Colour is inherited from the surrounding header/footer. */
export function Logo({
  href = "/",
  className,
  markClassName,
  wordmarkClassName,
  showWordmark = true,
}: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="StudioSpace — home"
      className={cn(
        "inline-flex shrink-0 items-center gap-2.5 rounded-sm text-current transition-opacity duration-200 hover:opacity-85",
        className,
      )}
    >
      <LogoMark className={markClassName} />
      {showWordmark ? (
        <Wordmark className={cn(showWordmark ? "" : "sr-only", wordmarkClassName)} />
      ) : (
        <span className="sr-only">StudioSpace</span>
      )}
    </Link>
  );
}
