import PageSkeleton, { PanelSkeleton } from "@/app/(app)/components/PageSkeleton";

export default function SettingsLoading() {
  return (
    <PageSkeleton size="narrow">
      <div className="space-y-4">
        <PanelSkeleton className="h-24" />
        <PanelSkeleton className="h-24" />
      </div>
    </PageSkeleton>
  );
}
