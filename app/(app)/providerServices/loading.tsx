import PageSkeleton, { PanelSkeleton } from "@/app/(app)/components/PageSkeleton";

export default function ProviderServicesLoading() {
  return (
    <PageSkeleton>
      <div className="space-y-3">
        {Array.from({ length: 3 }, (_, i) => (
          <PanelSkeleton key={i} className="h-24" />
        ))}
      </div>
    </PageSkeleton>
  );
}
