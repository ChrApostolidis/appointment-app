import PageSkeleton, { PanelSkeleton } from "@/app/(app)/components/PageSkeleton";

export default function ProviderLoading() {
  return (
    <PageSkeleton>
      <div className="space-y-4">
        <PanelSkeleton className="h-36" />
        <PanelSkeleton className="h-56" />
        <PanelSkeleton className="h-56" />
        <PanelSkeleton className="h-56" />
      </div>
    </PageSkeleton>
  );
}
