import {
  Building2,
  CalendarCheck,
  LayoutDashboard,
  PlusCircle,
  type LucideIcon,
} from "lucide-react";

export interface AccountMenuItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

/** Links shown in the logged-in navbar dropdown and the mobile menu. */
export const accountMenu: AccountMenuItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Add New Studio", href: "/add-studio", icon: PlusCircle },
  { label: "My Studio Listings", href: "/dashboard/studios", icon: Building2 },
  { label: "My Bookings", href: "/dashboard/bookings", icon: CalendarCheck },
];
