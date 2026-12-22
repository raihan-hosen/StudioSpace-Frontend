import type { Metadata } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { Toaster } from "sonner";

import { AuthProvider } from "@/components/auth-provider";
import { WishlistProvider } from "@/components/wishlist-provider";

/**
 * Runs before first paint: resolves the stored preference (or the OS setting)
 * and applies it to <html> so the correct theme's tokens are used immediately.
 */
const THEME_BOOT_SCRIPT = `(function(){try{var k="studiospace-theme";var s=localStorage.getItem(k);var d=window.matchMedia("(prefers-color-scheme: dark)").matches;var t=s==="light"||s==="dark"?s:(d?"dark":"light");var r=document.documentElement;r.dataset.theme=t;r.style.colorScheme=t;}catch(e){}})();`;

import "./globals.css";

// Type pairing: Instrument Serif carries the editorial voice (oversized
// headlines, italic accents); Manrope keeps navigation, forms and body copy
// crisp and neutral. Both are self-hosted by next/font — no runtime request to
// Google and no layout shift.
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "StudioSpace — Curated Creative & Production Studios",
    template: "%s — StudioSpace",
  },
  description:
    "StudioSpace connects creators with curated creative and production studios for photo, film, and audio work.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${instrumentSerif.variable}`}
    >
      <body className="bg-canvas font-sans text-ink antialiased">
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-cream focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-lift"
        >
          Skip to content
        </a>
        <AuthProvider>
          <WishlistProvider>{children}</WishlistProvider>
        </AuthProvider>
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
