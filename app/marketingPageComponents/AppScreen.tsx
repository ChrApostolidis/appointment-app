"use client";

/*
 * The app screens in the features section. They are the app's own components (provider cards,
 * appointment cards, working hours, calendar) fed with demo data, so they follow the theme and can
 * never go out of date like a screenshot would. `inert` makes them pictures: no clicks, no focus.
 */

import { addDays, format } from "date-fns";
import { useEffect, useRef, useState, type ReactNode } from "react";
import ProfileCard from "@/app/(app)/book/components/ProfileCard";
import CalendarComponent from "@/app/(app)/calendar/components/CalendarComponent";
import AppointmentCard from "@/app/(app)/myAppointments/components/AppointmentCard";
import WorkingHours from "@/app/(app)/profile/components/WorkingHours";
import { topLinks } from "@/app/components/shell/nav";
import { Logo } from "@/app/components/ui/Logo";
import { cx, PageHeader, Panel } from "@/app/components/ui/ui";
import { demo, type DemoDays } from "./demo";

export type ScreenKey = "discover" | "appointments" | "hours" | "calendar";

const at = (day: string, offset: number, time: string) =>
  `${format(addDays(new Date(`${day}T12:00:00`), offset), "yyyy-MM-dd")}T${time}:00`;
const label = (iso: string) => format(new Date(iso), "EEE d MMM");

function Discover({ bookingDay }: DemoDays) {
  const base = { createdAt: new Date(0), logoUrl: null };
  const list = [
    { userId: "1", businessName: demo.name, serviceCategory: demo.category, location: demo.location, description: demo.description, nextSlotLabel: `${label(at(bookingDay, 0, "11:00"))}, 11:00` },
    { userId: "2", businessName: "Fix It Plumbing", serviceCategory: "Plumber", location: "Athens", description: "Leaks, blocked drains and new bathrooms, with clear prices before we start.", nextSlotLabel: `${label(at(bookingDay, 0, "09:00"))}, 09:00` },
    { userId: "3", businessName: "Bright Path Tutoring", serviceCategory: "Tutor", location: "Patras", description: "One to one maths and physics lessons for school and university students.", nextSlotLabel: `${label(at(bookingDay, 1, "16:00"))}, 16:00` },
    { userId: "4", businessName: "Pixel and Code Studio", serviceCategory: "Developer", location: "Heraklion", description: "Websites and web apps for small businesses.", nextSlotLabel: `${label(at(bookingDay, 2, "10:00"))}, 10:00` },
  ].map((p) => ({ ...base, ...p }));
  return (
    <>
      <PageHeader title="Book an appointment" subtitle="Find a provider, pick a time, done." />
      <ProfileCard demo providers={list as unknown as Parameters<typeof ProfileCard>[0]["providers"]} />
    </>
  );
}

function Appointments({ today, bookingDay }: DemoDays) {
  const row = (id: string, businessName: string, serviceName: string, name: string, location: string, start: string, endAt: string, status: string) => ({
    appointmentId: id,
    providerId: id,
    serviceCategory: "",
    logoUrl: null,
    businessName,
    serviceName,
    name,
    location,
    date: label(start),
    startAt: start.slice(11, 16),
    endAt,
    status,
  });
  const rows = [
    row("1", demo.name, demo.service, "Emma Clarke", demo.location, at(bookingDay, 0, "11:00"), "12:00", "Upcoming"),
    row("2", "Bright Path Tutoring", "Maths lesson", "Nathan Price", "Patras", at(bookingDay, 1, "16:00"), "17:00", "Pending"),
    row("3", "Fix It Plumbing", "Leak repair", "George Allen", "Athens", at(bookingDay, 3, "09:00"), "10:00", "Upcoming"),
    row("4", "Calm Hands", "Deep tissue massage", "Hannah Wells", "Thessaloniki", at(today, -6, "18:00"), "19:00", "Completed"),
  ];
  return (
    <>
      <PageHeader title="My appointments" subtitle="See and reschedule your bookings." />
      <div className="space-y-3">
        {rows.map((b) => (
          <AppointmentCard key={b.appointmentId} bookings={b} />
        ))}
      </div>
    </>
  );
}

function AvailabilityScreen() {
  const open = (start: string, end: string) => ({ start, end, enabled: true });
  return (
    <>
      <PageHeader title={demo.name} subtitle="Customers can only book inside these hours." />
      <WorkingHours
        data={{
          monday: open("09:00", "17:00"),
          tuesday: open("09:00", "17:00"),
          wednesday: open("12:00", "20:00"),
          thursday: open("09:00", "17:00"),
          friday: open("09:00", "15:00"),
          saturday: open("10:00", "14:00"),
          sunday: { start: "Closed", end: "Closed", enabled: false },
        }}
      />
    </>
  );
}

