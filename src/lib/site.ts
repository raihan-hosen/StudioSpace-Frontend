/** Static site content for the visual foundation (marketing shell + seeded studios). */

export const siteConfig = {
  name: "StudioSpace",
  tagline: "Space to make something rare.",
  description:
    "A curated marketplace for photo, film, music and post-production studios — vetted spaces, transparent pricing, and booking that stays out of your way.",
  mission:
    "We connect independent creators with extraordinary spaces — and give studio owners a calmer way to share them.",
  email: "hello@studiospace.example",
} as const;

export interface NavItem {
  label: string;
  href: string;
}

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Explore Studios", href: "/studios" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "About Us", href: "/about" },
];

export const footerQuickLinks: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Explore Studios", href: "/studios" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "About Us", href: "/about" },
  { label: "List your studio", href: "/studios/new" },
];

export const footerCategories: NavItem[] = [
  { label: "Photography Studios", href: "/studios?category=Photography" },
  { label: "Film & Video Stages", href: "/studios?category=Film+%26+Video" },
  { label: "Recording Studios", href: "/studios?category=Music+%26+Audio" },
  { label: "Post-Production Suites", href: "/studios?category=Post-Production" },
  { label: "Set & Scenic Studios", href: "/studios?category=Creative+Sets" },
];

export type SocialNetwork = "x" | "instagram" | "vimeo";

export const socialLinks: { label: string; href: string; network: SocialNetwork }[] = [
  { label: "StudioSpace on X", href: "https://x.com", network: "x" },
  { label: "StudioSpace on Instagram", href: "https://instagram.com", network: "instagram" },
  { label: "StudioSpace on Vimeo", href: "https://vimeo.com", network: "vimeo" },
];

const studioCategoryValues = [
  "Photography",
  "Film & Video",
  "Music & Audio",
  "Post-Production",
  "Creative Sets",
] as const;

export type StudioCategory = (typeof studioCategoryValues)[number];

export const studioCategories: StudioCategory[] = [...studioCategoryValues];

export function isStudioCategory(value: string | undefined | null): value is StudioCategory {
  return value !== undefined && value !== null && (studioCategoryValues as readonly string[]).includes(value);
}

export interface Studio {
  slug: string;
  name: string;
  category: StudioCategory;
  city: string;
  region: string;
  neighborhood: string;
  image: string;
  /** Hourly rate in USD. */
  price: number;
  sqft: number;
  capacity: number;
  highlight: string;
  amenities: string[];
  description: string;
}

