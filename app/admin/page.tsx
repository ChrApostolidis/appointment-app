import { redirect } from "next/navigation";
import { getCurrentUser } from "@/auth/currentUser";
import { PageContainer } from "@/app/components/ui/PageContainer";
import { PageHeader } from "@/app/components/ui/ui";
import {
  getAdminStats,
  getRecentAppointments,
} from "./actions/adminActions";
import StatsCards from "./components/StatsCards";
import RecentAppointments from "./components/RecentAppointments";
import ExitAdminButton from "./components/ExitAdminButton";

export default async function AdminPage() {
  const currentUser = await getCurrentUser({ redirectIfNotFound: true });

  if (currentUser.role !== "admin") {
    redirect("/private");
  }

  const [stats, recentAppointments] = await Promise.all([
    getAdminStats(),
    getRecentAppointments(10),
  ]);

  return (
    <div className="min-h-screen bg-background">
      <PageContainer>
        <PageHeader
          title="Admin Dashboard"
          subtitle="Overview of platform activity and recent bookings"
          actions={<ExitAdminButton />}
        />
        <StatsCards stats={stats} />
        <RecentAppointments appointments={recentAppointments} />
      </PageContainer>
    </div>
  );
}
