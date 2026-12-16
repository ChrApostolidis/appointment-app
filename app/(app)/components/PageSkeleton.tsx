import type { ReactNode } from "react";
import { PageContainer } from "@/app/components/ui/PageContainer";
import { Skeleton } from "@/app/components/ui/extra";

/** Page shell for loading.tsx files: container plus title and subtitle bars shaped like PageHeader. */
export default function PageSkeleton({
  children,
  size,
}: {
  children?: ReactNode;
  size?: "default" | "narrow";
}) {
  return (
    <PageContainer size={size}>
      <div role="status" aria-busy="true">
        <div className="mb-5">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="mt-2 h-4 w-72 max-w-full" />
        </div>
        {children}
      </div>
    </PageContainer>
  );
}

export function PanelSkeleton({ className = "h-40" }: { className?: string }) {
  return <Skeleton className={`w-full ${className}`} />;
}
