import { getCurrentUser } from "@/auth/currentUser";
import { PageContainer } from "@/app/components/ui/PageContainer";
import { PageHeader, Panel, PanelHeader } from "@/app/components/ui/ui";
import PrivatePageClient from "./components/privatePageClient";

export default async function PrivatePage() {
  const currentUser = await getCurrentUser({ redirectIfNotFound: true });

  return (
    <div className="min-h-screen bg-background">
      <PageContainer size="narrow">
        <PageHeader title="Private" subtitle={`Current role: ${currentUser.role}`} />
        <Panel>
          <PanelHeader title="Role" />
          <div className="p-4">
            <PrivatePageClient />
          </div>
        </Panel>
      </PageContainer>
    </div>
  );
}
