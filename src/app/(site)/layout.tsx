import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

/**
 * Shared chrome for every public and member-facing page: sticky dark header,
 * the `#main-content` landmark targeted by the skip link, and the dark footer.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-hidden">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
