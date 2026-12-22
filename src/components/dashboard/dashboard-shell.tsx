"use client";

import {
  Building2,
  CalendarCheck,
  Heart,
  LayoutDashboard,
  Menu,
  PlusCircle,
  Search,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { RequireAuth } from "@/components/require-auth";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/components/auth-provider";
import { cn } from "@/lib/utils";

interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const dashboardNav: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Listings", href: "/my-listings", icon: Building2 },
  { label: "My Bookings", href: "/my-bookings", icon: CalendarCheck },
  { label: "Saved Studios", href: "/saved-studios", icon: Heart },
  { label: "Add New Studio", href: "/add-studio", icon: PlusCircle },
  { label: "Explore Studios", href: "/studios", icon: Search },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className="flex flex-col gap-1">
      {dashboardNav.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-ink text-on-ink"
                  : "text-ink-soft hover:bg-ink/[0.06] hover:text-ink",
              )}
            >
              <item.icon className="size-4 shrink-0" aria-hidden="true" />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ProfileMini() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="flex items-center gap-3 border-b border-line px-3 pb-5">
      <UserAvatar name={user.name} src={user.avatarUrl} className="size-10 text-sm" />
      <div className="min-w-0">
        <p className="truncate font-semibold text-ink">{user.name}</p>
        <p className="truncate text-xs text-muted">{user.email}</p>
      </div>
    </div>
  );
}

/**
 * Protected dashboard chrome: sidebar on desktop, dialog drawer on mobile.
 * `RequireAuth` restores the HTTPOnly session before rendering, so a direct URL
 * refresh behaves exactly like client-side navigation.
 */
export function DashboardShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <RequireAuth>
      <div className="container-page py-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
          <aside className="hidden lg:block" aria-label="Dashboard navigation">
            <div className="sticky top-24 flex flex-col gap-5 rounded-lg border border-line bg-paper p-4 shadow-card">
              <ProfileMini />
              <nav aria-label="Dashboard">
                <NavLinks />
              </nav>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-6 flex items-center justify-between gap-3 lg:hidden">
              <p className="eyebrow text-muted">Dashboard</p>
              <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
                <DialogTrigger asChild>
                  <Button type="button" variant="outline" size="sm">
                    <Menu aria-hidden="true" />
                    Menu
                  </Button>
                </DialogTrigger>
                <DialogContent className="inset-y-0 left-0 top-0 h-dvh w-[min(20rem,88vw)] max-w-none translate-x-0 translate-y-0 grid-rows-[auto_1fr] gap-0 overflow-y-auto rounded-none border-0 border-r border-line bg-paper p-0 data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left">
                  <DialogHeader className="border-b border-line p-4">
                    <DialogTitle className="font-display text-3xl">Dashboard</DialogTitle>
                    <DialogDescription className="sr-only">
                      Navigate between your dashboard sections.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="flex flex-col gap-5 p-4">
                    <ProfileMini />
                    <nav aria-label="Dashboard mobile">
                      <NavLinks onNavigate={() => setMobileOpen(false)} />
                    </nav>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {children}
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
