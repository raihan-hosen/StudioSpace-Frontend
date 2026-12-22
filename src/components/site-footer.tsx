import Link from "next/link";

import { Logo } from "@/components/logo";
import { NewsletterForm } from "@/components/newsletter-form";
import { SocialIcon } from "@/components/social-icon";
import {
  footerCategories,
  footerQuickLinks,
  siteConfig,
  socialLinks,
} from "@/lib/site";

/**
 * Shared dark footer: mission statement, newsletter, quick links, popular
 * categories and social links. Reuses the same `<Logo />` dimensions as the
 * header so the brand bookends the page consistently.
 */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-night text-cream">
      <div className="container-page pt-16 pb-8 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Mission + newsletter */}
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-6 max-w-md font-display text-[1.75rem] leading-[1.15] tracking-[-0.015em] text-cream sm:text-[2rem]">
              {siteConfig.mission}
            </p>
            <div className="mt-8">
              <NewsletterForm />
            </div>
          </div>

          {/* Quick links */}
          <nav aria-label="Quick links" className="lg:col-span-2 lg:col-start-6">
            <h2 className="eyebrow text-night-muted">Quick links</h2>
            <ul className="mt-5 flex flex-col gap-3 text-sm">
              {footerQuickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-cream/85 underline-offset-4 transition-colors duration-200 hover:text-cream hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Popular categories */}
          <nav aria-label="Popular categories" className="lg:col-span-3">
            <h2 className="eyebrow text-night-muted">Popular categories</h2>
            <ul className="mt-5 flex flex-col gap-3 text-sm">
              {footerCategories.map((category) => (
                <li key={category.href}>
                  <Link
                    href={category.href}
                    className="text-cream/85 underline-offset-4 transition-colors duration-200 hover:text-cream hover:underline"
                  >
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Social */}
          <div className="lg:col-span-2 lg:col-start-11">
            <h2 className="eyebrow text-night-muted">Follow</h2>
            <ul className="mt-5 flex flex-col gap-3 text-sm">
              {socialLinks.map((social) => (
                <li key={social.network}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.label} (opens in a new tab)`}
                    className="group inline-flex items-center gap-2.5 text-cream/85 underline-offset-4 transition-colors duration-200 hover:text-cream hover:underline"
                  >
                    <span className="inline-grid size-8 place-items-center rounded-full border border-cream/15 transition-colors duration-200 group-hover:border-cream/40">
                      <SocialIcon network={social.network} className="size-3.5" />
                    </span>
                    {social.network === "x" ? "X" : social.network === "instagram" ? "Instagram" : "Vimeo"}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col gap-4 border-t border-night-line pt-6 text-xs text-night-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} StudioSpace. All rights reserved.</p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <li>
              <a href={`mailto:${siteConfig.email}`} className="underline-offset-4 hover:text-cream hover:underline">
                {siteConfig.email}
              </a>
            </li>
            <li>
              <Link href="/about" className="underline-offset-4 hover:text-cream hover:underline">
                Our mission
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="underline-offset-4 hover:text-cream hover:underline">
                How it works
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
