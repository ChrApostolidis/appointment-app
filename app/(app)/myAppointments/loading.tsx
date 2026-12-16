import PageSkeleton, { PanelSkeleton } from "@/app/(app)/components/PageSkeleton";
import { Skeleton } from "@/app/components/ui/extra";

export default function MyAppointmentsLoading() {
  return (
    <PageSkeleton>
      <div className="mb-4 flex gap-2">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-8 w-24" />
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: 4 }, (_, i) => (
          <PanelSkeleton key={i} className="h-24" />
        ))}
      </div>
    </PageSkeleton>
  );
}