export const studios: Studio[] = [
  {
    slug: "northlight-loft",
    name: "Northlight Loft",
    category: "Photography",
    city: "Brooklyn",
    region: "NY",
    neighborhood: "Williamsburg",
    image: "/images/studio-northlight.jpg",
    price: 85,
    sqft: 4200,
    capacity: 30,
    highlight: "Daylight cyc wall · 12 ft ceilings",
    amenities: ["Drive-in access", "Cyc wall", "Hair & makeup room", "Loading dock"],
    description:
      "A converted warehouse loft with north-facing glass, a 24 ft curved cyc wall and polished concrete floors. Built for editorial, lookbook and campaign work that needs room to breathe.",
  },
  {
    slug: "reverb-hall",
    name: "Reverb Hall",
    category: "Music & Audio",
    city: "Los Angeles",
    region: "CA",
    neighborhood: "Highland Park",
    image: "/images/studio-reverb.jpg",
    price: 120,
    sqft: 2800,
    capacity: 18,
    highlight: "Live room · Isolation booth · 32-channel console",
    amenities: ["Vintage console", "Isolation booth", "Backline rental", "Engineer optional"],
    description:
      "A warm, wood-lined live room with an adjacent iso booth and a lovingly maintained analog console. Tracking, overdubs and full-band sessions all sit comfortably here.",
  },
  {
    slug: "frame-24",
    name: "Frame 24",
    category: "Film & Video",
    city: "Atlanta",
    region: "GA",
    neighborhood: "West End",
    image: "/images/studio-frame24.jpg",
    price: 140,
    sqft: 6500,
    capacity: 60,
    highlight: "Blackout stage · 32 ft lighting grid",
    amenities: ["Blackout capable", "32 ft grip grid", "Screening room", "Freight elevator"],
    description:
      "A true blackout stage with a 32 ft lighting grid, silent HVAC and a 24-seat screening room. Crew parking and a drive-in ramp make load-in day painless.",
  },
  {
    slug: "paper-moon",
    name: "Paper Moon",
    category: "Creative Sets",
    city: "Chicago",
    region: "IL",
    neighborhood: "Pilsen",
    image: "/images/studio-papermoon.jpg",
    price: 65,
    sqft: 2100,
    capacity: 14,
    highlight: "Prop library · Paint shop · Build bay",
    amenities: ["Prop library", "Paint shop", "Build bay", "Free street parking"],
    description:
      "Part workshop, part wonderland: a flexible set studio with a working paint shop, a deep prop library and a build bay for testing ideas before the shoot day.",
  },
  {
    slug: "analog-bench",
    name: "Analog Bench",
    category: "Post-Production",
    city: "Austin",
    region: "TX",
    neighborhood: "East Austin",
    image: "/images/studio-analog.jpg",
    price: 75,
    sqft: 900,
    capacity: 4,
    highlight: "Color suite · Edit bays · Dolby Atmos",
    amenities: ["Reference-grade monitors", "Calibrated grading suite", "Fiber internet", "Client lounge"],
    description:
      "A quiet, calibrated grading suite with a client lounge and two attached edit bays. Book by the hour for finishing sessions or by the week for a full offline edit.",
  },
  {
    slug: "signal-farm",
    name: "Signal Farm",
    category: "Music & Audio",
    city: "Nashville",
    region: "TN",
    neighborhood: "Berry Hill",
    image: "/images/studio-signal.jpg",
    price: 95,
    sqft: 1600,
    capacity: 10,
    highlight: "Dolby-ready mix room · Outboard collection",
    amenities: ["Dolby Atmos ready", "Outboard rack", "Stem mixing", "Attended or unattended"],
    description:
      "A focused mix room tuned for long days: immersive monitoring, a deep outboard collection and a couch that has heard every revision.",
  },
];

export const featuredStudios = studios;

export const studioCities = Array.from(new Set(studios.map((studio) => `${studio.city}, ${studio.region}`))).sort();

/**
 * Minimum-capacity choices shared by the homepage quick-discovery strip and
 * the Explore filters. `0` means no visitor filter. These only narrow the
 * seeded listing data — they do not check live availability.
 */
export const visitorCapacityOptions = [
  { value: 0, label: "Any capacity" },
  { value: 6, label: "6+ visitors" },
  { value: 10, label: "10+ visitors" },
  { value: 20, label: "20+ visitors" },
  { value: 30, label: "30+ visitors" },
] as const;

/** Coerce a query-string value to a supported visitor capacity, or `0` for any. */
export function parseVisitorCapacity(value: string | number | undefined | null): number {
  const parsed = typeof value === "number" ? value : Number.parseInt(value ?? "", 10);
  return visitorCapacityOptions.some((option) => option.value === parsed) ? parsed : 0;
}

/** Keep only a real calendar date in `YYYY-MM-DD` form; otherwise return `""`. */
export function normalizeIsoDate(value: string | undefined | null): string {
  const trimmed = (value ?? "").trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return "";
  const parsed = new Date(`${trimmed}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === trimmed ? trimmed : "";
}

/** Format a validated `YYYY-MM-DD` date for display, e.g. `March 14, 2027`. */
export function formatPreferredDate(isoDate: string): string {
  const normalized = normalizeIsoDate(isoDate);
  if (!normalized) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${normalized}T00:00:00Z`));
}

/** Format an hourly rate for display, e.g. `$85`. */
export function formatRate(price: number): string {
  return `$${price}`;
}

/**
 * Active-route matcher for navigation. Nested routes stay highlighted for their
 * section (e.g. `/dashboard/bookings` keeps Dashboard active) except when a
 * more specific top-level route owns them (e.g. `/studios/new` is not "Explore").
 */
export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/studios" && pathname.startsWith("/studios/")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
