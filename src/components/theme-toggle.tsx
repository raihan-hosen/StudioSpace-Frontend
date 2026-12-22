/**
 * Theme control — UI hook point only.
 *
 * No ThemeProvider is mounted yet (prompt 15 owns that). The header renders
 * `<ThemeToggle />` in its action cluster; until the provider lands this slot
 * renders nothing, so no dead control is exposed to users. In prompt 15:
 *   1. mount the provider in `app/layout.tsx` and add `data-theme` token
 *      overrides in `globals.css` (see the "Theme hook" comment),
 *   2. replace the body of this component with the real toggle button
 *      (aria-label "Switch to dark theme" / "Switch to light theme").
 */
export function ThemeToggle() {
  return null;
}
