"use server";

import { redirect } from "next/navigation"
import Header from "../components/Header";
import CalendarComponent from "./components/CalendarComponent";
import { getCurrentUser } from "@/auth/currentUser";
import { getAppoinmentsByIdAndRole } from "./actions/actions";
import type { EventInput } from "@fullcalendar/core";
import { PageContainer } from "../components/ui/PageContainer";
import { PageHeader, Panel } from "../components/ui/ui";

export default async function CalendarPage() {
  const currentUser = await getCurrentUser({ withFullUser: true });

  if (!currentUser) {
    redirect("/authPage")
  }

  const appointments = await getAppoinmentsByIdAndRole(
    currentUser.id,
    currentUser.role
  );
  // converting it to an ISO string or sending it as string directly
  const toIsoString = (value: Date | string | null) => {
    if (!value) return undefined;
    return value instanceof Date ? value.toISOString() : value;
  };

  // making sure the events are in the correct format for FullCalendar library
  const events: EventInput[] = appointments.map((appointment) => ({
    id: appointment.id,
    title: appointment.title ?? "Appointment",
    start: toIsoString(appointment.startAt),
    end: toIsoString(appointment.endAt) ?? undefined,
    allDay: false,
    extendedProps: {
      status: appointment.status,
    },
  }));

  return (
    <>
      <Header user={currentUser} />
      <PageContainer>
        <PageHeader
          title="Your calendar"
          subtitle="View upcoming appointments and keep your schedule organized."
        />
        <Panel className="p-3 sm:p-4">
          <CalendarComponent events={events} />
        </Panel>
      </PageContainer>
    </>
  );
}
