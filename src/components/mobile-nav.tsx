"use client";

import { LogOut, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type RefObject } from "react";

import { useAuth } from "@/components/auth-provider";
import { Logo } from "@/components/logo";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { accountMenu } from "@/lib/account-menu";
import { isNavActive, mainNav } from "@/lib/site";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The header's menu button, so focus returns to it when the sheet closes. */
  triggerRef?: RefObject<HTMLButtonElement | null>;
}

/**
 * Mobile navigation sheet (below `lg`). Built on Radix Dialog: focus is trapped
 * inside, Escape and overlay click close it, and the trigger gets
 * `aria-expanded` from Radix. It also closes whenever the route changes so a
 * link tap never leaves the sheet hanging open.
 */
export function MobileNav({ open, onOpenChange, triggerRef }: MobileNavProps) {
  const pathname = usePathname();
  const { status, user, logout } = useAuth();

  // Close after navigation (pathname change) — covers links inside the sheet
  // and browser back/forward while the menu is open. `onOpenChange` is the
  // parent's stable state setter, so this only fires when the route changes.
  useEffect(() => {
    onOpenChange(false);
  }, [pathname, onOpenChange]);

  const close = () => onOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        // The sheet is opened by the header's own button (not a Dialog.Trigger),
        // so hand focus back to it explicitly on close (Escape, overlay or link).
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          triggerRef?.current?.focus();
        }}
        className="inset-y-0 left-0 top-0 h-dvh w-[min(23rem,90vw)] max-w-none translate-x-0 translate-y-0 grid-rows-[auto_1fr_auto] gap-0 overflow-hidden rounded-none border-0 border-r border-night-line bg-night p-0 text-cream shadow-float duration-300 data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left"
      >
        <DialogTitle className="sr-only">Site menu</DialogTitle>
        <DialogDescription className="sr-only">
          Jump to a page, sign in, or manage your StudioSpace account.
        </DialogDescription>

        <div className="flex h-16 items-center justify-between border-b border-night-line px-5">
          <Logo />
          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close menu"
              className="text-cream hover:bg-cream/10 hover:text-cream"
            >
              <X aria-hidden="true" />
            </Button>
          </DialogClose>
        </div>

        <nav aria-label="Mobile" className="overflow-y-auto px-5 py-4">
          <ul className="flex flex-col">
            {mainNav.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <li key={item.href} className="border-b border-night-line last:border-b-0">
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between gap-4 py-3.5 font-display text-[2rem] leading-none tracking-[-0.02em] transition-colors",
                      active ? "text-cream" : "text-night-muted hover:text-cream",
                    )}
                  >
                    {item.label}
                    {active ? (
                      <span aria-hidden="true" className="mr-1 size-1.5 rounded-full bg-accent" />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-night-line px-5 py-5">
          {status === "loading" ? (
            <p className="text-sm text-night-muted" role="status" aria-live="polite">
              Checking your session…
            </p>
          ) : status === "authenticated" && user ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <UserAvatar
                  name={user.name}
                  src={user.avatarUrl}
                  className="size-10 bg-cream/10 text-base"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-cream">{user.name}</p>
                  <p className="truncate text-xs text-night-muted">{user.email}</p>
                </div>
              </div>
              <ul className="flex flex-col gap-1">
                {accountMenu.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={close}
                      className="flex items-center gap-3 rounded-md px-2 py-2.5 text-sm text-cream/90 transition-colors hover:bg-cream/10 hover:text-cream"
                    >
                      <item.icon className="size-4 text-night-muted" aria-hidden="true" />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <Button
                variant="inverse-outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  close();
                  void logout().catch(() => undefined);
                }}
              >
                <LogOut aria-hidden="true" />
                Log out
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Button asChild variant="inverse-outline" size="default">
                <Link href="/login" onClick={close}>
                  Login
                </Link>
              </Button>
              <Button asChild variant="inverse" size="default">
                <Link href="/register" onClick={close}>
                  Register
                </Link>
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
