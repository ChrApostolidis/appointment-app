import PageSkeleton from "@/app/(app)/components/PageSkeleton";
import { ListCardSkeletons } from "@/app/components/ui/ListCard";
import { Skeleton } from "@/app/components/ui/extra";

export default function MyAppointmentsLoading() {
  return (
    <PageSkeleton>
      <div className="mb-4 flex h-10 items-center gap-2 overflow-hidden border-b border-border">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-5 w-24 shrink-0" />
        ))}
      </div>
      <ListCardSkeletons count={5} label="Loading appointments..." />
    </PageSkeleton>
  );
}
