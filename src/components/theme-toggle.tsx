"use client";

import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

const STORAGE_KEY = "studiospace-theme";

function toggleTheme(): void {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  root.style.colorScheme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Private mode / storage disabled: the theme still applies for this page.
  }
}

/**
 * Light/dark switch. The resolved theme is stored on `<html data-theme>`, set by
 * the boot script in the root layout before first paint, so there is no flash
 * and this button needs no hydration-sensitive state.
 */
export function ThemeToggle() {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label="Toggle color theme"
      title="Toggle color theme"
      className="text-cream hover:bg-cream/10 hover:text-cream"
    >
      <Moon className="theme-icon-light size-5" aria-hidden="true" />
      <Sun className="theme-icon-dark size-5" aria-hidden="true" />
    </Button>
  );
}
