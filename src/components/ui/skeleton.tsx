import * as React from "react";

import { cn } from "@/lib/utils";

/** Loading placeholder; announce loading in text next to it for screen readers. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-ink/10", className)}
      {...props}
    />
  );
}

export { Skeleton };
