import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: ReactNode;
  action?: ReactNode;
}

/** Calm empty state for dashboard lists and zero-result views. */
export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-dashed border-line-strong bg-paper/60 px-6 py-14 text-center sm:py-16">
      <span
        aria-hidden="true"
        className="inline-grid size-12 place-items-center rounded-full border border-line bg-paper text-muted"
      >
        <Icon className="size-5" />
      </span>
      <h3 className="mt-5 max-w-lg font-display text-3xl leading-[1.05] tracking-[-0.02em] text-ink">
        {title}
      </h3>
      <p className="mt-3 max-w-md text-[0.9375rem] leading-relaxed text-muted">{description}</p>
      {action ? <div className="mt-7 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  );
}
