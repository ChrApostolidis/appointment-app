import PageSkeleton, { PanelSkeleton } from "@/app/(app)/components/PageSkeleton";

export default function CalendarLoading() {
  return (
    <PageSkeleton>
      <PanelSkeleton className="h-[34rem]" />
    </PageSkeleton>
  );
}
