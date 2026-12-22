import { Skeleton } from "@/components/ui/skeleton";

type Variant = "home" | "grid" | "detail" | "dashboard" | "list";

/** Branded, layout-matched route loading state (announced to screen readers). */
export function PageSkeleton({
  label = "Loading page…",
  variant = "grid",
}: {
  label?: string;
  variant?: Variant;
}) {
  return (
    <div className="container-page py-12 lg:py-20" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>

      {variant === "home" ? (
        <div aria-hidden="true" className="flex flex-col gap-8">
          <Skeleton className="h-[26rem] w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-80 rounded-lg" />
            ))}
          </div>
        </div>
      ) : variant === "detail" ? (
        <div aria-hidden="true" className="grid gap-10 lg:grid-cols-[1fr_22rem]">
          <div className="flex flex-col gap-4">
            <Skeleton className="aspect-[16/10] w-full rounded-lg" />
            <Skeleton className="mt-4 h-10 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-48 w-full rounded-lg" />
          </div>
          <Skeleton className="h-72 w-full rounded-lg" />
        </div>
      ) : variant === "dashboard" ? (
        <div aria-hidden="true" className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <Skeleton className="hidden h-80 rounded-lg lg:block" />
          <div className="flex flex-col gap-6">
            <Skeleton className="h-16 w-2/3 max-w-xl" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-40 rounded-lg" />
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-12">
              <Skeleton className="h-80 rounded-lg lg:col-span-7" />
              <Skeleton className="h-80 rounded-lg lg:col-span-5" />
            </div>
          </div>
        </div>
      ) : variant === "list" ? (
        <div aria-hidden="true" className="flex flex-col gap-6">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-12 w-2/3 max-w-lg" />
          <div className="flex flex-col gap-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-36 w-full rounded-lg" />
            ))}
          </div>
        </div>
      ) : (
        <div aria-hidden="true" className="flex flex-col gap-6">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-12 w-2/3 max-w-xl" />
          <Skeleton className="h-4 w-1/3 max-w-sm" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="overflow-hidden rounded-lg border border-line bg-paper">
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="flex flex-col gap-3 p-5">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
