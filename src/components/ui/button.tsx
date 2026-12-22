import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * StudioSpace button — minimal monochrome controls with a restrained 6px radius.
 * `default` is solid ink on paper; `inverse` is the cream-on-dark counterpart
 * used inside the dark feature panel, footer and navbar.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold tracking-[-0.005em] transition-[background-color,border-color,color,opacity,transform] duration-200 select-none active:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-ink text-on-ink hover:bg-ink-soft",
        outline: "border border-ink/20 bg-transparent text-ink hover:border-ink/50 hover:bg-ink/[0.05]",
        secondary: "border border-line bg-paper text-ink hover:border-line-strong hover:bg-canvas",
        ghost: "text-ink hover:bg-ink/[0.06]",
        link: "h-auto rounded-none px-0 text-ink underline-offset-4 hover:underline",
        inverse: "bg-cream text-night hover:bg-white",
        "inverse-outline": "border border-cream/25 text-cream hover:border-cream/60 hover:bg-cream/10",
        destructive: "bg-danger text-on-ink hover:bg-danger/90",
        google: "border border-line-strong/70 bg-paper text-ink hover:border-line-strong hover:bg-canvas",
      },
      size: {
        sm: "h-9 px-3.5 text-[0.8125rem]",
        default: "h-11 px-5",
        lg: "h-12 px-6 text-[0.9375rem]",
        icon: "size-10",
        "icon-sm": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
