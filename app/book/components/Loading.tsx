import { Skeleton } from "@/app/components/ui/extra";

/** Skeleton cards with the same layout as a provider card. */
export default function Loading({
  children,
  count = 4,
}: {
  children?: React.ReactNode;
  count?: number;
}) {
  return (
    <div
      className="min-w-0 flex-1 space-y-3"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">{children ?? "Loading..."}</span>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="flex flex-col gap-4 rounded-md border border-border bg-surface p-4 sm:flex-row sm:items-center"
        >
          <Skeleton className="h-14 w-14 shrink-0" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-8 w-24 shrink-0" />
        </div>
      ))}
    </div>
  );
}
