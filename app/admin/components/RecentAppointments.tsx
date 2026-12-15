"use client";

import { CalendarX } from "lucide-react";
import {
  Avatar,
  EmptyState,
  Panel,
  PanelHeader,
  StatusLabel,
  type Status,
} from "@/app/components/ui/ui";
import { RecentAppointment } from "../actions/adminActions";

const known: Status[] = ["Upcoming", "Pending", "Completed", "Cancelled"];

type RecentAppointmentsProps = {
  appointments: RecentAppointment[];
};

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(date: Date): string {
  return new Date(date).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export default function RecentAppointments({
  appointments,
}: RecentAppointmentsProps) {
  return (
    <Panel>
      <PanelHeader title="Recent appointments" />
      {appointments.length === 0 ? (
        <EmptyState
          icon={CalendarX}
          title="No appointments yet"
          text="Bookings across all providers will show up here."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="bg-surface-sunken text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {["Customer", "Provider", "Service", "Date", "Time", "Status"].map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className="border-b border-border px-3 py-2 font-semibold [&:not(:last-child)]:border-r"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr
                  key={a.id}
                  className="h-11 border-b border-border-muted bg-surface last:border-0 hover:bg-surface-hover"
                >
                  <td className="px-3 py-1.5">
                    <span className="flex items-center gap-2">
                      <Avatar name={a.customerName} size="sm" />
                      <span className="min-w-0">
                        <span className="block text-foreground">{a.customerName}</span>
                        <span className="block text-xs text-muted-foreground">{a.customerEmail}</span>
                      </span>
                    </span>
                  </td>
                  <td className="px-3 text-foreground">{a.businessName}</td>
                  <td className="px-3 text-muted-foreground">
                    {a.serviceName ?? "Basic Appointment"}
                  </td>
                  <td className="px-3 font-mono text-xs text-muted-foreground">
                    {formatDate(a.startAt)}
                  </td>
                  <td className="px-3 font-mono text-xs text-muted-foreground">
                    {formatTime(a.startAt)}–{formatTime(a.endAt)}
                  </td>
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
