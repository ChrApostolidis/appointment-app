import { StatCard } from "@/app/components/ui/extra";
import { AdminStats } from "../actions/adminActions";

type StatsCardsProps = {
  stats: AdminStats;
};

export default function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    { label: "Total Users", value: stats.totalUsers.toLocaleString() },
    { label: "Total Providers", value: stats.totalProviders.toLocaleString() },
    {
      label: "Appointments This Month",
      value: stats.appointmentsThisMonth.toLocaleString(),
    },
    { label: "Revenue", value: `$${stats.revenue.toLocaleString()}` },
  ];

  return (
    <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card) => (
        <StatCard key={card.label} label={card.label} value={card.value} />
      ))}
    </div>
  );
}
