import { cn } from "@/lib/utils";

/** Up to two initials from a display name (falls back to "SS"). */
export function initialsOf(name: string): string {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return initials || "SS";
}

interface UserAvatarProps {
  name: string;
  src?: string | null;
  className?: string;
}

/** Circular avatar: the user's photo when set, otherwise serif initials. */
export function UserAvatar({ name, src, className }: UserAvatarProps) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- user-provided remote URL; no Next image host allowlist needed
      <img
        src={src}
        alt=""
        width={32}
        height={32}
        referrerPolicy="no-referrer"
        className={cn("size-8 shrink-0 rounded-full object-cover", className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft font-display text-sm leading-none text-accent-strong",
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}
