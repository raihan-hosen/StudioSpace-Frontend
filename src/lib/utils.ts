import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge only knows Tailwind's stock names, so StudioSpace's token
 * utilities (`text-display`, `text-ink`, `rounded-pill`, `shadow-card`,
 * `py-section`, …) must be registered or it would treat e.g. `text-display`
 * and `text-ink` as the same "text" group and silently drop the font size.
 * Keep these lists in sync with `@theme` in `globals.css`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["hero", "display", "title", "subtitle", "lead", "label"],
      color: [
        "canvas",
        "canvas-deep",
        "paper",
        "ink",
        "ink-soft",
        "muted",
        "line",
        "line-strong",
        "night",
        "night-soft",
        "night-line",
        "night-muted",
        "cream",
        "accent",
        "accent-strong",
        "accent-soft",
        "danger",
        "success",
      ],
      radius: ["xs", "sm", "md", "lg", "xl", "2xl", "pill"],
      shadow: ["card", "lift", "float"],
      font: ["display"],
      spacing: ["section", "section-sm"],
    },
  },
});

/** Merge conditional class names and de-duplicate conflicting Tailwind utilities. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
