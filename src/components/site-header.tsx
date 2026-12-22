"use client";

import { ChevronDown, LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { Logo } from "@/components/logo";
import { MobileNav } from "@/components/mobile-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { accountMenu } from "@/lib/account-menu";
import { isNavActive, mainNav } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Sticky, auth-aware primary header.
 *
 * - Charcoal/near-black bar with compact logo + navigation and an active-route
 *   underline (`aria-current="page"`).
 * - Logged out: Login + Register. Logged in: avatar + dropdown (Dashboard, Add
 *   New Studio, My Studio Listings, My Bookings, Logout).
 * - Auth actions stay in the bar at every width (compact on phones); only the
 *   four section links collapse into the `MobileNav` sheet below `lg`.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const { status, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <header className="sticky top-0 z-40 bg-night text-cream">
      <div className="container-page flex h-16 items-center justify-between gap-2 sm:gap-4 lg:h-[4.5rem] lg:gap-8">
        {/* Wordmark hides only on ultra-narrow phones (<360px) so the auth
            buttons and menu trigger always fit on one line. */}
        <Logo wordmarkClassName="max-[359px]:hidden" />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {mainNav.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex py-2 text-[0.8125rem] font-medium tracking-[0.01em] transition-colors duration-200",
                      active ? "text-cream" : "text-night-muted hover:text-cream",
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-0 -bottom-0.5 h-px origin-left bg-cream transition-transform duration-300",
                        active ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2 lg:gap-2.5">
          <ThemeToggle />

          {status === "loading" ? (
            <Skeleton className="h-9 w-[7.5rem] rounded-pill bg-cream/10 sm:w-36 lg:w-28" />
          ) : status === "authenticated" && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={`Account menu for ${user.name}`}
                  className="inline-flex items-center gap-2 rounded-pill border border-cream/15 bg-cream/[0.04] py-1 pl-1 pr-2 text-cream transition-colors duration-200 hover:border-cream/35 hover:bg-cream/10 sm:pr-2.5"
                >
                  <UserAvatar name={user.name} src={user.avatarUrl} className="size-7" />
                  <span className="hidden max-w-[8.5rem] truncate text-[0.8125rem] font-medium sm:inline">
                    {user.name.split(/\s+/)[0]}
                  </span>
                  <ChevronDown className="size-3.5 text-night-muted" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel className="flex flex-col gap-0.5">
                  <span className="truncate text-sm font-semibold">{user.name}</span>
                  <span className="truncate text-xs font-normal text-muted">{user.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  {accountMenu.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link href={item.href}>
                        <item.icon aria-hidden="true" />
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => {
                    void logout().catch(() => undefined);
                  }}
                >
                  <LogOut aria-hidden="true" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-1 sm:gap-1.5">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="h-9 px-2.5 text-[0.8125rem] text-cream hover:bg-cream/10 hover:text-cream sm:px-3.5"
              >
                <Link href="/login">Login</Link>
              </Button>
              <Button
                asChild
                variant="inverse"
                size="sm"
                className="h-9 px-3 text-[0.8125rem] sm:px-3.5"
              >
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}

          <Button
            ref={menuButtonRef}
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className="-mr-1.5 text-cream hover:bg-cream/10 hover:text-cream sm:-mr-2 lg:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </Button>
        </div>
      </div>
      <MobileNav open={mobileOpen} onOpenChange={setMobileOpen} triggerRef={menuButtonRef} />
    </header>
  );
}
