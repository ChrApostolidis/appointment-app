"use server";
import {
  getCustomerDataById,
  getProviderClosedDates,
  getProviderWorkingHoursById,
  getFullProviderDataById,
} from "./actions/profileActions";
import { getCurrentUser } from "@/auth/currentUser";
import Header from "../components/Header";
import { PageContainer } from "../components/ui/PageContainer";
import { PageHeader } from "../components/ui/ui";
import ProviderProfile from "./components/ProviderProfile";
import { notFound } from "next/navigation";
import CustomerProfile from "./components/CustomerProfile";

export default async function ProfilePage() {
  const currentUser = await getCurrentUser({ withFullUser: true });

  if (!currentUser) notFound();

  if (currentUser.role == "provider") {
    const [data, closedDates, provider] = await Promise.all([
      getProviderWorkingHoursById(currentUser.id),
      getProviderClosedDates(currentUser.id),
      getFullProviderDataById(currentUser.id),
    ]);
    if (!provider) notFound();
    return (
      <>
        <Header user={currentUser} />
        <PageContainer size="narrow">
          <PageHeader
            title="Profile"
            subtitle="How clients see you, and when they can book."
          />
          <ProviderProfile
            provider={provider}
            data={data}
            closedDates={closedDates}
          />
        </PageContainer>
      </>
    );
  }

  const customer = await getCustomerDataById(currentUser.id);
  if (!customer) notFound();
  return (
    <>
      <Header user={currentUser} />
      <PageContainer size="narrow">
        <PageHeader title="Profile" subtitle="Your account details." />
        <CustomerProfile customer={customer} currentUser={currentUser} />
      </PageContainer>
    </>
  );
}
