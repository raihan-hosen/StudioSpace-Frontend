import * as React from "react";

import { cn } from "@/lib/utils";

/** Text input. Focus ring comes from the global `:focus-visible` rule. */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-11 w-full min-w-0 rounded-md border border-line-strong/70 bg-paper px-3.5 py-2 text-sm text-ink transition-colors duration-200",
        "placeholder:text-muted/65",
        "hover:border-line-strong focus-visible:border-ink",
        "aria-invalid:border-danger",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-ink",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
