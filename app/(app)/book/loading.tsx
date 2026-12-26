import PageSkeleton from "@/app/(app)/components/PageSkeleton";
import { Panel } from "@/app/components/ui/ui";
import { Skeleton } from "@/app/components/ui/extra";
import Loading from "./components/Loading";

/** The specialist finder: badge and title, one line of text, then the input and its button. */
function FinderSkeleton() {
  return (
    <Panel className="mb-5 flex flex-col p-5">
      <div className="mb-1 flex h-6 items-center gap-2">
        <Skeleton className="h-5 w-10" />
        <Skeleton className="h-4 w-44" />
      </div>
      <Skeleton className="my-1 h-3 w-96 max-w-full" />
      {/* The text wraps to a second line on phones */}
      <Skeleton className="my-1 h-3 w-24 sm:hidden" />
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Skeleton className="h-9 w-full sm:flex-1" />
        <Skeleton className="h-9 w-full sm:w-32" />
      </div>
    </Panel>
  );
}

/** The filter panel. The profession list starts closed below the desktop width. */
function FiltersSkeleton() {
  return (
    <Panel className="lg:w-60 lg:shrink-0">
      <div className="flex h-11 items-center border-b border-border px-4">
        <Skeleton className="h-3 w-16" />
      </div>
      <div className="flex h-10 items-center px-4">
        <Skeleton className="h-3.5 w-24" />
      </div>
      <div className="hidden h-80 overflow-hidden p-1.5 lg:block">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="flex h-8 items-center pl-8">
            <Skeleton className={i % 3 === 0 ? "h-3 w-20" : "h-3 w-28"} />
          </div>
        ))}
      </div>
    </Panel>
  );
}

export default function BookLoading() {
  return (
    <PageSkeleton>
      <FinderSkeleton />
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <FiltersSkeleton />
        <div className="min-w-0 flex-1">
          <Skeleton className="mb-4 h-8 w-48" />
          <Loading>Loading providers...</Loading>
          <div className="mt-4 flex h-7 items-center justify-between">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-7 w-40" />
          </div>
        </div>
      </div>
    </PageSkeleton>
  );
}
