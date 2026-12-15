import { getCurrentUser } from "@/auth/currentUser";
import { PageContainer } from "@/app/components/ui/PageContainer";
import { Panel } from "@/app/components/ui/ui";
import HeaderRegisterForm from "../components/HeaderRegisterForm";
import LockedRegisterForm from "../components/LockedRegisterForm";
import RegisterCustomerClient from "./components/RegisterCustomerClient";

export default async function RegisterCustomerPage() {
  const currentUser = await getCurrentUser({
    withFullUser: true,
    redirectIfNotFound: true,
  });

  return (
    <div className="min-h-screen bg-background">
      <PageContainer size="narrow">
        <HeaderRegisterForm subtitle="Tell us a little about yourself to get started" />
        <Panel className="space-y-6 p-5">
          <LockedRegisterForm user={currentUser} />
          <RegisterCustomerClient />
        </Panel>
      </PageContainer>
    </div>
  );
}
