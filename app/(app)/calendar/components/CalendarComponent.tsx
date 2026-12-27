"use client";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import { EventInput } from "@fullcalendar/core";
import { useEffect, useRef, useState } from "react";
import "../calendar.css";

type Props = {
  events: EventInput[];
};

// Cancelled bookings are not drawn, so they have no entry.
const legend = [
  { status: "Pending", meaning: "Waiting for you to confirm" },
  { status: "Upcoming", meaning: "Confirmed and still to come" },
  { status: "Completed", meaning: "Already finished" },
];

export default function CalendarComponent({ events }: Props) {
  const fullCalendarRef = useRef<FullCalendar | null>(null);
  const [view, setView] = useState<
    "dayGridMonth" | "timeGridWeek" | "timeGridDay"
  >("dayGridMonth");

  type BookingStatus = "Pending" | "Upcoming" | "Completed" | "Cancelled";

  useEffect(() => {
    if (window.innerWidth < 768) {
      // initialView only applies on mount, so switch the live calendar too.
      fullCalendarRef.current?.getApi().changeView("timeGridDay");
      setView("timeGridDay");
    }
  }, []);

  const formatTime = (date: Date | null) => {
    if (!date) return "";
    return date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  return (
    <div className="app-calendar">
    <FullCalendar
      ref={fullCalendarRef}
      plugins={[dayGridPlugin, timeGridPlugin]}
      initialView={view}
      events={events}
      slotLabelFormat={{
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }}
      eventTimeFormat={{
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }}
      windowResize={() => {
        if (!fullCalendarRef.current) return;
        
        const calendarApi = fullCalendarRef.current.getApi();

        if (window.innerWidth < 768) {
          calendarApi.changeView("timeGridDay");
          setView("timeGridDay");
        } else {
          calendarApi.changeView("dayGridMonth");
          setView("dayGridMonth");
        }
      }}
      headerToolbar={{
        left: "prev,next today",
        center: "title",
        right:
          view === "timeGridDay" ? "" : "dayGridMonth,timeGridWeek,timeGridDay",
      }}
      editable={false}
      selectable={false}
      height="auto"
      eventClassNames={({ event }) => [
        "app-event",
        `app-event-${String(event.extendedProps.status ?? "").toLowerCase()}`,
      ]}
      eventContent={({ event }) => {
        if (event.extendedProps.status === "Cancelled") return null;
        const status = event.extendedProps.status as BookingStatus;
        return (
          <div className="app-event-body">
            <p className="app-event-title">{event.title}</p>
            <p className="app-event-time">
              {formatTime(event.start)}
              {event.end ? `\u2013${formatTime(event.end)}` : ""}
            </p>
            <span className="sr-only">Status: {status}</span>
          </div>
        );
      }}
    />
      <ul className="app-legend" aria-label="What the booking colours mean">
        {legend.map(({ status, meaning }) => (
          <li key={status}>
            <span className={`app-swatch app-event-${status.toLowerCase()}`} aria-hidden="true" />
            <span>
              <span className="font-medium text-foreground">{status}</span> {meaning}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
