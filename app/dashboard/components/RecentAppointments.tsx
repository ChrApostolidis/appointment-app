"use client";

import { ArrowRight, CalendarX } from "lucide-react";
import { Avatar, ButtonLink, EmptyState, Panel, PanelHeader, StatusLabel, type Status } from "@/app/components/ui/ui";

export type RecentAppointment = {
  appointmentId: string;
  customerName: string;
  startAt: string;
  endAt: string;
  date: string;
  status: string;
  serviceName: string | null;
};

const known: Status[] = ["Upcoming", "Pending", "Completed", "Cancelled"];

export default function RecentAppointments({ appointments }: { appointments: RecentAppointment[] }) {
  return (
    <Panel className="lg:col-span-2">
      <PanelHeader
        title="Recent appointments"
        action={
          <ButtonLink href="/myAppointments" variant="transparent" size="xs" trailing={<ArrowRight className="h-3.5 w-3.5" />}>
            View all
          </ButtonLink>
        }
      />
      {appointments.length === 0 ? (
        <EmptyState icon={CalendarX} title="No appointments yet" text="Bookings made with you will show up here." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="bg-surface-sunken text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {["Customer", "Service", "Date", "Time", "Status"].map((h) => (
                  <th key={h} scope="col" className="border-b border-border px-3 py-2 font-semibold [&:not(:last-child)]:border-r">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.appointmentId} className="h-11 border-b border-border-muted bg-surface last:border-0 hover:bg-surface-hover">
                  <td className="px-3">
                    <span className="flex items-center gap-2">
                      <Avatar name={a.customerName} size="sm" />
                      <span className="text-foreground">{a.customerName}</span>
                    </span>
                  </td>
                  <td className="px-3 text-muted-foreground">{a.serviceName ?? "Not set"}</td>
                  <td className="px-3 font-mono text-xs text-muted-foreground">{a.date}</td>
                  <td className="px-3 font-mono text-xs text-muted-foreground">{a.startAt}–{a.endAt}</td>
                  <td className="px-3">
                    {known.includes(a.status as Status) ? (
                      <StatusLabel status={a.status as Status} />
                    ) : (
                      <span className="text-sm text-foreground">{a.status}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
