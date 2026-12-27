import { PageContainer } from "@/app/components/ui/PageContainer";
import { Panel } from "@/app/components/ui/ui";
import { Skeleton } from "@/app/components/ui/extra";

/** The provider header: cover, logo on its edge, name and Book button, then the facts row. */
function HeaderSkeleton() {
  return (
    <Panel className="overflow-hidden">
      <Skeleton className="h-32 rounded-none sm:h-44" />
      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
            {/* The outer box hides the cover behind the pulsing logo */}
            <div className="relative -mt-12 h-24 w-24 shrink-0 rounded-md bg-surface ring-4 ring-surface sm:h-28 sm:w-28">
              <Skeleton className="h-full w-full" />
            </div>
            <div className="flex flex-col">
              <Skeleton className="my-1.5 h-5 w-52" />
              <Skeleton className="mt-1.5 mb-1 h-3 w-28" />
            </div>
          </div>
          <Skeleton className="h-9 w-44 shrink-0" />
        </div>
        <div className="mt-4 flex min-h-[43px] flex-wrap items-center gap-x-5 gap-y-2 border-t border-border-muted pt-4">
          <Skeleton className="my-1 h-3 w-40" />
          <Skeleton className="my-1 h-3 w-32" />
          {/* The next free time sits on its own line on phones */}
          <div className="flex w-full flex-col sm:w-64">
            <Skeleton className="my-1 h-3 w-28 sm:w-full" />
            <Skeleton className="my-1 h-3 w-52 sm:hidden" />
          </div>
        </div>
      </div>
    </Panel>
  );
}

/** A titled panel. With no rows it holds one line of text. */
function SectionSkeleton({ rows = 0 }: { rows?: number }) {
  return (
    <Panel>
      <div className="flex h-11 items-center border-b border-border px-4">
        <Skeleton className="h-3 w-20" />
      </div>
      <div className="space-y-5 px-4 py-5">
        {rows === 0 && <Skeleton className="h-3.5 w-96 max-w-full" />}
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3.5 w-36" />
            <Skeleton className="h-3 w-64 max-w-full" />
          </div>
        ))}
      </div>
    </Panel>
  );
}

export default function ProviderLoading() {
  return (
    <PageContainer>
      <div role="status" aria-busy="true">
        <span className="sr-only">Loading provider...</span>
        <Skeleton className="mb-4 h-8 w-40" />
        <div className="space-y-4">
          <HeaderSkeleton />
          <SectionSkeleton />
          <SectionSkeleton rows={3} />
          <SectionSkeleton rows={2} />
        </div>
      </div>
    </PageContainer>
  );
}
