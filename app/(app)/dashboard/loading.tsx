import PageSkeleton, { PanelSkeleton } from "@/app/(app)/components/PageSkeleton";

export default function DashboardLoading() {
  return (
    <PageSkeleton>
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <PanelSkeleton key={i} className="h-24" />
        ))}
      </div>
      <PanelSkeleton className="h-80" />
      <PanelSkeleton className="mt-6 h-60" />
    </PageSkeleton>
  );
}
