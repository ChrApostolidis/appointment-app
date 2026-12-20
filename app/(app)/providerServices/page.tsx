import { getCurrentUser } from "@/auth/currentUser";
import { redirect } from "next/navigation";
import { CUSTOMER_HOME } from "@/auth/homePath";
import { PageContainer } from "@/app/components/ui/PageContainer";
import { getProviderServices } from "./actions/serviceActions";
import ServicesPageClient from "./components/ServicesPageClient";

export default async function ProviderServicesPage() {
  const user = await getCurrentUser({ withFullUser: true, redirectIfNotFound: true });
  if (user.role !== "provider") redirect(CUSTOMER_HOME);

  const services = await getProviderServices(user.id, false);

  return (
    <div>
      <PageContainer>
        <ServicesPageClient services={services} />
      </PageContainer>
    </div>
  );
}