function CalendarScreen({ today, bookingDay }: DemoDays) {
  const ev = (title: string, day: string, offset: number, start: string, end: string, status: string) => ({
    title,
    start: at(day, offset, start),
    end: at(day, offset, end),
    extendedProps: { status },
  });
  return (
    <>
      <div className="hidden md:block">
        <PageHeader title="Your calendar" subtitle="View upcoming appointments and keep your schedule organized." />
      </div>
      <Panel className="p-3 sm:p-4">
        <CalendarComponent
          events={[
            ev("Mary Parker", bookingDay, 0, "11:00", "12:00", "Upcoming"),
            ev("Laura Foster", bookingDay, 0, "12:30", "13:30", "Pending"),
            ev("Chris Dawson", today, 0, "10:00", "11:00", "Upcoming"),
            ev("Joanna Wood", today, 0, "12:00", "13:00", "Pending"),
            ev("Peter Jones", bookingDay, 2, "14:00", "15:00", "Pending"),
            ev("Sophie Carter", bookingDay, 3, "09:00", "10:00", "Upcoming"),
            ev("James Lewis", today, -3, "16:00", "17:00", "Completed"),
            ev("Hannah Wells", today, -8, "12:00", "13:00", "Completed"),
            ev("Nathan Price", today, -10, "10:00", "11:00", "Completed"),
            ev("Alice Scott", today, -15, "13:00", "14:00", "Completed"),
          ]}
        />
      </Panel>
    </>
  );
}

const screens: Record<ScreenKey, { role: "user" | "provider"; href: string; alt: string; Content: (p: DemoDays) => ReactNode }> = {
  discover: { role: "user", href: "/book", alt: "The Book page with a list of providers and their next free time", Content: Discover },
  appointments: { role: "user", href: "/myAppointments", alt: "The My appointments page with bookings and their status", Content: Appointments },
  hours: { role: "provider", href: "/profile", alt: "A provider’s working hours for each day of the week", Content: AvailabilityScreen },
  calendar: { role: "provider", href: "/calendar", alt: "A provider’s calendar with bookings coloured by status", Content: CalendarScreen },
};

/** A small app window that scales the real screen down to whatever space it gets. */
export function AppScreen({
  screen,
  width = 860,
  className,
  ...data
}: DemoDays & { screen: ScreenKey; /** Width the page is laid out at before scaling. */ width?: number; className?: string }) {
  const { role, href, alt, Content } = screens[screen];
  const frameRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0.72);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      // On phones the components use their own phone layout, so shrink them only a little.
      const layout = window.innerWidth < 768 ? 400 : width;
      setZoom(Math.min(1, el.clientWidth / layout));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  // The phone calendar shows one day and opens on today: page forward to the day of the demo booking.
  const { bookingDay } = data;
  useEffect(() => {
    if (screen !== "calendar") return;
    let tries = 0;
    let frame = requestAnimationFrame(function page() {
      const body = bodyRef.current;
      const onDay = body?.querySelector(`.fc-timegrid [data-date="${bookingDay}"]`);
      if (window.innerWidth >= 768 || onDay || ++tries > 10) return;
      if (body?.querySelector(".fc-timegrid")) body.querySelector<HTMLElement>(".fc-next-button")?.click();
      frame = requestAnimationFrame(page);
    });
    return () => cancelAnimationFrame(frame);
  }, [screen, bookingDay]);

  return (
    <div
      ref={frameRef}
      role="img"
      aria-label={alt}
      className={cx("flex flex-col overflow-hidden rounded-xl border border-border bg-background text-left", className)}
    >
      <div inert className="flex h-10 shrink-0 items-center gap-2 border-b sm:gap-4 border-border bg-surface px-3 sm:px-4">
        <Logo className="h-3.5 w-auto shrink-0 text-foreground" />
        <div className="flex gap-1">
          {topLinks(role).map((l) => (
            <span
              key={l.href}
              className={cx(
                "flex h-6 items-center gap-1.5 rounded px-1.5 sm:px-2 text-xs font-medium whitespace-nowrap",
                l.href === href ? "bg-primary-muted text-primary" : "text-muted-foreground"
              )}
            >
              <l.icon className="hidden h-3 w-3 sm:block" />
              {l.name}
            </span>
          ))}
        </div>
      </div>
      <div
        ref={bodyRef}
        inert
        className="min-h-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,black_82%,transparent)] select-none"
      >
        {/* FullCalendar measures itself in scaled pixels and sets its tables too narrow: stretch them back.
            Weeks before the current one are left out, so the demo booking is always in view.
            On phones it runs unscaled, or bookings land on the wrong hour, and the day
            starts at 10:00, without the buttons and the all day row, so the bookings fit in the small frame. */}
        <div
          className={cx(
            screen === "calendar" &&
              "max-md:[zoom:1]! [&_tr:has(>[data-time^='00:'])]:hidden [&_tr:has(>[data-time^='01:'])]:hidden [&_tr:has(>[data-time^='02:'])]:hidden [&_tr:has(>[data-time^='03:'])]:hidden [&_tr:has(>[data-time^='04:'])]:hidden [&_tr:has(>[data-time^='05:'])]:hidden [&_tr:has(>[data-time^='06:'])]:hidden [&_tr:has(>[data-time^='07:'])]:hidden [&_tr:has(>[data-time^='08:'])]:hidden [&_tr:has(>[data-time^='09:'])]:hidden [&_.fc-timegrid_.fc-scrollgrid-section:has(.fc-daygrid-body)]:hidden max-md:[&_.fc-toolbar-chunk:first-child]:hidden",
            "p-3 md:p-5 [&_.fc-daygrid-body_tr:has(~tr_.fc-day-today)]:hidden [&_.fc-col-header]:w-full! [&_.fc-daygrid-body]:w-full! [&_.fc-scrollgrid-sync-table]:w-full! [&_.fc-timegrid-body]:w-full! [&_.fc-timegrid-body_table]:w-full!"
          )}
          style={{ zoom }}
        >
          <Content {...data} />
        </div>
      </div>
    </div>
  );
}
