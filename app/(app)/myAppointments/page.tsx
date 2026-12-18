"use server";

import { getCurrentUser } from "@/auth/currentUser";
import { PageContainer } from "@/app/components/ui/PageContainer";
import { PageHeader } from "@/app/components/ui/ui";

import {
  AppointmentStatusTab,
  getBookedAppointments,
  getBookedAppointmentsForProvider,
} from "./actions/actions";
import MainSection from "./components/MainSection";

const VALID_TABS: readonly AppointmentStatusTab[] = [
  "All",
  "Pending",
  "Upcoming",
  "Completed",
  "Cancelled",
] as const;

const DEFAULT_PAGE_SIZE = 5;

function pickFirst(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser({
    withFullUser: true,
    redirectIfNotFound: true,
  });

  const sp = await searchParams;
  const rawTab = pickFirst(sp.tab);
  // No valid ?tab=: the action opens the first tab that has appointments.
  const requestedTab = VALID_TABS.includes(rawTab as AppointmentStatusTab)
    ? (rawTab as AppointmentStatusTab)
    : undefined;

  const page = Math.max(1, Number(pickFirst(sp.page)) || 1);
  const pageSize = Math.max(
    1,
    Number(pickFirst(sp.pageSize)) || DEFAULT_PAGE_SIZE
  );

  const { appointments, totalCount, statusCounts, tab } =
    user.role === "user"
      ? await getBookedAppointments(user.id, {
          status: requestedTab,
          page,
          pageSize,
        })
      : await getBookedAppointmentsForProvider(user.id, {
          status: requestedTab,
          page,
          pageSize,
        });

  return (
    <>
      <PageContainer>
        <PageHeader
          title="My appointments"
          subtitle={
            user.role === "user"
              ? "Everything you've booked, in one place."
              : "Bookings made with you."
          }
        />
        <MainSection
          user={user}
          bookings={appointments}
          currentTab={tab}
          currentPage={page}
          pageSize={pageSize}
          totalCount={totalCount}
          statusCounts={statusCounts}
        />
      </PageContainer>
    </>
  );
}
