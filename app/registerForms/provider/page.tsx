import { getCurrentUser } from "@/auth/currentUser";
import { PageContainer } from "@/app/components/ui/PageContainer";
import { Panel } from "@/app/components/ui/ui";
import RegisterProviderClient from "./components/RegisterProviderClient";
import HeaderRegisterForm from "../components/HeaderRegisterForm";
import LockedRegisterForm from "../components/LockedRegisterForm";

export default async function Page() {
  const currentUser = await getCurrentUser({
    withFullUser: true,
    redirectIfNotFound: true,
  });

  return (
    <div className="min-h-screen bg-background">
      <PageContainer size="narrow">
        <HeaderRegisterForm />
        <Panel className="space-y-6 p-5">
          <LockedRegisterForm user={currentUser} />
          <RegisterProviderClient />
        </Panel>
      </PageContainer>
    </div>
  );
}
