import { getCurrentUser } from "@/auth/currentUser";
import { redirect } from "next/navigation";
import { CUSTOMER_HOME } from "@/auth/homePath";
import { getDashboardStats } from "./actions/dashboardActions";
import { ArrowRight } from "lucide-react";
import { PageContainer } from "@/app/components/ui/PageContainer";
import { ButtonLink, Panel, PanelHeader, PageHeader } from "@/app/components/ui/ui";
import { StatCard } from "@/app/components/ui/extra";
import RecentAppointments from "./components/RecentAppointments";
import { formatPrice } from "@/lib/utils";
import { getProviderById } from "@/app/(app)/book/actions/actions";
import { getRatingSummaries, getReviewsPage } from "@/app/(app)/ratings/queries";
import ReviewReplies from "./components/ReviewReplies";

export default async function DashboardPage() {
  const user = await getCurrentUser({
    withFullUser: true,
    redirectIfNotFound: true,
  });

  if (user.role !== "provider") {
    redirect(CUSTOMER_HOME);
  }

  // A failed ratings or reviews read says so or shows nothing: the dashboard works without them.
  const [stats, provider, rating, reviews] = await Promise.all([
    getDashboardStats(user.id),
    getProviderById(user.id),
    getRatingSummaries([user.id])
      .then((summaries) => summaries[user.id] ?? null)
      .catch((error) => {
        console.error("Error fetching rating:", error);
        return undefined;
      }),
    getReviewsPage(user.id).catch((error) => {
      console.error("Error fetching reviews:", error);
      return null;
    }),
  ]);

  const statCards = [
    { label: "Total Bookings", value: String(stats.total) },
    { label: "Upcoming", value: String(stats.upcoming) },
    { label: "Pending", value: String(stats.pending) },
    { label: "Revenue", value: formatPrice(stats.revenue) },
  ];

  const breakdown = [
    { label: "Completed", value: stats.completed, bar: "bg-success" },
    { label: "Upcoming", value: stats.upcoming, bar: "bg-info" },
    { label: "Pending", value: stats.pending, bar: "bg-warning" },
    { label: "Cancelled", value: stats.cancelled, bar: "bg-danger" },
  ];

  return (
    <>
      <PageContainer>
        <PageHeader title="Provider Dashboard" subtitle={`Welcome back, ${user.name}`} />

        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {statCards.map((card) => (
            <StatCard key={card.label} label={card.label} value={card.value} />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <RecentAppointments appointments={stats.recentAppointments} />

          <div className="flex flex-col gap-6">
            <Panel>
              <PanelHeader
                title="Services"
                action={
                  <ButtonLink href="/providerServices" variant="transparent" size="xs" trailing={<ArrowRight className="h-3.5 w-3.5" />}>
                    Manage
                  </ButtonLink>
                }
              />
              <div className="p-4">
                <p className="text-2xl font-medium text-foreground">
                  {stats.activeServices}{" "}
                  <span className="text-sm font-normal text-muted-foreground">/ {stats.totalServices} active</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Services visible to customers</p>
              </div>
            </Panel>

            <Panel>
              <PanelHeader title="Breakdown" />
              <div className="flex flex-col gap-3 p-4">
                {breakdown.map((item) => (
                  <div key={item.label}>
                    <div className="mb-1 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${item.bar}`} />
                        <span className="text-sm text-muted-foreground">{item.label}</span>
                      </div>
                      <span className="text-sm font-medium text-foreground">{item.value}</span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-surface-sunken">
                      <div
                        className={`h-full rounded-full ${item.bar}`}
                        style={{ width: stats.total > 0 ? `${(item.value / stats.total) * 100}%` : "0%" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </div>

        <ReviewReplies
          providerId={user.id}
          businessName={provider?.businessName ?? user.name}
          rating={rating}
          firstPage={reviews}
        />
      </PageContainer>
    </>
  );
}
