import NotFoundState from "@/app/components/NotFoundState";
import { PageContainer } from "@/app/components/ui/PageContainer";

export default function ProviderNotFound() {
  return (
    <div className="min-h-screen bg-background">
      <PageContainer>
        <NotFoundState
          title="Provider not found"
          text="The provider you're looking for doesn't exist."
          href="/book"
          label="Back to providers"
        />
      </PageContainer>
    </div>
  );
}
