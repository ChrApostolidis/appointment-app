import { redirect } from "next/navigation";
import { getCurrentUser } from "@/auth/currentUser";
import { PageContainer } from "@/app/components/ui/PageContainer";
import { PageHeader } from "@/app/components/ui/ui";
import { getRatingsForAdmin } from "@/app/(app)/ratings/queries";
import {
  getAdminStats,
  getRecentAppointments,
} from "./actions/adminActions";
import StatsCards from "./components/StatsCards";
import RecentAppointments from "./components/RecentAppointments";
import RecentRatings from "./components/RecentRatings";
import ExitAdminButton from "./components/ExitAdminButton";

export default async function AdminPage() {
  const currentUser = await getCurrentUser({ redirectIfNotFound: true });

  if (currentUser.role !== "admin") {
    redirect("/private");
  }

  const [stats, recentAppointments, recentRatings] = await Promise.all([
    getAdminStats(),
    getRecentAppointments(10),
    getRatingsForAdmin().catch((error) => {
      console.error("Error loading ratings for admin:", error);
      return null;
    }),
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
        <RecentRatings ratings={recentRatings} />
      </PageContainer>
    </div>
  );
}
