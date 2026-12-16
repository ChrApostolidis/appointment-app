import { redirect } from "next/navigation";
import { getCurrentUser } from "@/auth/currentUser";
import { getUpcomingBookings } from "@/auth/actions/deleteAccount";
import { PageContainer } from "@/app/components/ui/PageContainer";
import { PageHeader } from "@/app/components/ui/ui";
import SettingsPanel from "./components/SettingsPanel";

export default async function SettingsPage() {
  const currentUser = await getCurrentUser({ redirectIfNotFound: true });

  // Signed up but never finished the registration form.
  if (currentUser.isProfileComplete === "toRegister") {
    redirect(currentUser.role === "provider" ? "/registerForms/provider" : "/registerForms/customer");
  }

  const upcomingBookings = await getUpcomingBookings();

  return (
    <PageContainer size="narrow">
      <PageHeader title="Settings" />
      <SettingsPanel role={currentUser.role} upcomingBookings={upcomingBookings} />
    </PageContainer>
  );
}
