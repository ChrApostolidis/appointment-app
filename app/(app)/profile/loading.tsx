import PageSkeleton, { PanelSkeleton } from "@/app/(app)/components/PageSkeleton";

export default function ProfileLoading() {
  return (
    <PageSkeleton size="narrow">
      <div className="space-y-4">
        <PanelSkeleton className="h-48" />
        <PanelSkeleton className="h-48" />
      </div>
    </PageSkeleton>
  );
}
