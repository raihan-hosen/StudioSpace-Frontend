import { SearchX } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

/** Designed 404 for malformed or missing studio ids. */
export default function StudioNotFound() {
  return (
    <div className="container-page py-16 lg:py-24">
      <div className="mx-auto flex max-w-lg flex-col items-center rounded-lg border border-dashed border-line-strong px-6 py-16 text-center">
        <span
          aria-hidden="true"
          className="inline-grid size-14 place-items-center rounded-full border border-line bg-paper text-muted"
        >
          <SearchX className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-4xl leading-none tracking-[-0.02em] text-ink">
          This studio isn&apos;t here.
        </h1>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
          The listing may have been removed, or the link is not quite right.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button asChild>
            <Link href="/studios">Explore studios</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/">Go home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
