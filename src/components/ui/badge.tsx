import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Small pill label. `glass` is designed to sit on photography (dark translucent
 * backdrop-blur), `accent` marks editorial highlights, `outline` is for filters.
 */
const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-pill px-2.5 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] transition-colors [&_svg]:pointer-events-none [&_svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-ink text-on-ink",
        secondary: "bg-canvas-deep text-ink-soft",
        outline: "border border-ink/20 text-ink-soft",
        accent: "bg-accent-soft text-accent-strong",
        glass: "border border-cream/15 bg-night/60 text-cream backdrop-blur-md",
        success: "bg-success/12 text-success",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
